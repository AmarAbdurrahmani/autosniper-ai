"use client";

import { ArrowUpRight, ShieldCheck, TrendingDown } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { MARKET_NAMES, MARKET_NAMES_DEFINITE, findBrand, isLiveMarket } from "@/lib/catalog";
import { num } from "@/lib/format";
import { landedSaving } from "@/lib/pricing";
import type { Deal, HeroCar } from "@/lib/stats";
import type { Lang } from "@/lib/translations";
import { useT } from "./language";
import { TelegramPlane } from "./telegram-icon";

type State = { status: "loading" | "ready" | "error"; deals: Deal[] };
const DealsContext = createContext<State>({ status: "loading", deals: [] });

export function DealsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: "loading", deals: [] });
  useEffect(() => {
    let active = true;
    const load = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/stats");
        if (!res.ok) throw new Error();
        const { deals } = (await res.json()) as { deals: Deal[] };
        if (active) setState({ status: "ready", deals });
      } catch {
        // Mbaj ofertat e fundit në ekran nëse një rifreskim dështon.
        if (active) setState((s) => (s.deals.length ? s : { status: "error", deals: [] }));
      }
    };
    load();
    const timer = setInterval(load, 30_000);
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);
  return <DealsContext value={state}>{children}</DealsContext>;
}

const ago = (iso: string, lang: Lang) => {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (lang !== "sq") {
    const format = new Intl.RelativeTimeFormat(lang, { style: "short", numeric: "auto" });
    if (minutes < 60) return minutes < 1 ? format.format(0, "second") : format.format(-minutes, "minute");
    return minutes < 1440 ? format.format(-Math.round(minutes / 60), "hour") : format.format(-Math.round(minutes / 1440), "day");
  }
  if (minutes < 1) return "tani";
  if (minutes < 60) return `para ${minutes} min`;
  if (minutes < 1440) return `para ${Math.round(minutes / 60)} orësh`;
  return `para ${Math.round(minutes / 1440)} ditësh`;
};

type Priced = Pick<Deal, "market" | "priceEur" | "priceChf">;
/** Çmimi në monedhën e shpalljes i pari, pastaj konvertimi. */
const prices = (d: Priced) => {
  const chf = `${num(d.priceChf)} CHF`;
  const eur = `${num(d.priceEur)} €`;
  return d.market === "ch" ? [chf, eur] : [eur, chf];
};
const saving = (d: Pick<Deal, "market" | "priceEur" | "profitEur" | "year">, to: "KS" | "AL") =>
  landedSaving(d.priceEur, d.priceEur + d.profitEur, d.year, d.market, to);

const SLIDE_MS = 4000;

/** Kapjet e fundit të sistemit; derisa të ketë të tilla, shpallje reale me etiketën "Shembull". */
export function HeroAlert({ showcase }: { showcase: HeroCar[] }) {
  const { deals } = useContext(DealsContext);
  const { lang, t, country } = useT();
  const real = deals.length > 0;
  const [broken, setBroken] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const source: HeroCar[] = real ? deals : showcase;
  // Shpalljet me foto të skaduar kapërcehen, që karta të mos mbetet bosh.
  const usable = source.filter((c) => c.imageUrl && !broken.includes(c.id));
  const cars = usable.length ? usable : source;
  const count = cars.length;

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = setInterval(() => !document.hidden && setIndex((i) => i + 1), SLIDE_MS);
    return () => clearInterval(timer);
  }, [paused, count, index]);

  if (!count) return null;
  const current = index % count;
  const car = cars[current];
  const [main, converted] = prices(car);
  const deal = real ? deals.find((d) => d.id === car.id) : undefined;

  return (
    <article
      aria-label={t("card.label")}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="w-full rounded-3xl border border-white/15 bg-slate-950/65 p-4 shadow-2xl shadow-black/40 sm:p-5"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-telegram"><TelegramPlane className="size-6 text-white" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">AutoSniper AI</p>
          <p className="text-sm text-sky-200">{t("card.from")}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${deal ? "bg-telegram" : "bg-white/15"}`}>
          {deal ? ago(deal.createdAt, lang) : t("card.example")}
        </span>
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl rounded-tl-md bg-[#10263f]">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={car.id}
            initial={{ opacity: 0, x: 70 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -70 }}
            transition={{ duration: 0.32, ease: "easeInOut" }}
          >
            <div className="relative h-64 md:h-72 bg-linear-to-br from-telegram/50 to-[#0a1a30]">
              {car.imageUrl && (
                <Image
                  src={car.imageUrl.replace("/480x360.", "/1280x960.")}
                  alt={car.title}
                  fill
                  unoptimized
                  priority={current === 0}
                  onError={() => setBroken((b) => [...b, car.id])}
                  className="object-cover"
                />
              )}
            </div>
            <div className="p-4 sm:p-5">
              <h2 className="line-clamp-1 text-xl font-semibold md:text-2xl">{car.title}</h2>
              <p className="mt-1 text-base text-sky-100">{country(car.market)} • {car.year} • {num(car.km)} km</p>
              <p className="mt-3 text-4xl font-bold tabular-nums md:text-5xl">{main} <span className="text-lg font-normal whitespace-nowrap text-sky-100">{converted}</span></p>
              <p className="mt-2 text-lg font-medium text-sky-300 tabular-nums">−{t("card.below", { n: num(car.marketPriceChf - car.priceChf) })}</p>
              <dl className="mt-3 space-y-1.5 border-t border-white/15 pt-3 text-base">
                <dt className="font-medium">{t("card.saving")}</dt>
                {(["KS", "AL"] as const).map((code) => (
                  <dd key={code} className="flex justify-between gap-3 text-sky-100">{country(code)}<span className="text-lg font-semibold text-white tabular-nums">+{num(saving(car, code).savingEur)} €</span></dd>
                ))}
              </dl>
            </div>
          </m.div>
        </AnimatePresence>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <a href={car.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-medium hover:underline">
          {t("card.open")} <ArrowUpRight className="size-4" aria-hidden />
        </a>
        <div className="flex">
          {cars.map((c, i) => (
            <button key={c.id} type="button" aria-label={t("card.car", { i: i + 1, n: count })} aria-current={i === current} onClick={() => setIndex(i)} className="grid h-11 w-6 place-items-center">
              <span className={`h-1.5 rounded-full transition-all ${i === current ? "w-4 bg-white" : "w-1.5 bg-white/40"}`} />
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}

/** Diferenca më e madhe nga e njëjta listë që tregon karta. */
export function SavingChip({ showcase, className }: { showcase: HeroCar[]; className: string }) {
  const { deals } = useContext(DealsContext);
  const { t } = useT();
  const cars: HeroCar[] = deals.length ? deals : showcase;
  if (!cars.length) return null;
  const gap = Math.max(...cars.map((c) => c.marketPriceChf - c.priceChf));
  return <p className={className}>🎯 {t("card.gap", { n: num(gap) })}{deals.length ? "" : ` (${t("card.example").toLowerCase()})`}</p>;
}

const Loading = () => <div className="glass-panel mt-8 h-40 animate-pulse rounded-3xl" aria-label={useT().t("feed.loading")} />;

export const LiveFeed = () => <Suspense fallback={<Loading />}><FilteredFeed /></Suspense>;

/** Linqet e footer-it (?market=de, ?brand=audi) filtrojnë ofertat; pa filtër përdoren ato që janë ngarkuar tashmë. */
function FilteredFeed() {
  const params = useSearchParams();
  const { lang, t, country } = useT();
  const all = useContext(DealsContext);
  const asked = params.get("market") ?? "";
  const market = asked in MARKET_NAMES ? asked : "";
  const brand = findBrand(params.get("brand") ?? "");
  const query = new URLSearchParams({ ...(market && { market }), ...(brand && { brand: brand.slug }) }).toString();
  const [filtered, setFiltered] = useState<State & { query: string }>({ query: "", status: "loading", deals: [] });

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    fetch(`/api/stats?${query}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error())))
      .then(({ deals }: { deals: Deal[] }) => setFiltered({ query, status: "ready", deals }))
      .catch(() => !controller.signal.aborted && setFiltered({ query, status: "error", deals: [] }));
    return () => controller.abort();
  }, [query]);

  if (!query) return <Feed {...all} />;
  const label = [brand?.name, market && country(market)].filter(Boolean).join(", ");
  const state: State = filtered.query === query ? filtered : { status: "loading", deals: [] };
  const empty = market && !isLiveMarket(market) ? t("feed.notLive", { x: lang === "sq" ? MARKET_NAMES_DEFINITE[market] : country(market) }) : t("feed.none", { x: label });
  return (
    <>
      <p className="mt-6 flex flex-wrap items-center gap-x-4">
        <span className="font-medium">{t("feed.filter", { x: label })}</span>
        <Link href="/#ofertat" className="inline-flex min-h-11 items-center text-sky-300 underline underline-offset-4">{t("feed.all")}</Link>
      </p>
      <Feed {...state} empty={empty} />
    </>
  );
}

function Feed({ status, deals, empty }: State & { empty?: string }) {
  const { lang, t, country } = useT();
  if (status === "loading") return <Loading />;
  if (status === "error") return <p role="alert" className="glass-panel mt-8 p-8 text-slate-100">{t("feed.error")}</p>;
  if (!deals.length && empty) return <p className="glass-panel mt-4 p-8 text-lg font-medium">{empty}</p>;
  if (!deals.length) {
    return (
      <div className="glass-panel mt-8 p-8">
        <p className="text-lg font-medium">{t("feed.empty")}</p>
        <p className="mt-2 max-w-prose text-slate-200">{t("feed.emptyText")}</p>
      </div>
    );
  }
  return (
    <ul className="glass-panel mt-8 divide-y divide-white/10 rounded-3xl">
      {deals.map((d) => (
        <li key={d.id}>
          <a href={d.url} target="_blank" rel="noopener noreferrer" className="grid gap-4 p-4 transition hover:bg-white/5 sm:grid-cols-[9rem_1fr_auto] sm:items-center sm:p-5">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-white/5 sm:aspect-[4/3]">
              {d.imageUrl && <Image src={d.imageUrl} alt="" fill unoptimized className="object-cover" />}
            </div>
            <div className="min-w-0">
              <h3 className="line-clamp-1 font-semibold">{d.title}</h3>
              <p className="mt-1 text-sm text-slate-200">
                {country(d.market)} • {d.year} • {num(d.km)} km • {ago(d.createdAt, lang)}
              </p>
              {/* Përmbledhja e AI-së ruhet vetëm në shqip. */}
              {lang === "sq" && <p className="mt-2 line-clamp-2 text-sm text-slate-200">{d.summary}</p>}
              <p className="mt-2 flex flex-wrap gap-x-4 text-xs text-slate-200">
                <span>AI {d.dealScore}/100</span>
                {d.freshMfk && <span className="inline-flex items-center gap-1 text-sky-300"><ShieldCheck className="size-3.5" aria-hidden />{t("feed.inspection")}</span>}
                <span>{t("feed.customs", { n: num(saving(d, "KS").taxesEur) })}</span>
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xl font-semibold tabular-nums">{prices(d)[0]}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-sky-300 tabular-nums">
                <TrendingDown className="size-4" aria-hidden />
                {t("feed.discount", { n: Math.round((1 - d.priceChf / d.marketPriceChf) * 100) })}
              </p>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
