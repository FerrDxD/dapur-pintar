import { z } from "zod";
import { RECIPE_DIFFICULTIES, UNITS } from "../constants/pantry";

const decimal = z.number().nonnegative().max(99_999_999.99);

export const RecipeIngredientSchema = z.object({
  id: z.uuid(),
  recipeId: z.uuid(),
  ingredientId: z.uuid(),
  name: z.string().min(1),
  requiredQty: z.coerce.number().nonnegative(),
  unit: z.enum(UNITS),
  isOptional: z.boolean(),
});

export const RecipeSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1).max(120),
  category: z.string().min(1),
  prepTimeMins: z.number().int().positive(),
  difficulty: z.enum(RECIPE_DIFFICULTIES),
  steps: z.array(z.string().min(1)),
  imageUrl: z.string().nullable(),
  ingredients: z.array(RecipeIngredientSchema),
});

/** A recipe annotated with how much of it the current pantry can cover. */
export const RecipeMatchSchema = RecipeSchema.extend({
  matchPercent: z.number().min(0).max(100),
  availableCount: z.number().int().nonnegative(),
  totalCount: z.number().int().nonnegative(),
  missingIngredients: z.array(
    z.object({
      ingredientId: z.uuid(),
      name: z.string(),
      requiredQty: decimal,
      unit: z.enum(UNITS),
      isOptional: z.boolean(),
    }),
  ),
});

export const CookRecipeSchema = z.object({
  /**
   * `false` (default): reject the cook when required ingredients are missing.
   * `true`: "Tetap Masak" - deduct what is available and log the cook anyway.
   */
  allowPartial: z.boolean().default(false),
});

/** 409 response body when the pantry cannot cover the recipe. */
export const CookShortageSchema = z.object({
  error: z.literal("INSUFFICIENT_STOCK"),
  message: z.string(),
  missing: z.array(
    z.object({
      ingredientId: z.uuid(),
      name: z.string(),
      requiredQty: decimal,
      unit: z.enum(UNITS),
      isOptional: z.boolean(),
    }),
  ),
});

export type CookShortage = z.infer<typeof CookShortageSchema>;

export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;
export type Recipe = z.infer<typeof RecipeSchema>;
export type RecipeMatch = z.infer<typeof RecipeMatchSchema>;
export type CookRecipe = z.infer<typeof CookRecipeSchema>;
