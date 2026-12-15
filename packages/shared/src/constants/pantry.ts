/**
 * Pantry domain constants shared by the API and the web app.
 * Code values are English identifiers; Indonesian labels are for the UI.
 */

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const PANTRY_CATEGORIES = [
  "VEGETABLE_FRUIT",
  "PROTEIN",
  "CARBOHYDRATE",
  "SPICE_SAUCE",
  "DAIRY_PROCESSED",
  "OTHER",
] as const;

export type PantryCategory = (typeof PANTRY_CATEGORIES)[number];

export const PANTRY_CATEGORY_LABELS: Record<PantryCategory, string> = {
  VEGETABLE_FRUIT: "Sayur & Buah",
  PROTEIN: "Protein",
  CARBOHYDRATE: "Karbohidrat",
  SPICE_SAUCE: "Bumbu & Saus",
  DAIRY_PROCESSED: "Susu & Olahan",
  OTHER: "Lainnya",
};

// ---------------------------------------------------------------------------
// Storage locations
// ---------------------------------------------------------------------------

export const STORAGE_LOCATIONS = ["FRIDGE", "FREEZER", "PANTRY_SHELF"] as const;

export type StorageLocation = (typeof STORAGE_LOCATIONS)[number];

export const STORAGE_LOCATION_LABELS: Record<StorageLocation, string> = {
  FRIDGE: "Kulkas",
  FREEZER: "Freezer",
  PANTRY_SHELF: "Rak Dapur",
};

// ---------------------------------------------------------------------------
// Units & base-unit conversion
// ---------------------------------------------------------------------------

export const UNITS = [
  "gram",
  "kg",
  "ons",
  "ml",
  "liter",
  "sdm",
  "sdt",
  "pcs",
  "butir",
  "buah",
  "siung",
  "ikat",
  "bungkus",
] as const;

export type Unit = (typeof UNITS)[number];

/**
 * Conversion factors into each group's base unit.
 * Base units: mass -> gram, volume -> ml, count -> pcs.
 */
export const UNIT_GROUPS = {
  MASS: {
    baseUnit: "gram",
    factors: { gram: 1, kg: 1000, ons: 100 },
  },
  VOLUME: {
    baseUnit: "ml",
    factors: { ml: 1, liter: 1000, sdm: 15, sdt: 5 },
  },
  COUNT: {
    baseUnit: "pcs",
    factors: { pcs: 1, butir: 1, buah: 1, siung: 1, ikat: 1, bungkus: 1 },
  },
} as const satisfies Record<
  string,
  { baseUnit: Unit; factors: Partial<Record<Unit, number>> }
>;

export type UnitGroup = keyof typeof UNIT_GROUPS;

/** Rounds to 2 decimals to avoid floating-point noise in quantities. */
export function roundQuantity(value: number): number {
  return Number(value.toFixed(2));
}

export function getUnitGroup(unit: Unit): UnitGroup | null {
  for (const group of Object.keys(UNIT_GROUPS) as UnitGroup[]) {
    if (unit in UNIT_GROUPS[group].factors) {
      return group;
    }
  }
  return null;
}

/**
 * Converts a quantity between two units of the same group.
 * Returns `null` when the units belong to different groups (e.g. gram -> ml).
 */
export function convertQuantity(
  quantity: number,
  from: Unit,
  to: Unit,
): number | null {
  if (from === to) {
    return quantity;
  }
  const group = getUnitGroup(from);
  if (group === null || group !== getUnitGroup(to)) {
    return null;
  }
  const factors = UNIT_GROUPS[group].factors as Record<string, number>;
  const fromFactor = factors[from];
  const toFactor = factors[to];
  if (fromFactor === undefined || toFactor === undefined) {
    return null;
  }
  return roundQuantity((quantity * fromFactor) / toFactor);
}

// ---------------------------------------------------------------------------
// Business thresholds
// ---------------------------------------------------------------------------

/** Days before expiry at which an item is flagged as "expiring soon". */
export const EXPIRING_SOON_DAYS = 3;

// ---------------------------------------------------------------------------
// Recipes
// ---------------------------------------------------------------------------

export const RECIPE_DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;

export type RecipeDifficulty = (typeof RECIPE_DIFFICULTIES)[number];

export const RECIPE_DIFFICULTY_LABELS: Record<RecipeDifficulty, string> = {
  EASY: "Mudah",
  MEDIUM: "Sedang",
  HARD: "Sulit",
};

// ---------------------------------------------------------------------------
// Shopping list
// ---------------------------------------------------------------------------

export const SHOPPING_SOURCES = ["MANUAL", "LOW_STOCK", "RECIPE"] as const;

export type ShoppingSource = (typeof SHOPPING_SOURCES)[number];
