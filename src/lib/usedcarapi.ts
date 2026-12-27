import { z } from "zod";
import type { Listing } from "./pricing";

const BASE_URL = "https://www.usedcarapi.com/v1";

const rowSchema = z.object({
  id: z.string(),
  src: z.string(),
  t: z.string(),
  p: z.number(),
  cur: z.string(),
  eur: z.number(),
  y: z.number(),
  km: z.number(),
  f: z.string().nullish(),
  g: z.string().nullish(),
  city: z.string().nullish(),
  img: z.string().nullish(),
  u: z.url({ protocol: /^https?$/ }),
});

const responseSchema = z.object({
  live: z.boolean(),
  pages: z.number(),
  rows: z.array(z.unknown()),
});

export interface SearchPage {
  live: boolean;
  pages: number;
  listings: Listing[];
}

export async function searchCars(params: {
  market: string;
  brand: string;
  model?: string;
  page?: number;
  /** Kërkesat pa çelës lejohen nga API-ja me limit të ulët; përdoren vetëm për shembujt e faqes. */
  keyless?: boolean;
}): Promise<SearchPage> {
  const key = process.env.USEDCARAPI_KEY;
  if (!key && !params.keyless) throw new Error("USEDCARAPI_KEY mungon");

  const url = new URL(`${BASE_URL}/${params.market}/cars`);
  url.searchParams.set("make", params.brand);
  if (params.model) url.searchParams.set("model", params.model);
  url.searchParams.set("page", String(params.page ?? 1));
  url.searchParams.set("limit", "50");

  const res = await fetch(url, {
    headers: key ? { "x-api-key": key } : {},
    ...(params.keyless ? { next: { revalidate: 3600 } } : { cache: "no-store" as const }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`usedcarapi ${res.status}: ${body.slice(0, 200)}`);
  }

  const data = responseSchema.parse(await res.json());
  const listings = data.rows.flatMap((raw): Listing[] => {
    const row = rowSchema.safeParse(raw);
    // Rreshtat pa çmim ose pa vit nuk mund të vlerësohen.
    if (!row.success || row.data.eur <= 500 || row.data.y < 1990) return [];
    const r = row.data;
    return [{
      externalId: `${r.src}:${r.id}`,
      source: r.src,
      market: params.market,
      title: r.t,
      year: r.y,
      km: r.km,
      fuel: r.f ?? "",
      gearbox: r.g ?? "",
      city: r.city ?? "",
      priceEur: r.eur,
      imageUrl: r.img || null,
      url: r.u,
    }];
  });
  return { live: data.live, pages: data.pages, listings };
}

/** Kursi zyrtar i BQE-së: sa EUR vlen 1 CHF. Ruhet në cache për 12 orë. */
export async function eurPerChf(): Promise<number> {
  const res = await fetch("https://api.frankfurter.dev/v1/latest?base=CHF&symbols=EUR", {
    next: { revalidate: 43_200 },
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`Kursi CHF/EUR nuk u mor (${res.status})`);
  return z.object({ rates: z.object({ EUR: z.number().positive() }) }).parse(await res.json()).rates.EUR;
}
