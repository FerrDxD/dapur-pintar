import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { HTTPException } from "hono/http-exception";
import { and, count, eq, sql } from "drizzle-orm";
import { z } from "zod";
import {
  PantryItemAdjustSchema,
  PantryItemInputSchema,
  PantryItemUpdateSchema,
  PaginationQuerySchema,
  getUnitGroup,
  paginate,
  type Paginated,
  type PantryItem,
  type PantryCategory,
  type Unit,
} from "@dapur-pintar/shared";
import { UNIT_GROUPS } from "@dapur-pintar/shared";
import { getDb } from "../db";
import { ingredientsMaster, pantryItems } from "../db/schema";
import {
  requireAuth,
  sessionMiddleware,
  type AuthVariables,
} from "../middlewares/auth";

type Transaction = Parameters<
  Parameters<ReturnType<typeof getDb>["transaction"]>[0]
>[0];

type PantryItemRow = typeof pantryItems.$inferSelect;

const idParam = z.object({ id: z.uuid() });

function toResponse(row: PantryItemRow): PantryItem {
  return {
    id: row.id,
    householdId: row.householdId,
    ingredientId: row.ingredientId,
    name: row.customName,
    category: row.category,
    storageLocation: row.storageLocation,
    quantity: Number(row.quantity),
    unit: row.unit,
    minThreshold: Number(row.minThreshold),
    expiryDate: row.expiryDate,
    updatedAt: row.updatedAt,
  };
}

const decimal = (value: number): string => value.toFixed(2);

function baseUnitOf(unit: Unit): Unit {
  const group = getUnitGroup(unit);
  return group === null ? "pcs" : UNIT_GROUPS[group].baseUnit;
}

/** Finds an ingredient by name (case-insensitive) or creates it in the master. */
async function resolveIngredientId(
  tx: Transaction,
  name: string,
  category: PantryCategory,
  unit: Unit,
): Promise<string> {
  const normalized = name.trim().toLowerCase();
  const [existing] = await tx
    .select({ id: ingredientsMaster.id })
    .from(ingredientsMaster)
    .where(sql`lower(${ingredientsMaster.name}) = ${normalized}`)
    .limit(1);
  if (existing) {
    return existing.id;
  }
  const [created] = await tx
    .insert(ingredientsMaster)
    .values({ name: name.trim(), category, baseUnit: baseUnitOf(unit) })
    .returning({ id: ingredientsMaster.id });
  if (!created) {
    throw new Error("Gagal membuat bahan master");
  }
  return created.id;
}

export const pantryRoutes = new Hono<{ Variables: AuthVariables }>()
  .use("*", sessionMiddleware, requireAuth)

  .get("/", zValidator("query", PaginationQuerySchema), async (c) => {
    const householdId = c.get("householdId");
    const { limit, offset } = c.req.valid("query");

    const [rows, total] = await Promise.all([
      getDb()
        .select()
        .from(pantryItems)
        .where(eq(pantryItems.householdId, householdId))
        .orderBy(pantryItems.customName)
        .limit(limit)
        .offset(offset),
      getDb()
        .select({ value: count() })
        .from(pantryItems)
        .where(eq(pantryItems.householdId, householdId))
        .then((result) => Number(result[0]?.value ?? 0)),
    ]);

    const body: Paginated<PantryItem> = paginate(
      rows.map(toResponse),
      total,
      { limit, offset },
    );
    return c.json(body);
  })

  .post("/", zValidator("json", PantryItemInputSchema), async (c) => {
    const input = c.req.valid("json");
    const householdId = c.get("householdId");
    const row = await getDb().transaction(async (tx) => {
      const ingredientId =
        input.ingredientId ??
        (await resolveIngredientId(tx, input.name, input.category, input.unit));
      const [created] = await tx
        .insert(pantryItems)
        .values({
          householdId,
          ingredientId,
          customName: input.name,
          category: input.category,
          storageLocation: input.storageLocation,
          quantity: decimal(input.quantity),
          unit: input.unit,
          minThreshold: decimal(input.minThreshold),
          expiryDate: input.expiryDate ?? null,
        })
        .returning();
      return created;
    });
    if (!row) {
      throw new Error("Gagal menyimpan bahan");
    }
    return c.json(toResponse(row), 201);
  })

  .patch("/:id", zValidator("param", idParam), zValidator("json", PantryItemUpdateSchema), async (c) => {
    const { id } = c.req.valid("param");
    const input = c.req.valid("json");
    const [updated] = await getDb()
      .update(pantryItems)
      .set({
        ...(input.name !== undefined ? { customName: input.name } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.storageLocation !== undefined
          ? { storageLocation: input.storageLocation }
          : {}),
        ...(input.quantity !== undefined
          ? { quantity: decimal(input.quantity) }
          : {}),
        ...(input.unit !== undefined ? { unit: input.unit } : {}),
        ...(input.minThreshold !== undefined
          ? { minThreshold: decimal(input.minThreshold) }
          : {}),
        ...(input.expiryDate !== undefined
          ? { expiryDate: input.expiryDate }
          : {}),
        updatedAt: new Date().toISOString(),
      })
      .where(
        and(eq(pantryItems.id, id), eq(pantryItems.householdId, c.get("householdId"))),
      )
      .returning();
    if (!updated) {
      throw new HTTPException(404, { message: "Bahan tidak ditemukan" });
    }
    return c.json(toResponse(updated));
  })

  .patch(
    "/:id/adjust",
    zValidator("param", idParam),
    zValidator("json", PantryItemAdjustSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const { delta } = c.req.valid("json");
      const [updated] = await getDb()
        .update(pantryItems)
        .set({
          quantity: sql`GREATEST(${pantryItems.quantity} + ${delta}, 0)`,
          updatedAt: new Date().toISOString(),
        })
        .where(
          and(eq(pantryItems.id, id), eq(pantryItems.householdId, c.get("householdId"))),
        )
        .returning();
      if (!updated) {
        throw new HTTPException(404, { message: "Bahan tidak ditemukan" });
      }
      return c.json(toResponse(updated));
    },
  )

  .delete("/:id", zValidator("param", idParam), async (c) => {
    const { id } = c.req.valid("param");
    const [deleted] = await getDb()
      .delete(pantryItems)
      .where(
        and(eq(pantryItems.id, id), eq(pantryItems.householdId, c.get("householdId"))),
      )
      .returning({ id: pantryItems.id });
    if (!deleted) {
      throw new HTTPException(404, { message: "Bahan tidak ditemukan" });
    }
    return c.json({ id: deleted.id });
  });
