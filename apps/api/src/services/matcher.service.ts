// The matching domain logic lives in @dapur-pintar/shared so the web app can
// reuse it; this module keeps the API's service entry point per ARCHITECTURE.
export {
  computeRecipeMatch,
  getAvailableQuantity,
  planDeductions,
} from "@dapur-pintar/shared";
export type {
  DeductionPlan,
  PantryStock,
  RecipeMatchResult,
  RecipeRequirement,
  StockRow,
} from "@dapur-pintar/shared";
