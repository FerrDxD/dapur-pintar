import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { app } from "../index";
import { getDb } from "../db";
import { recipes } from "../db/schema";
import {
  authenticated,
  cleanupTestUsers,
  signUpTestUser,
  type TestUser,
} from "../test-utils";

let user: TestUser;
let other: TestUser;
let shoppingItemId = "";
let recipeId = "";

function jsonAuth(testUser: TestUser): Record<string, string> {
  return { ...authenticated(testUser).headers, "content-type": "application/json" };
}

async function listShopping(): Promise<Array<{ id: string; itemName: string; isChecked: boolean }>> {
  const res = await app.request("/api/shopping", authenticated(user));
  expect(res.status).toBe(200);
  const page = await res.json();
  return page.items;
}

beforeAll(async () => {
  user = await signUpTestUser("Belanja Uji");
  other = await signUpTestUser("Belanja Lain");

  const [recipe] = await getDb()
    .select({ id: recipes.id })
    .from(recipes)
    .where(eq(recipes.title, "Sup Ayam Wortel"));
  if (!recipe) {
    throw new Error("seed recipe Sup Ayam Wortel not found");
  }
  recipeId = recipe.id;

  // One low-stock item: 1 butir, threshold 3.
  const res = await app.request("/api/pantry", {
    method: "POST",
    headers: jsonAuth(user),
    body: JSON.stringify({
      name: "Telur Ayam",
      category: "PROTEIN",
      storageLocation: "FRIDGE",
      quantity: 1,
      unit: "butir",
      minThreshold: 3,
    }),
  });
  expect(res.status).toBe(201);
});

afterAll(async () => {
  await cleanupTestUsers(
    ...[user, other].filter((item): item is TestUser => Boolean(item)),
  );
});

describe("smart shopping list (M3.4)", () => {
  test("tarik stok menipis tanpa duplikasi", async () => {
    const first = await app.request("/api/shopping/sync-low-stock", {
      method: "POST",
      headers: authenticated(user).headers,
    });
    expect(first.status).toBe(200);
    expect((await first.json()).added).toBe(1);

    const second = await app.request("/api/shopping/sync-low-stock", {
      method: "POST",
      headers: authenticated(user).headers,
    });
    expect((await second.json()).added).toBe(0);

    const items = await listShopping();
    const eggs = items.filter((item) => item.itemName === "Telur Ayam");
    expect(eggs).toHaveLength(1);
  });

  test("tambah manual, centang, dan hapus item selesai", async () => {
    const created = await app.request("/api/shopping", {
      method: "POST",
      headers: jsonAuth(user),
      body: JSON.stringify({ itemName: "Sabun Cuci Piring", quantity: 2, unit: "pcs" }),
    });
    expect(created.status).toBe(201);
    const body = await created.json();
    shoppingItemId = body.id;

    const checked = await app.request(`/api/shopping/${shoppingItemId}`, {
      method: "PATCH",
      headers: jsonAuth(user),
      body: JSON.stringify({ isChecked: true }),
    });
    expect(checked.status).toBe(200);
    expect((await checked.json()).isChecked).toBe(true);

    const cleared = await app.request("/api/shopping/completed", {
      method: "DELETE",
      headers: authenticated(user).headers,
    });
    expect(cleared.status).toBe(200);
    expect((await cleared.json()).deleted).toBe(1);

    const items = await listShopping();
    expect(items.map((item) => item.itemName)).not.toContain("Sabun Cuci Piring");
  });

  test("bahan kurang dari resep masuk daftar belanja tanpa duplikasi", async () => {
    const first = await app.request(`/api/shopping/from-recipe/${recipeId}`, {
      method: "POST",
      headers: authenticated(user).headers,
    });
    expect(first.status).toBe(200);
    const added = (await first.json()).added as number;
    expect(added).toBeGreaterThan(0);

    const second = await app.request(`/api/shopping/from-recipe/${recipeId}`, {
      method: "POST",
      headers: authenticated(user).headers,
    });
    expect((await second.json()).added).toBe(0);

    const items = await listShopping();
    expect(items.map((item) => item.itemName)).toContain("Dada Ayam");
  });

  test("household lain tidak bisa mengubah item belanja saya", async () => {
    const [item] = await listShopping();
    expect(item).toBeDefined();
    const patch = await app.request(`/api/shopping/${item!.id}`, {
      method: "PATCH",
      headers: jsonAuth(other),
      body: JSON.stringify({ isChecked: true }),
    });
    expect(patch.status).toBe(404);

    const del = await app.request(`/api/shopping/${item!.id}`, {
      method: "DELETE",
      headers: authenticated(other).headers,
    });
    expect(del.status).toBe(404);
  });
});
