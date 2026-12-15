import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { and, eq } from "drizzle-orm";
import { app } from "../index";
import { getDb } from "../db";
import { pantryItems, recipes } from "../db/schema";
import {
  authenticated,
  cleanupTestUsers,
  signUpTestUser,
  type TestUser,
} from "../test-utils";
import { cookRecipe } from "../services/cook.service";

let user: TestUser;
let recipeId = "";

const RECIPE_TITLE = "Nasi Goreng Sederhana";

function jsonAuth(testUser: TestUser): Record<string, string> {
  return { ...authenticated(testUser).headers, "content-type": "application/json" };
}

async function pantryQuantity(name: string): Promise<number> {
  const [row] = await getDb()
    .select({ quantity: pantryItems.quantity })
    .from(pantryItems)
    .where(
      and(
        eq(pantryItems.householdId, user.householdId),
        eq(pantryItems.customName, name),
      ),
    );
  return Number(row?.quantity ?? 0);
}

async function setPantryQuantity(id: string, quantity: number): Promise<void> {
  const res = await app.request(`/api/pantry/${id}`, {
    method: "PATCH",
    headers: jsonAuth(user),
    body: JSON.stringify({ quantity }),
  });
  expect(res.status).toBe(200);
}

async function pantryItemId(name: string): Promise<string> {
  const [row] = await getDb()
    .select({ id: pantryItems.id })
    .from(pantryItems)
    .where(
      and(
        eq(pantryItems.householdId, user.householdId),
        eq(pantryItems.customName, name),
      ),
    );
  if (!row) {
    throw new Error(`pantry item ${name} not found`);
  }
  return row.id;
}

beforeAll(async () => {
  user = await signUpTestUser("Koki Uji");

  const [recipe] = await getDb()
    .select({ id: recipes.id })
    .from(recipes)
    .where(eq(recipes.title, RECIPE_TITLE));
  if (!recipe) {
    throw new Error(`seed recipe ${RECIPE_TITLE} not found`);
  }
  recipeId = recipe.id;

  const stock = [
    { name: "Beras", quantity: 250, unit: "gram" },
    { name: "Telur Ayam", quantity: 5, unit: "butir" },
    { name: "Bawang Merah", quantity: 10, unit: "siung" },
    { name: "Kecap Manis", quantity: 100, unit: "ml" },
    { name: "Minyak Goreng", quantity: 200, unit: "ml" },
  ];
  for (const item of stock) {
    const res = await app.request("/api/pantry", {
      method: "POST",
      headers: jsonAuth(user),
      body: JSON.stringify({
        ...item,
        category: "OTHER",
        storageLocation: "PANTRY_SHELF",
        minThreshold: 0,
      }),
    });
    expect(res.status).toBe(201);
  }
});

afterAll(async () => {
  if (user) {
    await cleanupTestUsers(user);
  }
});

describe("recipe matcher API (M3.3)", () => {
  test("rekomendasi terurut dan 100% saat bahan lengkap", async () => {
    const res = await app.request("/api/recipes/recommendations", authenticated(user));
    expect(res.status).toBe(200);
    const list = (await res.json()).items;
    const match = list.find((item: { id: string }) => item.id === recipeId);
    expect(match).toBeDefined();
    expect(match.matchPercent).toBe(100);

    const percents = list.map((item: { matchPercent: number }) => item.matchPercent);
    expect(percents).toEqual([...percents].sort((a, b) => b - a));
  });

  test("masak memotong stok sesuai takaran", async () => {
    const res = await app.request(`/api/recipes/${recipeId}/cook`, {
      method: "POST",
      headers: jsonAuth(user),
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.recipeId).toBe(recipeId);
    expect(body.cookingLogId).toBeString();
    expect(body.deductedRows).toBeGreaterThan(0);

    expect(await pantryQuantity("Beras")).toBe(50);
    expect(await pantryQuantity("Telur Ayam")).toBe(4);
  });

  test("menolak masak jika bahan kurang (409) tanpa mengubah stok", async () => {
    const res = await app.request(`/api/recipes/${recipeId}/cook`, {
      method: "POST",
      headers: jsonAuth(user),
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.error).toBe("INSUFFICIENT_STOCK");
    expect(body.missing.map((item: { name: string }) => item.name)).toContain("Beras");
    expect(await pantryQuantity("Beras")).toBe(50);
  });

  test("allowPartial (Tetap Masak) memotong sisa stok", async () => {
    const res = await app.request(`/api/recipes/${recipeId}/cook`, {
      method: "POST",
      headers: jsonAuth(user),
      body: JSON.stringify({ allowPartial: true }),
    });
    expect(res.status).toBe(200);
    expect(await pantryQuantity("Beras")).toBe(0);
  });

  test("rollback: error di tengah transaksi tidak menyisakan perubahan stok", async () => {
    const berasId = await pantryItemId("Beras");
    await setPantryQuantity(berasId, 300);

    const before = await pantryQuantity("Telur Ayam");
    await expect(
      cookRecipe({
        recipeId,
        householdId: user.householdId,
        userId: crypto.randomUUID(), // violates cooking_logs FK → rollback
        allowPartial: true,
      }),
    ).rejects.toThrow();

    expect(await pantryQuantity("Beras")).toBe(300);
    expect(await pantryQuantity("Telur Ayam")).toBe(before);
  });

  test("resep tidak dikenal mengembalikan 404", async () => {
    const res = await app.request(`/api/recipes/${crypto.randomUUID()}/cook`, {
      method: "POST",
      headers: jsonAuth(user),
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(404);
  });
});
