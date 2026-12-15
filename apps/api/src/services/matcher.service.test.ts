import { describe, expect, test } from "bun:test";
import {
  computeRecipeMatch,
  getAvailableQuantity,
  planDeductions,
  type PantryStock,
  type RecipeRequirement,
  type StockRow,
} from "./matcher.service";

const EGGS = {
  ingredientId: "ing-eggs",
  name: "Telur Ayam",
} as const;

function requirement(overrides: Partial<RecipeRequirement> = {}): RecipeRequirement {
  return { ...EGGS, requiredQty: 2, unit: "butir", isOptional: false, ...overrides };
}

function stock(overrides: Partial<PantryStock> = {}): PantryStock {
  return { ...EGGS, quantity: 2, unit: "butir", ...overrides };
}

function stockRow(id: string, overrides: Partial<StockRow> = {}): StockRow {
  return { id, ...stock(), ...overrides };
}

describe("getAvailableQuantity", () => {
  test("menjumlahkan beberapa baris dengan satuan sama", () => {
    expect(
      getAvailableQuantity(requirement(), [
        stock({ quantity: 2 }),
        stock({ quantity: 3 }),
      ]),
    ).toBe(5);
  });

  test("mengonversi kg ke gram", () => {
    const chicken = requirement({
      ingredientId: "ing-chicken",
      name: "Dada Ayam",
      requiredQty: 500,
      unit: "gram",
    });
    expect(
      getAvailableQuantity(chicken, [
        { ...chicken, quantity: 0.5, unit: "kg" },
      ]),
    ).toBe(500);
  });

  test("mengonversi liter dan sdm ke ml", () => {
    const oil = requirement({
      ingredientId: "ing-oil",
      name: "Minyak Goreng",
      requiredQty: 30,
      unit: "ml",
    });
    expect(
      getAvailableQuantity(oil, [
        { ...oil, quantity: 0.5, unit: "liter" },
        { ...oil, quantity: 2, unit: "sdm" },
      ]),
    ).toBe(530);
  });

  test("mengabaikan satuan yang tidak sekelompok (gram vs ml)", () => {
    const flour = requirement({
      ingredientId: "ing-flour",
      name: "Tepung Terigu",
      requiredQty: 100,
      unit: "gram",
    });
    expect(
      getAvailableQuantity(flour, [{ ...flour, quantity: 1, unit: "liter" }]),
    ).toBe(0);
  });

  test("mengabaikan stok kosong", () => {
    expect(
      getAvailableQuantity(requirement(), [stock({ quantity: 0 })]),
    ).toBe(0);
  });

  test("fallback ke nama bahan jika ingredientId null", () => {
    expect(
      getAvailableQuantity(requirement(), [
        stock({ ingredientId: null, name: "  telur ayam ", quantity: 4 }),
      ]),
    ).toBe(4);
  });

  test("tidak mencocokkan ingredientId berbeda meski nama sama", () => {
    expect(
      getAvailableQuantity(requirement(), [
        stock({ ingredientId: "ing-other", name: "Telur Ayam" }),
      ]),
    ).toBe(0);
  });
});

describe("computeRecipeMatch", () => {
  test("100% jika semua bahan wajib tersedia", () => {
    const result = computeRecipeMatch(
      [requirement(), requirement({ ingredientId: "ing-salt", name: "Garam", requiredQty: 1, unit: "gram" })],
      [stock(), stock({ ingredientId: "ing-salt", name: "Garam", quantity: 5, unit: "gram" })],
    );
    expect(result.matchPercent).toBe(100);
    expect(result.availableCount).toBe(2);
    expect(result.totalCount).toBe(2);
    expect(result.missing).toEqual([]);
  });

  test("50% jika satu dari dua bahan wajib kurang", () => {
    const result = computeRecipeMatch(
      [requirement(), requirement({ ingredientId: "ing-salt", name: "Garam" })],
      [stock()],
    );
    expect(result.matchPercent).toBe(50);
    expect(result.missing.map((item) => item.name)).toEqual(["Garam"]);
  });

  test("bahan opsional tidak menurunkan persentase", () => {
    const result = computeRecipeMatch(
      [requirement(), requirement({ ingredientId: "ing-salt", name: "Garam", isOptional: true })],
      [stock()],
    );
    expect(result.matchPercent).toBe(100);
    expect(result.totalCount).toBe(1);
  });

  test("stok kurang dari takaran dihitung tidak tersedia", () => {
    const result = computeRecipeMatch([requirement({ requiredQty: 5 })], [stock({ quantity: 4 })]);
    expect(result.matchPercent).toBe(0);
  });

  test("resep tanpa bahan wajib dianggap 100%", () => {
    expect(computeRecipeMatch([], []).matchPercent).toBe(100);
  });
});

describe("planDeductions", () => {
  test("memotong dari satu baris stok", () => {
    const plan = planDeductions([requirement({ requiredQty: 2 })], [stockRow("a", { quantity: 5 })]);
    expect(plan.updates).toEqual([{ id: "a", newQuantity: 3 }]);
    expect(plan.shortages).toEqual([]);
  });

  test("memecah pemotongan lintas baris dengan konversi satuan", () => {
    const chicken = requirement({
      ingredientId: "ing-chicken",
      name: "Dada Ayam",
      requiredQty: 700,
      unit: "gram",
    });
    const plan = planDeductions(
      [chicken],
      [
        stockRow("a", { ...chicken, quantity: 0.5, unit: "kg" }),
        stockRow("b", { ...chicken, quantity: 300, unit: "gram" }),
      ],
    );
    expect(plan.updates).toEqual([
      { id: "a", newQuantity: 0 },
      { id: "b", newQuantity: 100 },
    ]);
    expect(plan.shortages).toEqual([]);
  });

  test("melaporkan kekurangan jika stok tidak cukup", () => {
    const plan = planDeductions([requirement({ requiredQty: 10 })], [stockRow("a", { quantity: 4 })]);
    expect(plan.updates).toEqual([{ id: "a", newQuantity: 0 }]);
    expect(plan.shortages.map((item) => item.name)).toEqual(["Telur Ayam"]);
  });

  test("hanya baris yang berubah masuk ke updates", () => {
    const plan = planDeductions(
      [requirement({ requiredQty: 1 })],
      [stockRow("a", { quantity: 5 }), stockRow("b", { ingredientId: "ing-other", name: "Garam" })],
    );
    expect(plan.updates).toEqual([{ id: "a", newQuantity: 4 }]);
  });

  test("melewati bahan opsional", () => {
    const plan = planDeductions(
      [requirement({ isOptional: true })],
      [stockRow("a", { quantity: 5 })],
    );
    expect(plan.updates).toEqual([]);
    expect(plan.shortages).toEqual([]);
  });

  test("tidak memotong stok bersatuan tidak sekelompok", () => {
    const flour = requirement({
      ingredientId: "ing-flour",
      name: "Tepung Terigu",
      requiredQty: 100,
      unit: "gram",
    });
    const plan = planDeductions([flour], [stockRow("a", { ...flour, quantity: 1, unit: "liter" })]);
    expect(plan.updates).toEqual([]);
    expect(plan.shortages).toHaveLength(1);
  });
});
