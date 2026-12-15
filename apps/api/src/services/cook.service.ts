import { eq } from "drizzle-orm";
import { getDb } from "../db";
import {
  cookingLogs,
  ingredientsMaster,
  pantryItems,
  recipeIngredients,
  recipes,
} from "../db/schema";
import { planDeductions, type RecipeRequirement, type StockRow } from "./matcher.service";

export class RecipeNotFoundError extends Error {
  constructor() {
    super("Resep tidak ditemukan");
    this.name = "RecipeNotFoundError";
  }
}

export class CookShortageError extends Error {
  constructor(public readonly shortages: RecipeRequirement[]) {
    super("Bahan belum cukup untuk memasak");
    this.name = "CookShortageError";
  }
}

export type CookResult = {
  recipeId: string;
  recipeTitle: string;
  cookingLogId: string;
  deductedRows: number;
  shortages: RecipeRequirement[];
};

/**
 * Atomically deducts pantry stock for a recipe and records the cooking log.
 * Throws inside the transaction on shortage (unless `allowPartial`) so nothing
 * is persisted.
 */
export async function cookRecipe(input: {
  recipeId: string;
  householdId: string;
  userId: string;
  allowPartial: boolean;
}): Promise<CookResult> {
  const db = getDb();

  return db.transaction(async (tx) => {
    const [recipe] = await tx
      .select({ id: recipes.id, title: recipes.title })
      .from(recipes)
      .where(eq(recipes.id, input.recipeId))
      .limit(1);
    if (!recipe) {
      throw new RecipeNotFoundError();
    }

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
      .where(eq(recipeIngredients.recipeId, input.recipeId));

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
      .where(eq(pantryItems.householdId, input.householdId))
      .for("update");

    const stock: StockRow[] = pantryRows.map((row) => ({
      id: row.id,
      ingredientId: row.ingredientId,
      name: row.customName,
      quantity: Number(row.quantity),
      unit: row.unit,
    }));

    const plan = planDeductions(requirements, stock);
    if (plan.shortages.length > 0 && !input.allowPartial) {
      throw new CookShortageError(plan.shortages);
    }

    for (const update of plan.updates) {
      await tx
        .update(pantryItems)
        .set({
          quantity: update.newQuantity.toFixed(2),
          updatedAt: new Date().toISOString(),
        })
        .where(eq(pantryItems.id, update.id));
    }

    const [log] = await tx
      .insert(cookingLogs)
      .values({
        householdId: input.householdId,
        recipeId: input.recipeId,
        cookedBy: input.userId,
      })
      .returning({ id: cookingLogs.id });
    if (!log) {
      throw new Error("Gagal mencatat riwayat masak");
    }

    return {
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      cookingLogId: log.id,
      deductedRows: plan.updates.length,
      shortages: plan.shortages,
    };
  });
}
