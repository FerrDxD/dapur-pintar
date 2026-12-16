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

const UNIT_ALIASES: Array<[RegExp, Unit]> = [
  [/\bkilograms?\b|\bkgs?\b|\bkg\b/i, "kg"],
  [/\bgrams?\b|\bgms?\b|\bgr\b|\bg\b/i, "gram"],
  [/\bons?\b/i, "ons"],
  [/\bounce/i, "ons"],
  [/\bmillilit(re|er)s?\b|\bmls?\b/i, "ml"],
  [/\blit(re|er)s?\b|\blts?\b/i, "liter"],
  [/\btablespoons?\b|\btbsps?\b|\btbs\b|\btbsp\b/i, "sdm"],
  [/\bteaspoons?\b|\btspn?\b|\btsp\b/i, "sdt"],
  [/\bcloves?\b/i, "siung"],
  [/\bslices?\b/i, "pcs"],
  [/\bcups?\b/i, "ml"],
  [/\bbunch/i, "ikat"],
  [/\bbunch(es)?\b/i, "ikat"],
  [/\bleaves?\b/i, "pcs"],
  [/\bpinch(es)?\b/i, "gram"],
  [/\bsprigs?\b/i, "pcs"],
  [/\bcans?\b/i, "bungkus"],
  [/\bpackets?\b/i, "bungkus"],
  [/\bhandful\b/i, "gram"],
  [/\bfillet/i, "pcs"],
  [/\bbreasts?\b/i, "pcs"],
  [/\bthighs?\b/i, "pcs"],
  [/\blegs?\b/i, "pcs"],
  [/\bmedium\b/i, "pcs"],
  [/\blarge\b/i, "pcs"],
  [/\bsmall\b/i, "pcs"],
];

function toUnit(word: string | undefined): Unit {
  if (!word) return "pcs";
  for (const [pattern, unit] of UNIT_ALIASES) {
    if (pattern.test(word)) return unit;
  }
  return "pcs";
}

/** Parses a TheMealDB measure such as "450g", "2 tablespoons", "1/4 cup", "1". */
function parseMeasure(raw: string): { quantity: number; unit: Unit } {
  const text = raw.trim().toLowerCase();
  if (text === "" || /^(to (taste|serve|garnish)|garnish|as required|desired)/.test(text)) {
    return { quantity: 1, unit: "pcs" };
  }
  const numberMatch = text.match(/(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+))?/);
  let quantity = 1;
  if (numberMatch) {
    const whole = Number(numberMatch[1]);
    const fraction = numberMatch[2] ? whole / Number(numberMatch[2]) : 0;
    quantity = fraction > 0 ? fraction : whole;
  }
  const unit = toUnit(text);
  // A bare "cup" measure is millilitres in this app's vocabulary.
  const volume = /\bcups?\b/i.test(text);
  return {
    quantity: volume ? Math.round(quantity * 240) : quantity,
    unit: volume ? "ml" : unit,
  };
}

type StagedIngredient = {
  nameId: string;
  quantity: number;
  unit: Unit;
  category: MappedIngredient["category"];
  baseUnit: MappedIngredient["baseUnit"];
  source: string;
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
      const parsed = parseMeasure(measure ? String(measure) : "1");
      ingredients.push({
        nameId: mapped.name,
        quantity: parsed.quantity,
        unit: parsed.unit,
        category: mapped.category,
        baseUnit: mapped.baseUnit,
        source: String(raw).trim(),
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