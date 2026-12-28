import { isUnderpriced, valuate } from "./pricing";
import { db } from "./prisma";
import type { HeroCar } from "./stats";
import { eurPerChf, searchCars } from "./usedcarapi";

const TARGETS = [
  { market: "de", brand: "volkswagen", model: "golf" },
  { market: "at", brand: "bmw", model: "3er" },
  { market: "de", brand: "audi", model: "a4" },
  { market: "it", brand: "mercedes-benz", model: "c-klasse" },
  { market: "de", brand: "skoda", model: "octavia" },
];

/** Kapjet e fundit nga baza jonë; pa kërkesa te usedcarapi. */
const latestDeals = (): Promise<HeroCar[]> =>
  db().seenCar.findMany({
    where: { isDeal: true, imageUrl: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true, title: true, market: true, year: true, km: true, imageUrl: true, url: true,
      priceEur: true, priceChf: true, marketPriceChf: true, profitEur: true,
    },
  });

/**
 * Shpallje reale nën treg për kartën në Hero, derisa sistemi të ketë kapjet e veta.
 * AI nuk i ka kontrolluar, prandaj faqja i shënon "Shembull".
 * Nuk hedh kurrë gabim: pa të, faqja kthente 500 kur kërkimi dështonte (p.sh. për robotin e LinkedIn).
 */
export async function getShowcase(): Promise<HeroCar[]> {
  try {
    const deals = await latestDeals();
    if (deals.length) return deals;
  } catch (error) {
    console.warn("[showcase] Baza:", error instanceof Error ? error.message : error);
  }
  try {
    const rate = await eurPerChf();
    const results = await Promise.allSettled(
      TARGETS.map(async (t): Promise<HeroCar | null> => {
        const pages = await Promise.all([1, 2].map((page) => searchCars({ ...t, page, keyless: true })));
        const pool = [...new Map(pages.flatMap((p) => p.listings).map((l) => [l.externalId, l])).values()];
        const best = pool
          .flatMap((car) => {
            const v = valuate(car, pool, t.brand);
            const damaged = /unfall(?!frei)|defekt|bastler|motorschaden|incident/i.test(car.title);
            return v && car.imageUrl && !damaged && isUnderpriced(v) ? [{ car, v }] : [];
          })
          .sort((a, b) => b.v.comparables - a.v.comparables)[0];
        if (!best) return null;
        const { car, v } = best;
        return {
          id: car.externalId, title: car.title, market: car.market, year: car.year, km: Math.round(car.km),
          imageUrl: car.imageUrl, url: car.url,
          priceEur: Math.round(car.priceEur),
          priceChf: Math.round(car.priceEur / rate),
          marketPriceChf: Math.round(v.marketPriceEur / rate),
          profitEur: v.profitEur,
        };
      }),
    );
    const cars = results.flatMap((r) => (r.status === "fulfilled" && r.value ? [r.value] : []));
    if (!cars.length) throw new Error("Asnjë shpallje për kartën në Hero");
    return cars;
  } catch (error) {
    console.warn("[showcase]", error instanceof Error ? error.message : error);
    return [];
  }
}
