import { GrammyError, InlineKeyboard } from "grammy";
import { Prisma, type Filter, type SeenCar, type User } from "@/generated/prisma/client";
import { analyzeCar } from "./ai";
import { getBot } from "./bot";
import { MARKET_NAMES, countryOf, findBrand } from "./catalog";
import { escapeHtml, num } from "./format";
import { isUnderpriced, landedSaving, valuate, type Listing, type Valuation } from "./pricing";
import { db } from "./prisma";
import { eurPerChf, searchCars } from "./usedcarapi";

const MAX_AI_PER_RUN = 8;
/** Skanohen kur nuk ka ende filtra, që faqja kryesore të ketë oferta reale. */
const WATCHLIST = [["volkswagen", "golf"], ["audi", "a4"], ["bmw", "3er"], ["mercedes-benz", "c-klasse"], ["skoda", "octavia"]];

type ActiveFilter = Filter & { user: User };
interface Job { market: string; brand: string; model: string }
interface Candidate { car: Listing; valuation: Valuation; job: Job; filters: ActiveFilter[] }

const REQUIRED_ENV = ["DATABASE_URL", "USEDCARAPI_KEY", "GEMINI_API_KEY", "TELEGRAM_BOT_TOKEN"] as const;
export const missingConfig = () => REQUIRED_ENV.filter((k) => !process.env[k]);

/** ch, xk dhe al nuk janë ende live; përfshihen vetë sapo API-ja të kthejë live: true. */
const DEFAULT_MARKETS = "de,at,it,fr,nl,es,be,lu,ch,xk,al";

/** Tregjet që API-ja i shënon si jo-live nuk pyeten sërish për 6 orë. */
const offlineUntil = new Map<string, number>();

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildJobs(filters: ActiveFilter[]): Job[] {
  const targets = new Map<string, [string, string]>();
  const add = (brand: string, model: string) => targets.set(`${brand}/${model}`, [brand, model]);
  for (const f of filters) {
    if (f.model) add(f.brand, f.model);
    else findBrand(f.brand)?.models.forEach(([slug]) => add(f.brand, slug));
  }
  if (targets.size === 0) WATCHLIST.forEach(([b, m]) => add(b, m));

  const markets = (process.env.USEDCARAPI_MARKETS || DEFAULT_MARKETS).split(",").map((m) => m.trim().toLowerCase()).filter(Boolean);
  const live = markets.filter((m) => (offlineUntil.get(m) ?? 0) < Date.now());
  // Radha e rastësishme i jep çdo filtri mundësi të barabartë brenda kuotës së API-së.
  return shuffle([...targets.values()].flatMap(([brand, model]) => live.map((market) => ({ market, brand, model }))));
}

async function scanJob(job: Job, budget: { left: number }): Promise<Array<{ car: Listing; valuation: Valuation }>> {
  budget.left--;
  const first = await searchCars(job);
  if (!first.live) {
    budget.left++; // prova e një tregu jo-live nuk e pakëson skanimin
    offlineUntil.set(job.market, Date.now() + 6 * 3_600_000);
    return [];
  }
  const pool = new Map(first.listings.map((l) => [l.externalId, l]));
  // API-ja nuk ka renditje sipas datës: një faqe shtesë e rastësishme zgjeron mbulimin dhe krahasimet.
  if (first.pages > 1 && budget.left > 0) {
    budget.left--;
    const page = 2 + Math.floor(Math.random() * (Math.min(first.pages, 10) - 1));
    for (const l of (await searchCars({ ...job, page })).listings) pool.set(l.externalId, l);
  }
  const all = [...pool.values()];
  return all.flatMap((car) => {
    const valuation = valuate(car, all, job.brand);
    return valuation && isUnderpriced(valuation) ? [{ car, valuation }] : [];
  });
}

const matches = (f: Filter, car: Listing, job: Job) =>
  f.brand === job.brand && (!f.model || f.model === job.model) && car.year >= f.minYear && car.priceEur <= f.maxPrice;

function alertText(car: SeenCar, filter: Filter): string {
  const imported = landedSaving(car.priceEur, car.priceEur + car.profitEur, car.year, car.market, filter.country);
  const discount = Math.round((1 - car.priceChf / car.marketPriceChf) * 100);
  const country = countryOf(filter.country)!;
  return [
    `🎯 <b>${escapeHtml(car.title.slice(0, 200))}</b>`,
    `📍 ${MARKET_NAMES[car.market] ?? car.market} • ${num(car.km)} km`,
    "",
    `💶 <b>${num(car.priceEur)} €</b> (${num(car.priceChf)} CHF)`,
    `📉 ${discount}% nën treg: −${num(car.marketPriceChf - car.priceChf)} CHF / ${num(car.profitEur)} €`,
    imported.taxesEur
      ? `${country.flag} Dogana e vlerësuar: ~${num(imported.taxesEur)} € • totali ~${num(imported.totalEur)} €`
      : `${country.flag} Pa taksa importi`,
    `💰 Kursim pas doganës: <b>+${num(imported.savingEur)} €</b>`,
    `🤖 Vlerësimi AI: <b>${car.dealScore}/100</b>${car.freshMfk ? " • ✅ kontroll teknik i ri" : ""}`,
    "",
    escapeHtml(car.summary.slice(0, 400)),
  ].join("\n");
}

async function sendAlert(user: User, filter: Filter, car: SeenCar): Promise<boolean> {
  const { api } = getBot();
  const options = {
    parse_mode: "HTML" as const,
    reply_markup: new InlineKeyboard().url("Hap shpalljen", car.url).row().text("Filtrat e mi", "filters"),
  };
  const text = alertText(car, filter);
  try {
    if (car.imageUrl) {
      try {
        await api.sendPhoto(user.telegramId, car.imageUrl, { caption: text, ...options });
        return true;
      } catch (error) {
        // 400 = Telegram nuk e shkarkoi dot foton; dërgohet vetëm teksti.
        if (!(error instanceof GrammyError) || error.error_code !== 400) throw error;
      }
    }
    await api.sendMessage(user.telegramId, text, options);
    return true;
  } catch (error) {
    if (error instanceof GrammyError && error.error_code === 403) {
      // Përdoruesi e bllokoi botin; /start e riaktivizon.
      await db().user.update({ where: { id: user.id }, data: { isActive: false } });
    } else {
      console.error("[sniper] Alarmi nuk u dërgua:", error instanceof Error ? error.message : error);
    }
    return false;
  }
}

/** Koha minimale mes dy skanimeve, që një cron i shpeshtë të mos e harxhojë kuotën ditore. */
export const SCAN_MIN_HOURS = 5;

/** Rezervon skanimin me një komandë të vetme në bazë: nga thirrjet paralele kalon vetëm njëra. */
export async function claimScan(): Promise<boolean> {
  const rows = await db().$queryRaw<unknown[]>`
    INSERT INTO "ScanLock" ("id", "startedAt") VALUES (1, now())
    ON CONFLICT ("id") DO UPDATE SET "startedAt" = now()
    WHERE "ScanLock"."startedAt" <= now() - make_interval(hours => ${SCAN_MIN_HOURS}::int)
    RETURNING "id"`;
  return rows.length > 0;
}

export async function runSniper() {
  const filters = await db().filter.findMany({
    where: { user: { isActive: true, trialEndsAt: { gt: new Date() } } },
    include: { user: true },
  });
  const rate = await eurPerChf();
  const budget = { left: Math.max(1, Number(process.env.SCAN_MAX_REQUESTS) || 4) };
  const errors: string[] = [];
  const found = new Map<string, Candidate>();
  let scanned = 0;

  for (const job of buildJobs(filters)) {
    if (budget.left <= 0) break;
    if ((offlineUntil.get(job.market) ?? 0) > Date.now()) continue;
    try {
      for (const hit of await scanJob(job, budget)) {
        found.set(hit.car.externalId, { ...hit, job, filters: filters.filter((f) => matches(f, hit.car, job)) });
      }
      scanned++;
    } catch (error) {
      errors.push(`${job.market}/${job.brand}/${job.model}: ${error instanceof Error ? error.message : error}`);
    }
  }

  const seen = await db().seenCar.findMany({ where: { externalId: { in: [...found.keys()] } }, select: { externalId: true } });
  seen.forEach((s) => found.delete(s.externalId));

  // Së pari ato që dikush po i kërkon, pastaj sipas zbritjes.
  const candidates = [...found.values()]
    .sort((a, b) => Number(b.filters.length > 0) - Number(a.filters.length > 0) || b.valuation.discount - a.valuation.discount)
    .slice(0, MAX_AI_PER_RUN);

  let deals = 0;
  let alerts = 0;
  const processed = await Promise.allSettled(
    candidates.map(async ({ car, valuation, filters: interested }) => {
      const analysis = await analyzeCar(car, valuation);
      let saved: SeenCar;
      try {
        saved = await db().seenCar.create({
          data: {
            externalId: car.externalId,
            source: car.source,
            market: car.market,
            title: car.title,
            year: car.year,
            km: Math.round(car.km),
            imageUrl: car.imageUrl,
            url: car.url,
            priceEur: Math.round(car.priceEur),
            priceChf: Math.round(car.priceEur / rate),
            marketPriceChf: Math.round(valuation.marketPriceEur / rate),
            profitEur: valuation.profitEur,
            isDeal: !analysis.isDamaged,
            dealScore: analysis.dealScore,
            freshMfk: analysis.freshMfk,
            summary: analysis.summaryAlbanian,
          },
        });
      } catch (error) {
        // Një skanim paralel e ka ruajtur dhe njoftuar tashmë.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return;
        throw error;
      }
      if (!saved.isDeal) return;
      deals++;
      // Një mesazh për përdorues, edhe kur përputhen disa filtra.
      const perUser = new Map(interested.map((f) => [f.userId, f]));
      for (const f of perUser.values()) if (await sendAlert(f.user, f, saved)) alerts++;
    }),
  );
  for (const p of processed) if (p.status === "rejected") errors.push(p.reason instanceof Error ? p.reason.message : String(p.reason));

  return { filters: filters.length, scanned, underpriced: found.size, analyzed: candidates.length, deals, alerts, errors };
}

