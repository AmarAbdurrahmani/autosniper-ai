import assert from "node:assert/strict";
import { test } from "node:test";
import { titleMatches } from "./catalog";

test("titulli njihet sipas markës dhe modelit", () => {
  const yes: Array<[string, string, string]> = [
    ["2022 BMW 520 d Touring mhev 48V Luxury auto", "bmw", "5er"],
    ["2021 BMW M340 i xDrive", "bmw", "3er"],
    ["2012 Mercedes-Benz C 220 CDI", "mercedes-benz", "c-klasse"],
    ["2020 Mercedes-Benz GLC 220 d", "mercedes-benz", "glc"],
    ["2015 Audi A4 Avant 2.0TDI", "audi", "a4"],
    ["2024 Škoda Octavia Style", "skoda", "octavia"],
    ["2020 Toyota RAV 4 Hybrid", "toyota", "rav4"],
    ["2020 Toyota C-HR 1.8", "toyota", "c-hr"],
    ["2023 Volkswagen Passat Variant", "volkswagen", ""],
  ];
  for (const [title, brand, model] of yes) assert.equal(titleMatches(title, brand, model), true, title);
});

test("modelet e ngjashme nuk ngatërrohen", () => {
  const no: Array<[string, string, string]> = [
    ["2022 BMW 520 d", "bmw", "3er"],
    ["2022 BMW X5 xDrive30d", "bmw", "5er"],
    ["2020 Mercedes-Benz CLA 220", "mercedes-benz", "c-klasse"],
    ["2020 Mercedes-Benz C 220", "mercedes-benz", "e-klasse"],
    ["2015 Audi A4 Avant", "audi", "a3"],
    ["2015 Audi A4 Avant", "bmw", ""],
  ];
  for (const [title, brand, model] of no) assert.equal(titleMatches(title, brand, model), false, title);
});
