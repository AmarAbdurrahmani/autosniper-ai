import assert from "node:assert/strict";
import { test } from "node:test";
import { estimateImport, isUnderpriced, landedSaving, valuate, variantKey, type Listing } from "./pricing";

const car = (id: string, priceEur: number, extra: Partial<Listing> = {}): Listing => ({
  externalId: id, source: "as24", market: "de", title: "2019 BMW 318 318d Touring", year: 2019, km: 100_000,
  fuel: "diesel", gearbox: "automatic", city: "", priceEur, imageUrl: null, url: "https://example.com", ...extra,
});
const pool = [15000, 15500, 16000, 16500, 17000].map((p, i) => car(`c${i}`, p));

test("variantKey ndan variantet e së njëjtës seri", () => {
  assert.equal(variantKey("2019 BMW 318 3 Touring", "bmw"), "318");
  assert.equal(variantKey("2012 Mercedes-Benz C 220 CDI", "mercedes-benz"), "c 220");
  assert.equal(variantKey("2023 Audi A4 35 TDI", "audi"), "a4 35");
  assert.equal(variantKey("2015 Volkswagen Golf Golf 2.0 TDI", "volkswagen"), "golf 2.0");
});

test("motori ndahet kur modeli nuk e tregon", () => {
  assert.equal(variantKey("2019 Volkswagen Golf VII 1,0 TSI", "volkswagen"), "golf 1.0");
  assert.equal(variantKey("2019 Volkswagen Golf GTI Performance 2.0", "volkswagen"), "golf gti");
  assert.equal(variantKey("2019 Volkswagen Golf Comfortline", "volkswagen"), "golf ?");
});

test("mediana dhe zbritja", () => {
  const v = valuate(car("x", 13600), pool, "bmw")!;
  assert.equal(v.marketPriceEur, 16000);
  assert.equal(v.profitEur, 2400);
  assert.equal(isUnderpriced(v), true);
  assert.equal(isUnderpriced(valuate(car("y", 14500), pool, "bmw")!), false);
  assert.equal(isUnderpriced(valuate(car("z", 3000), pool, "bmw")!), false);
});

test("pa mjaftueshëm vetura të ngjashme nuk ka vlerësim", () => {
  assert.equal(valuate(car("x", 9000), pool.slice(1), "bmw"), null);
  assert.equal(valuate(car("x", 9000, { title: "2019 BMW 340 340i" }), pool, "bmw"), null);
  assert.equal(valuate(car("x", 9000, { fuel: "petrol" }), pool, "bmw"), null);
});

test("dogana", () => {
  const now = new Date("2026-12-27");
  // (10000 + 1000 doganë + 700 akcizë) * 18% TVSH
  assert.deepEqual(estimateImport(10000, 2020, "de", "KS", now), { taxesEur: 3806, totalEur: 13806 });
  assert.deepEqual(estimateImport(10000, 2020, "ch", "CH", now), { taxesEur: 0, totalEur: 10000 });
});

test("kursimi pas doganës krahason dy importe të njëjta", () => {
  assert.equal(landedSaving(10000, 12000, 2020, "de", "AL").savingEur, 2400);
  assert.equal(landedSaving(10000, 12000, 2020, "de", "KS").savingEur, 2596);
});
