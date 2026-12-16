/**
 * Pulls candidate meals from TheMealDB and writes a staging JSON with
 * ingredients already mapped to Indonesian pantry names and measures parsed
 * into our unit vocabulary. Run: `bun apps/api/src/db/fetch-meals.ts`
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  EN_TO_ID_INGREDIENT,
  UNITS,
  type MappedIngredient,
  type PantryCategory,
  type Unit,
} from "@dapur-pintar/shared";

const BASE = "https://www.themealdb.com/api/json/v1/1";
const OUT_DIR = resolve(
  process.env.LOCALAPPDATA ?? process.env.TEMP ?? ".",
  "opencode",
  "dapur-pintar-import",
);

// Ingredients that matter in an Indonesian kitchen; each returns up to ~20 meals.
const INGREDIENT_QUERIES = [
  "chicken",
  "rice",
  "eggs",
  "noodles",
  "potatoes",
  "tofu",
  "prawns",
  "tomatoes",
  "coconut milk",
  "spinach",
  "mackerel",
  "beef",
  "onions",
  "garlic",
  "cabbage",
  "green beans",
  "carrots",
  "mushrooms",
];

type CategoryMap = Record<string, PantryCategory>;

const MEALDB_TO_PANTRY_CATEGORY: CategoryMap = {
  Chicken: "PROTEIN",
  Beef: "PROTEIN",
  Lamb: "PROTEIN",
  Pork: "PROTEIN",
  Goat: "PROTEIN",
  Seafood: "PROTEIN",
  Pasta: "CARBOHYDRATE",
  Rice: "CARBOHYDRATE",
  Side: "OTHER",
  Dessert: "OTHER",
  Starter: "OTHER",
  Vegan: "VEGETABLE_FRUIT",
  Vegetarian: "VEGETABLE_FRUIT",
  Breakfast: "CARBOHYDRATE",
  Miscellaneous: "OTHER",
};

/**
 * Unit aliases. The leading `(?<![a-z])` guard (instead of a leading `\b`)
 * is what makes `"500g"` and `"400ml"` match: `\b` does NOT exist between a
 * digit and a letter, which used to silently fall back to `pcs`.
 */
const UNIT_ALIASES: Array<[RegExp, Unit]> = [
  [/(?<![a-z])(kilograms?|kgs?|kilo)(?![a-z])/i, "kg"],
  [/(?<![a-z])(grams?|gm|grs?|gr|g)(?![a-z])/i, "gram"],
  [/(?<![a-z])(millilit(re|er)s?|mls?|ml)(?![a-z])/i, "ml"],
  [/(?<![a-z])(lit(re|er)s?|lts?|l)(?![a-z])/i, "liter"],
  [/(?<![a-z])(tablespoons?|tbsps?|tbsps|tbs|tbsp|tablespoon)(?![a-z])/i, "sdm"],
  [/(?<![a-z])(teaspoons?|tspns?|tsp|tsps)(?![a-z])/i, "sdt"],
  [/(?<![a-z])(cloves?|clvs?)(?![a-z])/i, "siung"],
  [/(?<![a-z])(pounds?|lbs?|lb)(?![a-z])/i, "kg"],
  [/(?<![a-z])(ounces?|ozs?|oz)(?![a-z])/i, "gram"],
  [/(?<![a-z])cans?(?![a-z])/i, "bungkus"],
  [/(?<![a-z])(packets?|packs?|pkts?)(?![a-z])/i, "bungkus"],
  [/(?<![a-z])cups?(?![a-z])/i, "ml"],
  [/(?<![a-z])(slices?|sheets?|strips?|fillets?|breasts?|thighs?|legs?|pieces?|pcs?|clove)(?![a-z])/i, "pcs"],
  [/(?<![a-z])bunch(es)?(?![a-z])/i, "ikat"],
  [/(?<![a-z])(leaves?|leaf)(?![a-z])/i, "pcs"],
  [/(?<![a-z])pinch(es)?(?![a-z])/i, "gram"],
  [/(?<![a-z])sprigs?(?![a-z])/i, "pcs"],
  [/(?<![a-z])handful(?![a-z])/i, "gram"],
  [/(?<![a-z])(medium|large|small|fresh|dried)(?![a-z])/i, "pcs"],
];

/**
 * TheMealDB measures dry ingredients in cups/spoons. Our pantry stores them in
 * grams, so a volume measure for a mass-based ingredient must be converted —
 * otherwise "1 cup rice" would sit in the recipe as 240 ml and never match a
 * user's stock. Values are standard kitchen approximations (grams per cup).
 */
const GRAMS_PER_CUP: Record<string, number> = {
  Beras: 200,
  "Beras Pandan": 200,
  "Beras Basmati": 200,
  "Beras Merah": 200,
  "Nasi Matang": 200,
  "Tepung Terigu": 120,
  "Tepung Serbaguna": 120,
  "Tepung Jagung": 120,
  "Tepung Maizena": 120,
  "Tepung Roti": 100,
  "Tepung Roti Panko": 100,
  Mi: 100,
  "Mi Beras": 100,
  "Mi Telur": 100,
  "Mi Instan": 80,
  Makroni: 100,
  Pasta: 100,
  Spaghetti: 100,
  Kacang: 130,
  "Kacang Merah": 200,
  "Kacang Arab": 200,
  "Kacang Tanah": 130,
  "Kacang Mete": 130,
  "Kacang Pinus": 130,
  Kismis: 150,
  "Gula Pasir": 200,
  "Gula Merah": 180,
  Garam: 300,
  Kentang: 150,
  Wortel: 130,
  Tauge: 30,
  Bayam: 30,
  "Sawi Hijau": 30,
  Sawi: 30,
  Kubis: 90,
  Jamur: 80,
  "Jagung Manis": 150,
  Buncis: 130,
  Oat: 80,
  Mentega: 227,
  "Keju Parmesan": 100,
  "Keju Cheddar": 100,
  "Bubuk Kari": 130,
  "Garam Masala": 130,
  "Bubuk Kunyit": 130,
  "Bubuk Cabai": 130,
  "Bubuk Jintan": 140,
  "Bubuk Ketumbar": 130,
  "Bubuk Pala": 120,
  "Bubuk Kayu Manis": 130,
  "Bubuk Kapulaga": 100,
  "Merica Bubuk": 120,
  "Bubuk Jahe": 130,
  "Baking Powder": 200,
  "Soda Kue": 220,
};

/** grams per cup; 1 tbsp = 1/16 cup, 1 tsp = 1/48 cup for dry goods. */
function dryGramsPerMeasure(
  name: string,
  kind: "cup" | "sdm" | "sdt",
  amount: number,
): number | null {
  const perCup = GRAMS_PER_CUP[name] ?? 150;
  if (kind === "cup") return amount * perCup;
  if (kind === "sdm") return (amount / 16) * perCup;
  return (amount / 48) * perCup;
}

function toUnit(word: string | undefined): Unit {
  if (!word) return "pcs";
  for (const [pattern, unit] of UNIT_ALIASES) {
    if (pattern.test(word)) return unit;
  }
  return "pcs";
}

/**
 * Parses a TheMealDB measure into our vocabulary.
 * Handles "450g", "400ml", "2 Lbs", "1/4 cup", "1 1/2 tsp", "1½", "3",
 * "handful", "to serve".
 *
 * `mappedBaseUnit` is the ingredient's own base unit: it decides whether a
 * cup/spoon measure becomes grams (dry) and whether a "g" for a liquid
 * becomes ml.
 */
function parseMeasure(
  raw: string,
  fallbackUnit: Unit = "pcs",
  mappedBaseUnit: "gram" | "ml" | "pcs" = "pcs",
  ingredientName = "",
): { quantity: number; unit: Unit } {
  const text = raw.trim().toLowerCase();
  const vague =
    text === "" || /^(to (taste|serve|garnish)|garnish|as required|desired|boiled|warm|hot|cold|chopped|sliced|minced|grated)/.test(text);
  if (vague) {
    // No amount given: a defensible default per base unit rather than a lie.
    return { quantity: 1, unit: fallbackUnit };
  }

  // Mixed number ("1 1/2"), plain fraction ("1/4"), decimal ("1.5"), unicode ("½").
  const mixed = text.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)/);
  const fraction = text.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+)/);
  const decimal = text.match(/(\d+(?:\.\d+)?)/);
  const unicodeHalf = /½|¼|¾|⅓|⅔/.test(text);

  let quantity: number;
  if (mixed) {
    quantity = Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  } else if (fraction) {
    const numerator = Number(fraction[1]);
    const denominator = Number(fraction[2]);
    quantity = denominator === 0 ? numerator : numerator / denominator;
  } else if (decimal) {
    quantity = Number(decimal[1]);
  } else if (unicodeHalf) {
    quantity = 0.5;
  } else {
    quantity = 1;
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    quantity = 1;
  }

  let unit = toUnit(text);
  // A bare number ("4", "12") counts pieces; only a measure with no number
  // at all ("Boiled", "handful") inherits the ingredient's own base unit.
  if (!matchesAnyUnitWord(text)) {
    unit = decimal ? "pcs" : fallbackUnit;
  }

  const isCup = /(?<![a-z])cups?(?![a-z])/i.test(text);
  const isSpoon = unit === "sdm" || unit === "sdt";
  // A liquid described in grams ("380g coconut milk") is millilitres here.
  if ((unit === "gram" || unit === "kg") && mappedBaseUnit === "ml") {
    return { quantity: roundQuantity(quantity), unit: "ml" };
  }
  // A dry ingredient measured in cups or spoons becomes grams.
  if ((isCup || isSpoon) && mappedBaseUnit === "gram") {
    const kind = isCup ? "cup" : unit === "sdm" ? "sdm" : "sdt";
    const grams = dryGramsPerMeasure(ingredientName, kind, quantity);
    if (grams !== null) {
      return { quantity: roundQuantity(grams), unit: "gram" };
    }
  }
  if (isCup) {
    return { quantity: Math.round(quantity * 240), unit: "ml" };
  }
  // Imperial mass -> grams so stock in grams can match it.
  const isPound = /(?<![a-z])(pounds?|lbs?|lb)(?![a-z])/i.test(text);
  const isOunce = /(?<![a-z])(ounces?|ozs?|oz)(?![a-z])/i.test(text);
  const isVolumeWord = /(?<![a-z])(ml|millilit(re|er)s?|l|lit(re|er)s?)(?![a-z])/i.test(text);
  // "50ml/2fl oz" carries both; the metric volume wins.
  if ((isPound || isOunce) && !isVolumeWord) {
    const factor = isPound ? 454 : 28.35;
    return { quantity: roundQuantity(quantity * factor), unit: "gram" };
  }
  // kg -> grams keeps one mass scale in the database.
  if (unit === "kg") {
    return { quantity: roundQuantity(quantity * 1000), unit: "gram" };
  }
  return { quantity, unit };
}

function matchesAnyUnitWord(text: string): boolean {
  return UNIT_ALIASES.some(([pattern]) => pattern.test(text));
}

function roundQuantity(value: number): number {
  return Number(value.toFixed(2));
}

type StagedIngredient = {
  nameId: string;
  quantity: number;
  unit: Unit;
  category: MappedIngredient["category"];
  baseUnit: MappedIngredient["baseUnit"];
  source: string;
  /** Raw measure string kept so the parsing can be audited. */
  measure: string;
};

type StagedMeal = {
  id: string;
  titleEn: string;
  category: PantryCategory;
  area: string;
  prepTimeMins: number;
  ingredients: StagedIngredient[];
  stepsEn: string[];
};

async function fetchJson(url: string): Promise<any> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`fetch failed ${response.status} for ${url}`);
  }
  return response.json();
}

async function main(): Promise<void> {
  const candidates = new Map<string, string>();
  for (const ingredient of INGREDIENT_QUERIES) {
    const data = await fetchJson(
      `${BASE}/filter.php?i=${encodeURIComponent(ingredient)}`,
    );
    for (const meal of data.meals ?? []) {
      candidates.set(meal.idMeal, meal.strMeal);
    }
  }

  const meals: StagedMeal[] = [];
  const unmapped: Array<{ meal: string; ingredient: string }> = [];
  const skippedMeals: string[] = [];

  for (const id of candidates.keys()) {
    const data = await fetchJson(`${BASE}/lookup.php?i=${id}`);
    const meal = data.meals?.[0];
    if (!meal || !meal.strInstructions) {
      skippedMeals.push(id);
      continue;
    }

    const ingredients: StagedIngredient[] = [];
    for (let index = 1; index <= 20; index += 1) {
      const raw = meal[`strIngredient${index}`];
      const measure = meal[`strMeasure${index}`];
      if (!raw || String(raw).trim() === "") continue;
      const key = String(raw).trim().toLowerCase().replace(/\.$/, "");
      const mapped = EN_TO_ID_INGREDIENT[key];
      if (!mapped) {
        unmapped.push({ meal: meal.strMeal, ingredient: String(raw).trim() });
        continue;
      }
      // A bare number inherits the ingredient's own base unit, so "500"
      // chicken is 500 grams rather than 500 pieces.
      const fallbackUnit: Unit = mapped.baseUnit === "ikat" ? "pcs" : mapped.baseUnit;
      const parsed = parseMeasure(
        measure ? String(measure) : "",
        fallbackUnit,
        mapped.baseUnit === "ikat" ? "pcs" : mapped.baseUnit,
        mapped.name,
      );
      ingredients.push({
        nameId: mapped.name,
        quantity: parsed.quantity,
        unit: parsed.unit,
        category: mapped.category,
        baseUnit: mapped.baseUnit,
        source: String(raw).trim(),
        measure: measure ? String(measure).trim() : "",
      });
    }

    if (ingredients.length < 3) {
      skippedMeals.push(id);
      continue;
    }

    const category = MEALDB_TO_PANTRY_CATEGORY[meal.strCategory] ?? "OTHER";
    const stepsEn = String(meal.strInstructions)
      .split(/\r?\n+/)
      .map((step) => step.replace(/^\s*(step\s*)?\d+[.)]?\s*/i, "").trim())
      .filter((step) => step.length > 12)
      .slice(0, 12);

    meals.push({
      id,
      titleEn: String(meal.strMeal),
      category,
      area: String(meal.strArea ?? meal.strCountry ?? "Unknown"),
      prepTimeMins: Math.min(90, Math.max(10, Math.round(stepsEn.length * 6 + 10))),
      ingredients,
      stepsEn,
    });
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(
    resolve(OUT_DIR, "meals.json"),
    JSON.stringify(
      {
        source: "TheMealDB (test key)",
        fetchedAt: new Date().toISOString(),
        ingredientQueries: INGREDIENT_QUERIES,
        candidates: candidates.size,
        staged: meals.length,
        meals,
      },
      null,
      2,
    ),
  );

  const unmappedCount = new Map<string, number>();
  for (const item of unmapped) {
    unmappedCount.set(item.ingredient, (unmappedCount.get(item.ingredient) ?? 0) + 1);
  }

  console.log(`candidates=${candidates.size} staged=${meals.length} skipped=${skippedMeals.length}`);
  console.log(`output: ${resolve(OUT_DIR, "meals.json")}`);

  // Audit: a number in the hundreds/thousands with a count unit means a
  // mass or volume measure was parsed as "pieces".
  const suspect = [];
  for (const meal of meals) {
    for (const ingredient of meal.ingredients) {
      // The bug signature: a mass/volume amount (hundreds or more) that
      // ended up on a piece count, or a group that contradicts the
      // ingredient's base unit. Small counts ("4 large", "12") are legitimate.
      const groupMismatch =
        (ingredient.baseUnit === "gram" &&
          (ingredient.unit === "ml" || ingredient.unit === "liter")) ||
        (ingredient.baseUnit === "ml" &&
          (ingredient.unit === "gram" || ingredient.unit === "kg"));
      const amountOnPieces =
        ingredient.unit === "pcs" &&
        (ingredient.baseUnit === "gram" || ingredient.baseUnit === "ml") &&
        ingredient.quantity >= 20;
      const suspicious = groupMismatch || amountOnPieces;
      if (suspicious) {
        suspect.push(
          `${meal.titleEn} :: ${ingredient.nameId} ${ingredient.quantity} ${ingredient.unit} (measure: "${ingredient.measure}")`,
        );
      }
    }
  }
  console.log(`suspect measures: ${suspect.length}`);
  for (const row of suspect.slice(0, 15)) {
    console.log(`  ! ${row}`);
  }
  console.log(
    `unmapped ingredients (${unmappedCount.size} distinct): ${Array.from(unmappedCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 40)
      .map(([name, count]) => `${name} x${count}`)
      .join(", ")}`,
  );
  if (process.env.PRINT_TITLES === "1") {
    console.log(meals.map((meal) => `${meal.id} | ${meal.titleEn} | ${meal.area} | ${meal.category}`).join("\n"));
  }
}

await main();