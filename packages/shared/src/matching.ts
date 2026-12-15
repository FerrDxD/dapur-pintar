import { convertQuantity, roundQuantity, type Unit } from "./constants/pantry";

/**
 * Pure recipe-matching domain logic shared by the API (stock deduction) and
 * the web app (match badges, ingredient availability previews).
 */

export type PantryStock = {
  ingredientId: string | null;
  name: string;
  quantity: number;
  unit: Unit;
};

export type RecipeRequirement = {
  ingredientId: string;
  name: string;
  requiredQty: number;
  unit: Unit;
  isOptional: boolean;
};

export type RecipeMatchResult = {
  matchPercent: number;
  availableCount: number;
  totalCount: number;
  missing: RecipeRequirement[];
};

export type StockRow = PantryStock & { id: string };

export type DeductionPlan = {
  updates: Array<{ id: string; newQuantity: number }>;
  shortages: RecipeRequirement[];
};

const EPSILON = 1e-9;

function isSameIngredient(
  requirement: Pick<RecipeRequirement, "ingredientId" | "name">,
  stock: Pick<PantryStock, "ingredientId" | "name">,
): boolean {
  if (stock.ingredientId !== null) {
    return stock.ingredientId === requirement.ingredientId;
  }
  return stock.name.trim().toLowerCase() === requirement.name.trim().toLowerCase();
}

/**
 * Total stock for one recipe ingredient, converted into the recipe's unit.
 * Stock in an incompatible unit group (e.g. gram vs ml) is ignored.
 */
export function getAvailableQuantity(
  requirement: RecipeRequirement,
  stock: PantryStock[],
): number {
  let total = 0;
  for (const item of stock) {
    if (item.quantity <= 0 || !isSameIngredient(requirement, item)) {
      continue;
    }
    if (item.unit === requirement.unit) {
      total += item.quantity;
      continue;
    }
    const converted = convertQuantity(item.quantity, item.unit, requirement.unit);
    if (converted !== null) {
      total += converted;
    }
  }
  return roundQuantity(total);
}

/**
 * Match percentage = available required ingredients / total required
 * ingredients. Optional ingredients are shown but never lower the score.
 */
export function computeRecipeMatch(
  requirements: RecipeRequirement[],
  stock: PantryStock[],
): RecipeMatchResult {
  const required = requirements.filter((item) => !item.isOptional);
  const missing = required.filter(
    (item) => getAvailableQuantity(item, stock) + EPSILON < item.requiredQty,
  );
  const totalCount = required.length;
  const availableCount = totalCount - missing.length;
  const matchPercent =
    totalCount === 0 ? 100 : Math.round((availableCount / totalCount) * 100);
  return { matchPercent, availableCount, totalCount, missing };
}

/**
 * Plans how stock rows are consumed when cooking a recipe.
 * Deducts across as many rows as needed (converting units per row) and
 * reports ingredients that could not be fully covered.
 */
export function planDeductions(
  requirements: RecipeRequirement[],
  stock: StockRow[],
): DeductionPlan {
  const remaining = new Map(stock.map((row) => [row.id, row.quantity]));
  const original = new Map(remaining);
  const shortages: RecipeRequirement[] = [];

  for (const requirement of requirements) {
    if (requirement.isOptional) {
      continue;
    }
    let needed = requirement.requiredQty;

    for (const row of stock) {
      if (needed <= EPSILON || !isSameIngredient(requirement, row)) {
        continue;
      }
      const current = remaining.get(row.id) ?? 0;
      if (current <= 0) {
        continue;
      }
      const availableInRecipeUnit =
        row.unit === requirement.unit
          ? current
          : convertQuantity(current, row.unit, requirement.unit);
      if (availableInRecipeUnit === null || availableInRecipeUnit <= 0) {
        continue;
      }

      const takeInRecipeUnit = Math.min(availableInRecipeUnit, needed);
      const takeInRowUnit =
        row.unit === requirement.unit
          ? takeInRecipeUnit
          : convertQuantity(takeInRecipeUnit, requirement.unit, row.unit);
      if (takeInRowUnit === null || takeInRowUnit <= 0) {
        continue;
      }

      remaining.set(row.id, roundQuantity(Math.max(current - takeInRowUnit, 0)));
      needed = roundQuantity(needed - takeInRecipeUnit);
    }

    if (needed > EPSILON) {
      shortages.push(requirement);
    }
  }

  const updates = stock
    .filter((row) => (remaining.get(row.id) ?? row.quantity) !== original.get(row.id))
    .map((row) => ({ id: row.id, newQuantity: remaining.get(row.id) ?? row.quantity }));

  return { updates, shortages };
}
