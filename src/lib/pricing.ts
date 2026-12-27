import type { CountryCode } from "./catalog";

export interface Listing {
  externalId: string;
  source: string;
  market: string;
  title: string;
  year: number;
  km: number;
  fuel: string;
  gearbox: string;
  city: string;
  priceEur: number;
  imageUrl: string | null;
  url: string;
}

export interface Valuation {
  marketPriceEur: number;
  comparables: number;
  /** 0.15 = 15% nën treg */
  discount: number;
  profitEur: number;
}

export const MIN_DISCOUNT = 0.12;
/** Zbritjet mbi këtë kufi janë pothuajse gjithmonë çmime leasing-u, gabime ose mashtrime. */
export const MAX_DISCOUNT = 0.5;
const MIN_COMPARABLES = 5;

/**
 * "2019 BMW 318 3 Touring" -> "318", "2012 Mercedes-Benz C 220 CDI" -> "c 220".
 * Një 318 nuk duhet krahasuar me një 340, edhe pse janë e njëjta seri. Kur modeli nuk e
 * tregon motorin (Golf, A4), shtohet versioni nga titulli: "golf 2.0", "a4 35", "golf gti".
 */
export function variantKey(title: string, brand: string): string {
  const words = title.toLowerCase().replace(/^\d{4}\s+/, "").split(/\s+/);
  const brandWords = brand.split("-");
  const joined = words[0] === brand;
  const rest = words.slice(joined ? 1 : brandWords.length);
  const [first = "", second = ""] = rest;
  if (/^\d{3}/.test(first)) return first;
  if (!/\d/.test(first) && /^\d{2,3}[a-z]?$/.test(second)) return `${first} ${second}`;
  const text = rest.join(" ").replace(/(\d),(\d)/g, "$1.$2");
  const engine =
    text.match(/\b(gti|gtd|gte|cupra|amg|rs\d?)\b/)?.[1] ??
    text.match(/\b(\d{2})\s?(?:tdi|tfsi)\b/)?.[1] ??
    text.match(/\b([0-6]\.\d)(?!\d)/)?.[1] ??
    "?";
  return `${first} ${engine}`;
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/**
 * Çmimi i tregut = mediana e veturave të ngjashme në të njëjtin treg: i njëjti variant,
 * karburant e ndërrues, ±1 vit, ±30'000 km. Mediana nuk ndikohet nga çmimet ekstreme.
 */
export function valuate(car: Listing, pool: Listing[], brand: string): Valuation | null {
  const key = variantKey(car.title, brand);
  const similar = pool.filter(
    (c) =>
      c.externalId !== car.externalId &&
      c.market === car.market &&
      c.fuel === car.fuel &&
      c.gearbox === car.gearbox &&
      Math.abs(c.year - car.year) <= 1 &&
      Math.abs(c.km - car.km) <= 30_000 &&
      variantKey(c.title, brand) === key,
  );
  if (similar.length < MIN_COMPARABLES) return null;
  const marketPriceEur = Math.round(median(similar.map((c) => c.priceEur)));
  return {
    marketPriceEur,
    comparables: similar.length,
    discount: 1 - car.priceEur / marketPriceEur,
    profitEur: marketPriceEur - Math.round(car.priceEur),
  };
}

export function isUnderpriced(v: Valuation): boolean {
  return v.discount >= MIN_DISCOUNT && v.discount <= MAX_DISCOUNT;
}

/**
 * VLERËSIM ORIENTUES, jo tarifë zyrtare. usedcarapi nuk kthen kubikazhin, prandaj akciza
 * e Kosovës (që varet nga kubikazhi dhe mosha) është përafruar vetëm sipas moshës.
 * Shqipëria zhdoganon me çmime reference, jo domosdo me çmimin e faturës.
 * Dogana llogaritet 10% për Kosovë; me certifikatë origjine EUR.1 mund të jetë 0%.
 */
const IMPORT_RATES: Record<CountryCode, { duty: number; vat: number; excise: (age: number) => number }> = {
  KS: { duty: 0.1, vat: 0.18, excise: (age) => (age <= 3 ? 400 : age <= 7 ? 700 : 1100) },
  AL: { duty: 0, vat: 0.2, excise: () => 0 },
  // Zvicra: taksa e automobilave 4% + TVSH 8.1%
  CH: { duty: 0.04, vat: 0.081, excise: () => 0 },
};

export function estimateImport(priceEur: number, year: number, market: string, to: CountryCode, now = new Date()) {
  const home = to === "KS" ? "xk" : to.toLowerCase();
  if (market === home) return { taxesEur: 0, totalEur: Math.round(priceEur) };
  const r = IMPORT_RATES[to];
  const duty = priceEur * r.duty;
  const excise = r.excise(Math.max(0, now.getFullYear() - year));
  const vat = (priceEur + duty + excise) * r.vat;
  const taxesEur = Math.round(duty + excise + vat);
  return { taxesEur, totalEur: Math.round(priceEur) + taxesEur };
}

/**
 * Sa më lirë del vetura pas doganës, krahasuar me importin e së njëjtës veturë me çmim tregu.
 * Nuk është çmimi i rishitjes: për Kosovë dhe Shqipëri nuk ka ende të dhëna tregu nga API-ja.
 */
export function landedSaving(priceEur: number, marketPriceEur: number, year: number, market: string, to: CountryCode) {
  const own = estimateImport(priceEur, year, market, to);
  const typical = estimateImport(marketPriceEur, year, market, to);
  return { ...own, savingEur: typical.totalEur - own.totalEur };
}
