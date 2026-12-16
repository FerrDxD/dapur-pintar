import { eq } from "drizzle-orm";
import { getDb, closeDb } from "./index";
import { ingredientsMaster, recipeIngredients, recipes } from "./schema";
import type { PantryCategory, RecipeDifficulty, Unit } from "@dapur-pintar/shared";
import importedData from "./seed/recipes-import.json";

type ImportedRecipe = {
  mealdbId: string;
  judul: string;
  kategori: string;
  prepTimeMins: number;
  ingredients: Array<{
    name: string;
    quantity: number;
    unit: Unit;
    category: PantryCategory;
    baseUnit: "gram" | "ml" | "pcs" | "ikat";
  }>;
  langkah: string[];
};

const imported = importedData as unknown as { count: number; recipes: ImportedRecipe[] };

type SeedIngredient = {
  name: string;
  category: PantryCategory;
  baseUnit: "gram" | "ml" | "pcs";
};

type SeedRecipeIngredient = {
  name: string;
  requiredQty: string;
  unit: Unit;
  isOptional?: boolean;
};

type SeedRecipe = {
  title: string;
  category: string;
  prepTimeMins: number;
  difficulty: RecipeDifficulty;
  steps: string[];
  ingredients: SeedRecipeIngredient[];
};

const INGREDIENTS: SeedIngredient[] = [
  { name: "Telur Ayam", category: "PROTEIN", baseUnit: "pcs" },
  { name: "Dada Ayam", category: "PROTEIN", baseUnit: "gram" },
  { name: "Ikan Nila", category: "PROTEIN", baseUnit: "gram" },
  { name: "Tahu", category: "PROTEIN", baseUnit: "pcs" },
  { name: "Tempe", category: "PROTEIN", baseUnit: "gram" },
  { name: "Sawi Hijau", category: "VEGETABLE_FRUIT", baseUnit: "pcs" },
  { name: "Bayam", category: "VEGETABLE_FRUIT", baseUnit: "pcs" },
  { name: "Wortel", category: "VEGETABLE_FRUIT", baseUnit: "pcs" },
  { name: "Kentang", category: "CARBOHYDRATE", baseUnit: "gram" },
  { name: "Tomat", category: "VEGETABLE_FRUIT", baseUnit: "pcs" },
  { name: "Cabai Merah", category: "VEGETABLE_FRUIT", baseUnit: "gram" },
  { name: "Bawang Merah", category: "SPICE_SAUCE", baseUnit: "pcs" },
  { name: "Bawang Putih", category: "SPICE_SAUCE", baseUnit: "pcs" },
  { name: "Kunyit", category: "SPICE_SAUCE", baseUnit: "gram" },
  { name: "Jahe", category: "SPICE_SAUCE", baseUnit: "gram" },
  { name: "Beras", category: "CARBOHYDRATE", baseUnit: "gram" },
  { name: "Mie Instan", category: "CARBOHYDRATE", baseUnit: "pcs" },
  { name: "Tepung Terigu", category: "CARBOHYDRATE", baseUnit: "gram" },
  { name: "Garam", category: "SPICE_SAUCE", baseUnit: "gram" },
  { name: "Kecap Manis", category: "SPICE_SAUCE", baseUnit: "ml" },
  { name: "Minyak Goreng", category: "SPICE_SAUCE", baseUnit: "ml" },
  { name: "Gula Pasir", category: "SPICE_SAUCE", baseUnit: "gram" },
  { name: "Susu UHT", category: "DAIRY_PROCESSED", baseUnit: "ml" },
  { name: "Mentega", category: "DAIRY_PROCESSED", baseUnit: "gram" },
  { name: "Keju", category: "DAIRY_PROCESSED", baseUnit: "gram" },
];

const RECIPES: SeedRecipe[] = [
  {
    title: "Telur Dadar Bawang",
    category: "Telur",
    prepTimeMins: 10,
    difficulty: "EASY",
    steps: [
      "Kocok telur bersama sedikit garam.",
      "Iris bawang merah dan tumis dengan minyak goreng hingga harum.",
      "Tuang kocokan telur, masak hingga kedua sisi matang keemasan.",
    ],
    ingredients: [
      { name: "Telur Ayam", requiredQty: "2", unit: "butir" },
      { name: "Bawang Merah", requiredQty: "2", unit: "siung" },
      { name: "Minyak Goreng", requiredQty: "1", unit: "sdm" },
      { name: "Garam", requiredQty: "1", unit: "sdt" },
    ],
  },
  {
    title: "Tumis Sawi Hijau",
    category: "Sayuran",
    prepTimeMins: 15,
    difficulty: "EASY",
    steps: [
      "Cuci bersih sawi lalu potong-potong.",
      "Tumis bawang putih cincang hingga harum.",
      "Masukkan sawi, bumbui garam, masak hingga layu. Angkat.",
    ],
    ingredients: [
      { name: "Sawi Hijau", requiredQty: "1", unit: "ikat" },
      { name: "Bawang Putih", requiredQty: "2", unit: "siung" },
      { name: "Minyak Goreng", requiredQty: "1", unit: "sdm" },
      { name: "Garam", requiredQty: "1", unit: "sdt" },
    ],
  },
  {
    title: "Ayam Goreng Kuning",
    category: "Ayam",
    prepTimeMins: 30,
    difficulty: "MEDIUM",
    steps: [
      "Haluskan bawang putih, kunyit, dan garam.",
      "Lumuri dada ayam dengan bumbu halus, diamkan 10 menit.",
      "Goreng dalam minyak panas hingga matang keemasan.",
    ],
    ingredients: [
      { name: "Dada Ayam", requiredQty: "500", unit: "gram" },
      { name: "Bawang Putih", requiredQty: "3", unit: "siung" },
      { name: "Kunyit", requiredQty: "5", unit: "gram" },
      { name: "Minyak Goreng", requiredQty: "3", unit: "sdm" },
      { name: "Garam", requiredQty: "1", unit: "sdt" },
    ],
  },
  {
    title: "Nasi Goreng Sederhana",
    category: "Nasi",
    prepTimeMins: 20,
    difficulty: "EASY",
    steps: [
      "Masak nasi terlebih dahulu, dinginkan sebentar.",
      "Tumis bawang merah hingga harum, masukkan telur dan orak-arik.",
      "Masukkan nasi, kecap manis, dan garam. Aduk rata dan masak 3 menit.",
    ],
    ingredients: [
      { name: "Beras", requiredQty: "200", unit: "gram" },
      { name: "Telur Ayam", requiredQty: "1", unit: "butir" },
      { name: "Bawang Merah", requiredQty: "3", unit: "siung" },
      { name: "Kecap Manis", requiredQty: "1", unit: "sdm" },
      { name: "Minyak Goreng", requiredQty: "2", unit: "sdm" },
      { name: "Garam", requiredQty: "1", unit: "sdt", isOptional: true },
    ],
  },
  {
    title: "Sup Ayam Wortel",
    category: "Sup",
    prepTimeMins: 40,
    difficulty: "MEDIUM",
    steps: [
      "Rebus ayam hingga berubah warna, buang kotorannya.",
      "Masukkan bawang putih, wortel, dan kentang. Masak hingga empuk.",
      "Bumbui garam, koreksi rasa, sajikan hangat.",
    ],
    ingredients: [
      { name: "Dada Ayam", requiredQty: "250", unit: "gram" },
      { name: "Wortel", requiredQty: "2", unit: "buah" },
      { name: "Kentang", requiredQty: "150", unit: "gram" },
      { name: "Bawang Putih", requiredQty: "2", unit: "siung" },
      { name: "Garam", requiredQty: "1", unit: "sdt" },
    ],
  },
];

/** Idempotent seed: safe to run repeatedly against the same database. */
export async function seed(): Promise<void> {
  const db = getDb();

  await db.transaction(async (tx) => {
    for (const ingredient of [...INGREDIENTS, ...EXTRA_INGREDIENTS]) {
      await tx
        .insert(ingredientsMaster)
        .values(ingredient)
        .onConflictDoNothing({ target: ingredientsMaster.name });
    }

    const master = await tx.select().from(ingredientsMaster);
    const idByName = new Map(master.map((item) => [item.name, item.id]));

    for (const recipe of RECIPES) {
      const existing = await tx
        .select({ id: recipes.id })
        .from(recipes)
        .where(eq(recipes.title, recipe.title));
      if (existing.length > 0) {
        continue;
      }

      const [inserted] = await tx
        .insert(recipes)
        .values({
          title: recipe.title,
          category: recipe.category,
          prepTimeMins: recipe.prepTimeMins,
          difficulty: recipe.difficulty,
          steps: recipe.steps,
        })
        .returning({ id: recipes.id });
      if (!inserted) {
        throw new Error(`Gagal menyimpan resep ${recipe.title}`);
      }

      for (const item of recipe.ingredients) {
        const ingredientId = idByName.get(item.name);
        if (!ingredientId) {
          throw new Error(`Bahan ${item.name} tidak ditemukan di master`);
        }
        await tx.insert(recipeIngredients).values({
          recipeId: inserted.id,
          ingredientId,
          requiredQty: item.requiredQty,
          unit: item.unit,
          isOptional: item.isOptional ?? false,
        });
      }
    }

    await seedImportedRecipes(tx, idByName);
  });

  console.log(
    `Seed selesai: ${INGREDIENTS.length} bahan manual + ${EXTRA_INGREDIENTS.length} bahan impor, ${RECIPES.length} resep manual + ${imported.count} resep impor.`,
  );
}

/** Ingredient master rows the imported recipes need beyond the manual list. */
const EXTRA_INGREDIENTS = collectImportedIngredients();

function collectImportedIngredients(): Array<{
  name: string;
  category: PantryCategory;
  baseUnit: "gram" | "ml" | "pcs";
}> {
  const byName = new Map<string, { name: string; category: PantryCategory; baseUnit: "gram" | "ml" | "pcs" }>();
  for (const recipe of imported.recipes) {
    for (const ingredient of recipe.ingredients) {
      byName.set(ingredient.name, {
        name: ingredient.name,
        category: ingredient.category as PantryCategory,
        baseUnit: ingredient.baseUnit as "gram" | "ml" | "pcs",
      });
    }
  }
  return Array.from(byName.values()).sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Inserts the curated imported recipes (TheMealDB data + Indonesian copy)
 * alongside the hand-written ones. Idempotent: keyed by recipe title.
 */
async function seedImportedRecipes(
  tx: Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0],
  idByNameByName: Map<string, string>,
): Promise<void> {
  for (const recipe of imported.recipes) {
    const [existing] = await tx
      .select({ id: recipes.id })
      .from(recipes)
      .where(eq(recipes.title, recipe.judul));

    let recipeId: string;
    if (existing) {
      // Refresh curated content: a corrected takaran or step must reach an
      // already-seeded database instead of being silently skipped.
      await tx
        .update(recipes)
        .set({
          category: recipe.kategori,
          prepTimeMins: recipe.prepTimeMins,
          steps: recipe.langkah,
        })
        .where(eq(recipes.id, existing.id));
      await tx
        .delete(recipeIngredients)
        .where(eq(recipeIngredients.recipeId, existing.id));
      recipeId = existing.id;
    } else {
      const [inserted] = await tx
        .insert(recipes)
        .values({
          title: recipe.judul,
          category: recipe.kategori,
          prepTimeMins: recipe.prepTimeMins,
          difficulty: "MEDIUM",
          steps: recipe.langkah,
        })
        .returning({ id: recipes.id });
      if (!inserted) {
        throw new Error(`Gagal menyimpan resep impor ${recipe.judul}`);
      }
      recipeId = inserted.id;
    }
    for (const ingredient of recipe.ingredients) {
      const ingredientId = idByNameByName.get(ingredient.name);
      if (!ingredientId) {
        throw new Error(`Bahan impor ${ingredient.name} tidak ditemukan di master`);
      }
      await tx.insert(recipeIngredients).values({
        recipeId: recipeId,
        ingredientId,
        requiredQty: Number(ingredient.quantity).toFixed(2),
        unit: ingredient.unit,
        isOptional: false,
      });
    }
  }
}

if (import.meta.main) {
  try {
    await seed();
    // The recipe catalog cache is keyed on the seeded data; drop it so the
    // next request reads fresh rows.
    const { clearCatalogCache } = await import("../services/recipe-catalog.cache");
    clearCatalogCache();
  } finally {
    await closeDb();
  }
}
