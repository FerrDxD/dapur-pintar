/**
 * Merges the curated Indonesian copy (seed/recipes-id-*.json) with the
 * ingredient lines pulled from TheMealDB, and writes the repo-committed
 * `seed/recipes-import.json` the seeder consumes. Requires the staging file
 * from `fetch-meals.ts`.
 */
const fs = require("fs");
const path = require("path");

const stagingPath = path.join(
  process.env.LOCALAPPDATA ?? process.env.TEMP ?? ".",
  "opencode",
  "dapur-pintar-import",
  "meals.json",
);
const staging = JSON.parse(fs.readFileSync(stagingPath, "utf8"));
const byId = new Map(staging.meals.map((meal) => [meal.id, meal]));

const seedDir = path.join(__dirname, "seed");
const curated = [];
for (const file of ["recipes-id-1.json", "recipes-id-2.json", "recipes-id-3.json", "recipes-id-4.json"]) {
  curated.push(...JSON.parse(fs.readFileSync(path.join(seedDir, file), "utf8")));
}

const recipes = [];
const missing = [];
for (const entry of curated) {
  const meal = byId.get(entry.mealdbId);
  if (!meal) {
    missing.push(entry.mealdbId);
    continue;
  }
  if (entry.langkah.length < 3) {
    throw new Error(`${entry.mealdbId} has fewer than 3 steps`);
  }
  recipes.push({
    mealdbId: entry.mealdbId,
    judul: entry.judul,
    kategori: entry.kategori,
    prepTimeMins: meal.prepTimeMins,
    ingredients: meal.ingredients.map((ingredient) => ({
      name: ingredient.nameId,
      quantity: ingredient.quantity,
      unit: ingredient.unit,
      category: ingredient.category,
      baseUnit: ingredient.baseUnit,
    })),
    langkah: entry.langkah,
  });
}

if (missing.length > 0) {
  throw new Error(`staging data missing for: ${missing.join(", ")}`);
}

recipes.sort((a, b) => a.judul.localeCompare(b.judul, "id"));
fs.writeFileSync(
  path.join(seedDir, "recipes-import.json"),
  JSON.stringify({ source: "TheMealDB + kurasi DapurPintar", count: recipes.length, recipes }, null, 2),
);
console.log(`wrote ${recipes.length} recipes -> seed/recipes-import.json`);
const ingredientNames = new Set(recipes.flatMap((r) => r.ingredients.map((i) => i.name)));
console.log(`distinct Indonesian ingredients: ${ingredientNames.size}`);