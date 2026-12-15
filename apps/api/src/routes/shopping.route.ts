import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { HTTPException } from "hono/http-exception";
import { and, count, eq, sql } from "drizzle-orm";
import { z } from "zod";
import {
  ShoppingItemInputSchema,
  ShoppingItemUpdateSchema,
  PaginationQuerySchema,
  roundQuantity,
  paginate,
  type Paginated,
  type ShoppingItem,
} from "@dapur-pintar/shared";
import { getDb } from "../db";
import {
  ingredientsMaster,
  pantryItems,
  recipeIngredients,
  shoppingItems,
} from "../db/schema";
import {
  requireAuth,
  sessionMiddleware,
  type AuthVariables,
} from "../middlewares/auth";
import { getAvailableQuantity, type RecipeRequirement } from "../services/matcher.service";

const idParam = z.object({ id: z.uuid() });
const recipeParam = z.object({ recipeId: z.uuid() });

type ShoppingItemRow = typeof shoppingItems.$inferSelect;

const decimal = (value: number): string => value.toFixed(2);

function toResponse(row: ShoppingItemRow): ShoppingItem {
  return {
    id: row.id,
    householdId: row.householdId,
    itemName: row.itemName,
    quantity: Number(row.quantity),
    unit: row.unit,
    isChecked: row.isChecked,
    source: row.source,
    createdAt: row.createdAt,
  };
}

export const shoppingRoutes = new Hono<{ Variables: AuthVariables }>()
  .use("*", sessionMiddleware, requireAuth)

  .get("/", zValidator("query", PaginationQuerySchema), async (c) => {
    const householdId = c.get("householdId");
    const { limit, offset } = c.req.valid("query");

    const db = getDb();
    const [rows, total] = await Promise.all([
      db
        .select()
        .from(shoppingItems)
        .where(eq(shoppingItems.householdId, householdId))
        .orderBy(shoppingItems.isChecked, shoppingItems.createdAt)
        .limit(limit)
        .offset(offset),
      db
        .select({ value: count() })
        .from(shoppingItems)
        .where(eq(shoppingItems.householdId, householdId))
        .then((result) => Number(result[0]?.value ?? 0)),
    ]);

    const body: Paginated<ShoppingItem> = paginate(
      rows.map(toResponse),
      total,
      { limit, offset },
    );
    return c.json(body);
  })

  .post("/", zValidator("json", ShoppingItemInputSchema), async (c) => {
    const input = c.req.valid("json");
    const [created] = await getDb()
      .insert(shoppingItems)
      .values({
        householdId: c.get("householdId"),
        itemName: input.itemName,
        quantity: decimal(input.quantity),
        unit: input.unit,
        source: "MANUAL",
      })
      .returning();
    if (!created) {
      throw new Error("Gagal menyimpan item belanja");
    }
    return c.json(toResponse(created), 201);
  })

  .delete("/completed", async (c) => {
    const deleted = await getDb()
      .delete(shoppingItems)
      .where(
        and(
          eq(shoppingItems.householdId, c.get("householdId")),
          eq(shoppingItems.isChecked, true),
        ),
      )
      .returning({ id: shoppingItems.id });
    return c.json({ deleted: deleted.length });
  })

  .patch(
    "/:id",
    zValidator("param", idParam),
    zValidator("json", ShoppingItemUpdateSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const input = c.req.valid("json");
      const [updated] = await getDb()
        .update(shoppingItems)
        .set({
          ...(input.itemName !== undefined ? { itemName: input.itemName } : {}),
          ...(input.quantity !== undefined
            ? { quantity: decimal(input.quantity) }
            : {}),
          ...(input.unit !== undefined ? { unit: input.unit } : {}),
          ...(input.isChecked !== undefined ? { isChecked: input.isChecked } : {}),
        })
        .where(
          and(
            eq(shoppingItems.id, id),
            eq(shoppingItems.householdId, c.get("householdId")),
          ),
        )
        .returning();
      if (!updated) {
        throw new HTTPException(404, { message: "Item belanja tidak ditemukan" });
      }
      return c.json(toResponse(updated));
    },
  )

  .delete("/:id", zValidator("param", idParam), async (c) => {
    const { id } = c.req.valid("param");
    const [deleted] = await getDb()
      .delete(shoppingItems)
      .where(
        and(
          eq(shoppingItems.id, id),
          eq(shoppingItems.householdId, c.get("householdId")),
        ),
      )
      .returning({ id: shoppingItems.id });
    if (!deleted) {
      throw new HTTPException(404, { message: "Item belanja tidak ditemukan" });
    }
    return c.json({ id: deleted.id });
  })

  /** Pulls every low/out-of-stock pantry item into the list (no duplicates). */
  .post("/sync-low-stock", async (c) => {
    const householdId = c.get("householdId");
    const added = await getDb().transaction(async (tx) => {
      const lowStock = await tx
        .select()
        .from(pantryItems)
        .where(
          and(
            eq(pantryItems.householdId, householdId),
            sql`${pantryItems.quantity} <= ${pantryItems.minThreshold}`,
          ),
        );

      const pending = await tx
        .select({ itemName: shoppingItems.itemName })
        .from(shoppingItems)
        .where(
          and(
            eq(shoppingItems.householdId, householdId),
            eq(shoppingItems.isChecked, false),
          ),
        );
      const pendingNames = new Set(
        pending.map((item) => item.itemName.trim().toLowerCase()),
      );

      const values = lowStock.flatMap((item) => {
        const key = item.customName.trim().toLowerCase();
        if (pendingNames.has(key)) {
          return [];
        }
        pendingNames.add(key);
        const deficit = Number(item.minThreshold) - Number(item.quantity);
        return [
          {
            householdId,
            itemName: item.customName,
            quantity: decimal(Math.max(deficit, 1)),
            unit: item.unit,
            source: "LOW_STOCK" as const,
          },
        ];
      });

      if (values.length > 0) {
        await tx.insert(shoppingItems).values(values);
      }
      return values.length;
    });
    return c.json({ added });
  })

  /** Adds the missing ingredients of one recipe to the list (no duplicates). */
  .post("/from-recipe/:recipeId", zValidator("param", recipeParam), async (c) => {
    const { recipeId } = c.req.valid("param");
    const householdId = c.get("householdId");

    const added = await getDb().transaction(async (tx) => {
      const requirementRows = await tx
        .select({
          ingredientId: recipeIngredients.ingredientId,
          name: ingredientsMaster.name,
          requiredQty: recipeIngredients.requiredQty,
          unit: recipeIngredients.unit,
          isOptional: recipeIngredients.isOptional,
        })
        .from(recipeIngredients)
        .innerJoin(
          ingredientsMaster,
          eq(recipeIngredients.ingredientId, ingredientsMaster.id),
        )
        .where(eq(recipeIngredients.recipeId, recipeId));

      const requirements: RecipeRequirement[] = requirementRows.map((row) => ({
        ingredientId: row.ingredientId,
        name: row.name,
        requiredQty: Number(row.requiredQty),
        unit: row.unit,
        isOptional: row.isOptional,
      }));

      const pantryRows = await tx
        .select()
        .from(pantryItems)
        .where(eq(pantryItems.householdId, householdId));
      const stock = pantryRows.map((row) => ({
        ingredientId: row.ingredientId,
        name: row.customName,
        quantity: Number(row.quantity),
        unit: row.unit,
      }));

      const pending = await tx
        .select({ itemName: shoppingItems.itemName })
        .from(shoppingItems)
        .where(
          and(
            eq(shoppingItems.householdId, householdId),
            eq(shoppingItems.isChecked, false),
          ),
        );
      const pendingNames = new Set(
        pending.map((item) => item.itemName.trim().toLowerCase()),
      );

      const values = requirements.flatMap((requirement) => {
        if (requirement.isOptional) {
          return [];
        }
        const available = getAvailableQuantity(requirement, stock);
        const deficit = roundQuantity(requirement.requiredQty - available);
        if (deficit <= 0) {
          return [];
        }
        const key = requirement.name.trim().toLowerCase();
        if (pendingNames.has(key)) {
          return [];
        }
        pendingNames.add(key);
        return [
          {
            householdId,
            itemName: requirement.name,
            quantity: decimal(deficit),
            unit: requirement.unit,
            source: "RECIPE" as const,
          },
        ];
      });

      if (values.length > 0) {
        await tx.insert(shoppingItems).values(values);
      }
      return values.length;
    });

    return c.json({ added });
  });
