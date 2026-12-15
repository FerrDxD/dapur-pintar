import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { app } from "../index";
import {
  authenticated,
  cleanupTestUsers,
  signUpTestUser,
  type TestUser,
} from "../test-utils";

let userA: TestUser;
let userB: TestUser;
let itemId = "";

const NEW_ITEM = {
  name: "Telur Ayam",
  category: "PROTEIN",
  storageLocation: "FRIDGE",
  quantity: 4,
  unit: "butir",
  minThreshold: 2,
};

function jsonAuth(testUser: TestUser): Record<string, string> {
  return { ...authenticated(testUser).headers, "content-type": "application/json" };
}

beforeAll(async () => {
  userA = await signUpTestUser("Pengguna A");
  userB = await signUpTestUser("Pengguna B");
});

afterAll(async () => {
  await cleanupTestUsers(
    ...[userA, userB].filter((user): user is TestUser => Boolean(user)),
  );
});

describe("pantry CRUD (M3.2)", () => {
  test("menolak body tidak valid dengan 400", async () => {
    const res = await app.request("/api/pantry", {
      method: "POST",
      headers: jsonAuth(userA),
      body: JSON.stringify({ name: "" }),
    });
    expect(res.status).toBe(400);
  });

  test("membuat bahan baru", async () => {
    const res = await app.request("/api/pantry", {
      method: "POST",
      headers: jsonAuth(userA),
      body: JSON.stringify(NEW_ITEM),
    });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.name).toBe("Telur Ayam");
    expect(body.quantity).toBe(4);
    expect(body.ingredientId).toBeString();
    itemId = body.id;
  });

  test("daftar bahan terisolasi per household", async () => {
    const listA = await app.request("/api/pantry", authenticated(userA));
    expect(listA.status).toBe(200);
    const pageA = await listA.json();
    expect(pageA.items.map((item: { id: string }) => item.id)).toContain(itemId);

    const listB = await app.request("/api/pantry", authenticated(userB));
    expect(listB.status).toBe(200);
    const pageB = await listB.json();
    expect(pageB.items.map((item: { id: string }) => item.id)).not.toContain(itemId);
  });

  test("paginasi membatasi jumlah item yang dikembalikan", async () => {
    // Seed a second item so the household has more than one row.
    const extra = await app.request("/api/pantry", {
      method: "POST",
      headers: jsonAuth(userA),
      body: JSON.stringify({ ...NEW_ITEM, name: "Beras" }),
    });
    expect(extra.status).toBe(201);

    const res = await app.request("/api/pantry?limit=1&offset=0", authenticated(userA));
    expect(res.status).toBe(200);
    const page = await res.json();
    expect(page.items).toHaveLength(1);
    expect(page.limit).toBe(1);
    expect(page.total).toBeGreaterThan(1);
    expect(page.hasMore).toBe(true);

    const second = await app.request("/api/pantry?limit=1&offset=1", authenticated(userA));
    expect((await second.json()).items).toHaveLength(1);
  });

  test("quick stepper menambah dan memotong stok, minimal 0", async () => {
    const plus = await app.request(`/api/pantry/${itemId}/adjust`, {
      method: "PATCH",
      headers: jsonAuth(userA),
      body: JSON.stringify({ delta: 2 }),
    });
    expect(plus.status).toBe(200);
    expect((await plus.json()).quantity).toBe(6);

    const minus = await app.request(`/api/pantry/${itemId}/adjust`, {
      method: "PATCH",
      headers: jsonAuth(userA),
      body: JSON.stringify({ delta: -100 }),
    });
    expect(minus.status).toBe(200);
    expect((await minus.json()).quantity).toBe(0);

    const stillZero = await app.request(`/api/pantry/${itemId}/adjust`, {
      method: "PATCH",
      headers: jsonAuth(userA),
      body: JSON.stringify({ delta: -1 }),
    });
    expect((await stillZero.json()).quantity).toBe(0);
  });

  test("menolak delta 0", async () => {
    const res = await app.request(`/api/pantry/${itemId}/adjust`, {
      method: "PATCH",
      headers: jsonAuth(userA),
      body: JSON.stringify({ delta: 0 }),
    });
    expect(res.status).toBe(400);
  });

  test("mengedit bahan", async () => {
    const res = await app.request(`/api/pantry/${itemId}`, {
      method: "PATCH",
      headers: jsonAuth(userA),
      body: JSON.stringify({ quantity: 3, expiryDate: "2026-12-20" }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.quantity).toBe(3);
    expect(body.expiryDate).toBe("2026-12-20");
  });

  test("user B tidak bisa mengubah atau menghapus bahan user A", async () => {
    const patch = await app.request(`/api/pantry/${itemId}`, {
      method: "PATCH",
      headers: jsonAuth(userB),
      body: JSON.stringify({ quantity: 99 }),
    });
    expect(patch.status).toBe(404);

    const adjust = await app.request(`/api/pantry/${itemId}/adjust`, {
      method: "PATCH",
      headers: jsonAuth(userB),
      body: JSON.stringify({ delta: 1 }),
    });
    expect(adjust.status).toBe(404);

    const del = await app.request(`/api/pantry/${itemId}`, {
      method: "DELETE",
      headers: authenticated(userB).headers,
    });
    expect(del.status).toBe(404);
  });

  test("menghapus bahan milik sendiri", async () => {
    const del = await app.request(`/api/pantry/${itemId}`, {
      method: "DELETE",
      headers: authenticated(userA).headers,
    });
    expect(del.status).toBe(200);

    const again = await app.request(`/api/pantry/${itemId}`, {
      method: "DELETE",
      headers: authenticated(userA).headers,
    });
    expect(again.status).toBe(404);
  });
});
