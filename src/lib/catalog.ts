/** Markat dhe modelet e ofruara. Slug-et janë ata të usedcarapi.com (/v1/{cc}/models). */
export const CATALOG = [
  { slug: "volkswagen", name: "Volkswagen", models: [["golf", "Golf"], ["passat", "Passat"], ["tiguan", "Tiguan"], ["polo", "Polo"], ["touran", "Touran"], ["arteon", "Arteon"]] },
  { slug: "audi", name: "Audi", models: [["a3", "A3"], ["a4", "A4"], ["a5", "A5"], ["a6", "A6"], ["q3", "Q3"], ["q5", "Q5"], ["q7", "Q7"]] },
  { slug: "bmw", name: "BMW", models: [["1er", "Seria 1"], ["3er", "Seria 3"], ["5er", "Seria 5"], ["x1", "X1"], ["x3", "X3"], ["x5", "X5"]] },
  { slug: "mercedes-benz", name: "Mercedes-Benz", models: [["a-klasse", "A-Class"], ["c-klasse", "C-Class"], ["e-klasse", "E-Class"], ["glc", "GLC"], ["cla", "CLA"]] },
  { slug: "skoda", name: "Škoda", models: [["octavia", "Octavia"], ["superb", "Superb"], ["fabia", "Fabia"], ["kodiaq", "Kodiaq"], ["karoq", "Karoq"]] },
  { slug: "porsche", name: "Porsche", models: [["911", "911"], ["macan", "Macan"], ["cayenne", "Cayenne"], ["panamera", "Panamera"], ["taycan", "Taycan"]] },
  { slug: "toyota", name: "Toyota", models: [["corolla", "Corolla"], ["rav4", "RAV4"], ["yaris", "Yaris"], ["c-hr", "C-HR"]] },
  { slug: "ford", name: "Ford", models: [["focus", "Focus"], ["kuga", "Kuga"], ["fiesta", "Fiesta"], ["mondeo", "Mondeo"]] },
  { slug: "opel", name: "Opel", models: [["astra", "Astra"], ["insignia", "Insignia"], ["corsa", "Corsa"], ["mokka", "Mokka"]] },
  { slug: "seat", name: "Seat", models: [["leon", "Leon"], ["ibiza", "Ibiza"], ["ateca", "Ateca"], ["arona", "Arona"]] },
  { slug: "volvo", name: "Volvo", models: [["xc60", "XC60"], ["xc90", "XC90"], ["v60", "V60"], ["xc40", "XC40"]] },
] as const satisfies ReadonlyArray<{
  slug: string;
  name: string;
  models: ReadonlyArray<readonly [slug: string, name: string]>;
}>;

export const YEARS = [2012, 2014, 2016, 2018, 2020, 2022] as const;
/** Çmimi maksimal i shpalljes, në EUR. */
export const PRICES = [5000, 8000, 12000, 18000, 25000, 40000, 60000] as const;
export const COUNTRIES = [
  { code: "KS", name: "Kosovë", flag: "🇽🇰" },
  { code: "AL", name: "Shqipëri", flag: "🇦🇱" },
  { code: "CH", name: "Zvicër", flag: "🇨🇭" },
] as const;
export type CountryCode = (typeof COUNTRIES)[number]["code"];

/** Emrat e tregjeve ku gjenden shpalljet. */
export const MARKET_NAMES: Record<string, string> = {
  ch: "Zvicër", de: "Gjermani", at: "Austri", it: "Itali", fr: "Francë",
  nl: "Holandë", be: "Belgjikë", es: "Spanjë", lu: "Luksemburg", xk: "Kosovë", al: "Shqipëri",
};

/** Trajta e shquar për fjali si "Vetura nga Gjermania". */
export const MARKET_NAMES_DEFINITE: Record<string, string> = {
  ch: "Zvicra", de: "Gjermania", at: "Austria", it: "Italia", fr: "Franca",
  nl: "Holanda", be: "Belgjika", es: "Spanja", lu: "Luksemburgu", xk: "Kosova", al: "Shqipëria",
};

/** Tregjet me të dhëna live te usedcarapi.com. */
const LIVE_MARKETS = ["de", "at", "it", "fr", "nl", "es", "be", "lu"];
export const isLiveMarket = (market: string) => LIVE_MARKETS.includes(market);

/** Çmimi për 30 ditë në EUR. Plani vjetor paguhet 6 muaj dhe vlen 365 ditë. */
export const PLAN_PRICES = { starter: 39, pro: 79 } as const;
export const YEARLY_PAID_MONTHS = 6;

export const FILTER_LIMITS = { TRIAL: 3, STARTER: 5, PRO: 25 } as const;

export const findBrand = (slug: string) => CATALOG.find((b) => b.slug === slug);

/**
 * A i përket titulli i API-së ("2022 BMW 520 d Touring") markës dhe modelit të filtrit?
 * BMW dhe Mercedes e shkruajnë motorin në vend të serisë: 520 = 5er, "C 220" = c-klasse.
 */
export function titleMatches(title: string, brand: string, model: string): boolean {
  const text = title.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/^\d{4}\s+/, "");
  const prefix = [brand, brand.replace("-", " ")].find((b) => text.startsWith(`${b} `));
  if (!prefix) return false;
  if (!model) return true;
  const [first = "", second = ""] = text.slice(prefix.length).trim().split(/\s+/);
  const series = /^(\d)er$/.exec(model)?.[1];
  if (series) return new RegExp(`^m?${series}\\d\\d`).test(first);
  const letter = /^([a-z])-klasse$/.exec(model)?.[1];
  if (letter) return new RegExp(`^${letter}(-klasse|-class|\\d{2,3})?$`).test(first);
  const plain = (s: string) => s.replaceAll("-", "");
  return [first, first + second].some((s) => plain(s) === plain(model));
}

export function modelName(brand: string, model: string): string {
  if (!model) return "të gjitha modelet";
  return findBrand(brand)?.models.find(([s]) => s === model)?.[1] ?? model;
}

export const countryOf = (code: string) => COUNTRIES.find((c) => c.code === code);
