import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { HTTPException } from "hono/http-exception";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import {
  CookRecipeSchema,
  type RecipeIngredient,
  type RecipeMatch,
} from "@dapur-pintar/shared";
import { getDb } from "../db";
import {
  ingredientsMaster,
  pantryItems,
  recipeIngredients,
  recipes,
} from "../db/schema";
import {
  requireAuth,
  sessionMiddleware,
  type AuthVariables,
} from "../middlewares/auth";
import { computeRecipeMatch, type RecipeRequirement } from "../services/matcher.service";
import {
  CookShortageError,
  RecipeNotFoundError,
  cookRecipe,
} from "../services/cook.service";

const idParam = z.object({ id: z.uuid() });

export const recipeRoutes = new Hono<{ Variables: AuthVariables }>()
  .use("*", sessionMiddleware, requireAuth)

  .get("/recommendations", async (c) => {
    const db = getDb();
    const recipeRows = await db.select().from(recipes).orderBy(recipes.title);
    const recipeIds = recipeRows.map((row) => row.id);

    const ingredientRows =
      recipeIds.length === 0
        ? []
        : await db
            .select({
              id: recipeIngredients.id,
              recipeId: recipeIngredients.recipeId,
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
            .where(inArray(recipeIngredients.recipeId, recipeIds));

    const pantryRows = await db
      .select()
      .from(pantryItems)
      .where(eq(pantryItems.householdId, c.get("householdId")));
    const stock = pantryRows.map((row) => ({
      ingredientId: row.ingredientId,
      name: row.customName,
      quantity: Number(row.quantity),
      unit: row.unit,
    }));

    const result: RecipeMatch[] = recipeRows.map((recipe) => {
      const rows = ingredientRows.filter((row) => row.recipeId === recipe.id);
      const ingredients: RecipeIngredient[] = rows.map((row) => ({
        id: row.id,
        recipeId: row.recipeId,
        ingredientId: row.ingredientId,
        name: row.name,
        requiredQty: Number(row.requiredQty),
        unit: row.unit,
        isOptional: row.isOptional,
      }));
      const requirements: RecipeRequirement[] = ingredients.map((item) => ({
        ingredientId: item.ingredientId,
        name: item.name,
        requiredQty: item.requiredQty,
        unit: item.unit,
        isOptional: item.isOptional,
      }));
      const match = computeRecipeMatch(requirements, stock);
      return {
        id: recipe.id,
        title: recipe.title,
        category: recipe.category,
        prepTimeMins: recipe.prepTimeMins,
        difficulty: recipe.difficulty,
        steps: recipe.steps,
        imageUrl: recipe.imageUrl,
        ingredients,
        matchPercent: match.matchPercent,
        availableCount: match.availableCount,
        totalCount: match.totalCount,
        missingIngredients: match.missing.map((item) => ({
          ingredientId: item.ingredientId,
          name: item.name,
          requiredQty: item.requiredQty,
          unit: item.unit,
          isOptional: item.isOptional,
        })),
      };
    });

    result.sort(
      (a, b) => b.matchPercent - a.matchPercent || a.title.localeCompare(b.title),
    );
    return c.json(result);
  })

  .post(
    "/:id/cook",
    zValidator("param", idParam),
    zValidator("json", CookRecipeSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const { allowPartial } = c.req.valid("json");
      try {
        const result = await cookRecipe({
          recipeId: id,
          householdId: c.get("householdId"),
          userId: c.get("userId"),
          allowPartial,
        });
        return c.json(result);
      } catch (error) {
        if (error instanceof RecipeNotFoundError) {
          throw new HTTPException(404, { message: error.message });
        }
        if (error instanceof CookShortageError) {
          return c.json(
            {
              error: "INSUFFICIENT_STOCK",
              message: error.message,
              missing: error.shortages.map((item) => ({
                ingredientId: item.ingredientId,
                name: item.name,
                requiredQty: item.requiredQty,
                unit: item.unit,
                isOptional: item.isOptional,
              })),
            },
            409,
          );
        }
        throw error;
      }
    },
  );
