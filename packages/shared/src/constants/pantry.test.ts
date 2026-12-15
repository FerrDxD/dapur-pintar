import { describe, expect, test } from "bun:test";
import { convertQuantity, getUnitGroup, roundQuantity } from "./pantry";

describe("unit conversion", () => {
  test("satuan sama dikembalikan apa adanya", () => {
    expect(convertQuantity(3, "butir", "butir")).toBe(3);
  });

  test("massa: kg dan ons ke gram", () => {
    expect(convertQuantity(1, "kg", "gram")).toBe(1000);
    expect(convertQuantity(2, "ons", "gram")).toBe(200);
    expect(convertQuantity(500, "gram", "kg")).toBe(0.5);
  });

  test("volume: liter, sdm, sdt ke ml", () => {
    expect(convertQuantity(1, "liter", "ml")).toBe(1000);
    expect(convertQuantity(1, "sdm", "ml")).toBe(15);
    expect(convertQuantity(3, "sdt", "sdm")).toBe(1);
  });

  test("satuan utuh satu grup dengan pcs", () => {
    expect(convertQuantity(2, "butir", "pcs")).toBe(2);
    expect(convertQuantity(1, "ikat", "pcs")).toBe(1);
  });

  test("grup berbeda menghasilkan null", () => {
    expect(convertQuantity(1, "kg", "liter")).toBeNull();
    expect(convertQuantity(1, "gram", "butir")).toBeNull();
  });

  test("pengelompokan satuan", () => {
    expect(getUnitGroup("kg")).toBe("MASS");
    expect(getUnitGroup("sdm")).toBe("VOLUME");
    expect(getUnitGroup("bungkus")).toBe("COUNT");
  });

  test("pembulatan dua desimal", () => {
    expect(roundQuantity(0.1 + 0.2)).toBe(0.3);
    expect(roundQuantity(1.005)).toBe(1);
    expect(roundQuantity(1.234)).toBe(1.23);
  });
});
