import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { HTTPException } from "hono/http-exception";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import {
  CookRecipeSchema,
  PaginationQuerySchema,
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
import { getCached, setCached } from "../services/recipe-catalog.cache";

const idParam = z.object({ id: z.uuid() });

type RecipeRow = {
  id: string;
  title: string;
  category: string;
  prepTimeMins: number;
  difficulty: (typeof recipes.$inferSelect)["difficulty"];
  steps: string[];
  imageUrl: string | null;
};

type CatalogEntry = {
  recipe: RecipeRow;
  requirements: RecipeRequirement[];
  ingredients: RecipeIngredient[];
};

const CACHE_KEY = "recipes:catalog";

/** Loads the whole recipe catalog (with ingredients), cached process-wide. */
async function loadCatalog(): Promise<CatalogEntry[]> {
  const cached = getCached<CatalogEntry[]>(CACHE_KEY);
  if (cached) {
    return cached;
  }

  const db = getDb();
  const recipeRows = await db
    .select({
      id: recipes.id,
      title: recipes.title,
      category: recipes.category,
      prepTimeMins: recipes.prepTimeMins,
      difficulty: recipes.difficulty,
      steps: recipes.steps,
      imageUrl: recipes.imageUrl,
    })
    .from(recipes);

  const ingredientRows =
    recipeRows.length === 0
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
          .where(
            inArray(
              recipeIngredients.recipeId,
              recipeRows.map((row) => row.id),
            ),
          );

  const catalog = recipeRows
    .map<CatalogEntry>((recipe) => {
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
      return {
        recipe,
        requirements: ingredients.map((item) => ({
          ingredientId: item.ingredientId,
          name: item.name,
          requiredQty: item.requiredQty,
          unit: item.unit,
          isOptional: item.isOptional,
        })),
        ingredients,
      };
    })
    .sort((a, b) => a.recipe.title.localeCompare(b.recipe.title));

  setCached(CACHE_KEY, catalog);
  return catalog;
}

export const recipeRoutes = new Hono<{ Variables: AuthVariables }>()
  .use("*", sessionMiddleware, requireAuth)

  /** Recommendations: cached catalog + household pantry only. */
  .get("/recommendations", zValidator("query", PaginationQuerySchema), async (c) => {
    const { limit, offset } = c.req.valid("query");
    const catalog = await loadCatalog();

    const pantryRows = await getDb()
      .select({
        ingredientId: pantryItems.ingredientId,
        name: pantryItems.customName,
        quantity: pantryItems.quantity,
        unit: pantryItems.unit,
      })
      .from(pantryItems)
      .where(eq(pantryItems.householdId, c.get("householdId")));

    const stock = pantryRows.map((row) => ({
      ingredientId: row.ingredientId,
      name: row.name,
      quantity: Number(row.quantity),
      unit: row.unit,
    }));

    const matches = catalog.map((entry) => {
      const match = computeRecipeMatch(entry.requirements, stock);
      const result: RecipeMatch = {
        id: entry.recipe.id,
        title: entry.recipe.title,
        category: entry.recipe.category,
        prepTimeMins: entry.recipe.prepTimeMins,
        difficulty: entry.recipe.difficulty,
        imageUrl: entry.recipe.imageUrl,
        steps: entry.recipe.steps,
        ingredients: entry.ingredients,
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
      return result;
    });

    matches.sort(
      (a, b) => b.matchPercent - a.matchPercent || a.title.localeCompare(b.title),
    );

    const total = matches.length;
    const page = matches.slice(offset, offset + limit);
    return c.json({
      items: page,
      total,
      limit,
      offset,
      hasMore: offset + page.length < total,
    });
  })

  /** Full recipe detail (steps) — only fetched when a card is opened. */
  .get("/:id", zValidator("param", idParam), async (c) => {
    const { id } = c.req.valid("param");
    const catalog = await loadCatalog();
    const entry = catalog.find((item) => item.recipe.id === id);
    if (!entry) {
      throw new HTTPException(404, { message: "Resep tidak ditemukan" });
    }
    return c.json({
      id: entry.recipe.id,
      title: entry.recipe.title,
      steps: entry.recipe.steps,
      ingredients: entry.ingredients,
    });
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