"use client";

import { ArrowUpRight, Crosshair, ShieldCheck, TrendingDown } from "lucide-react";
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

const large = (url: string) => url.replace("/480x360.", "/1280x960.");
const discount = (d: Pick<Deal, "priceChf" | "marketPriceChf">) => Math.round((1 - d.priceChf / d.marketPriceChf) * 100);

/** Etiketa mbi foto: sa përqind nën treg është vetura. */
function Discount({ car }: { car: Pick<Deal, "priceChf" | "marketPriceChf"> }) {
  const { t } = useT();
  return (
    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-sm font-semibold text-sky-900 tabular-nums backdrop-blur-md">
      <TrendingDown className="size-4" aria-hidden />{t("feed.discount", { n: discount(car) })}
    </span>
  );
}

const SLIDE_MS = 5000;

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
      className="glass relative w-full rounded-[2rem] p-4 sm:p-5"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-telegram"><TelegramPlane className="size-6 text-white" /></span>
        <div className="min-w-0 flex-1">
          <p className="leading-tight font-semibold">AutoSniper AI</p>
          <p className="text-sm text-slate-700">{t("card.from")}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${deal ? "bg-sky-700 text-white" : "bg-white text-slate-700"}`}>
          {deal ? ago(deal.createdAt, lang) : t("card.example")}
        </span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={car.id}
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative mt-4 h-56 overflow-hidden rounded-3xl bg-linear-to-br from-sky-100 to-slate-200 md:h-64">
            {car.imageUrl && (
              <Image
                src={large(car.imageUrl)}
                alt={car.title}
                fill
                unoptimized
                priority={current === 0}
                onError={() => setBroken((b) => [...b, car.id])}
                className="object-cover"
              />
            )}
            <Discount car={car} />
          </div>
          <div className="px-1 pt-4">
            <h2 className="line-clamp-1 text-xl font-semibold tracking-tight md:text-2xl">{car.title}</h2>
            <p className="mt-0.5 text-slate-700">{country(car.market)} • {car.year} • {num(car.km)} km</p>
            <p className="mt-2 text-4xl font-semibold tracking-[-0.025em] tabular-nums md:text-5xl">{main} <span className="text-lg font-normal tracking-normal whitespace-nowrap text-slate-700">{converted}</span></p>
            <p className="mt-1 font-medium text-sky-900 tabular-nums">−{t("card.below", { n: num(car.marketPriceChf - car.priceChf) })}</p>
            <p className="mt-4 text-sm font-medium">{t("card.saving")}</p>
            <dl className="mt-2 grid grid-cols-2 gap-2.5">
              {(["KS", "AL"] as const).map((code) => (
                <div key={code} className="rounded-2xl border border-white bg-white/70 px-4 py-2.5">
                  <dt className="text-sm text-slate-700">{country(code)}</dt>
                  <dd className="text-xl font-semibold tracking-tight tabular-nums">+{num(saving(car, code).savingEur)} €</dd>
                </div>
              ))}
            </dl>
          </div>
        </m.div>
      </AnimatePresence>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex gap-1.5">
          {cars.map((c, i) => (
            <button
              key={c.id}
              type="button"
              aria-label={t("card.car", { i: i + 1, n: count })}
              aria-current={i === current}
              onClick={() => setIndex(i)}
              className={`relative h-11 w-12 overflow-hidden rounded-xl bg-slate-200 transition duration-300 sm:w-14 ${i === current ? "ring-2 ring-blue-600 ring-offset-2" : "opacity-65 hover:opacity-100"}`}
            >
              {c.imageUrl && <Image src={c.imageUrl} alt="" fill unoptimized className="object-cover" />}
            </button>
          ))}
        </div>
        <a href={car.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-semibold hover:underline hover:underline-offset-4">
          {t("card.open")} <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </div>
      <p aria-hidden className="chip float-b right-3 -bottom-7 lg:-right-5"><Crosshair className="size-4 text-blue-700" />{t("card.gap", { n: num(car.marketPriceChf - car.priceChf) })}</p>
    </article>
  );
}

const Loading = () => <div className="mt-8 h-72 animate-pulse rounded-3xl bg-white/50" aria-label={useT().t("feed.loading")} />;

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
        <Link href="/#ofertat" className="inline-flex min-h-11 items-center text-sky-900 underline underline-offset-4">{t("feed.all")}</Link>
      </p>
      <Feed {...state} empty={empty} />
    </>
  );
}

function Feed({ status, deals, empty }: State & { empty?: string }) {
  const { lang, t, country } = useT();
  if (status === "loading") return <Loading />;
  if (status === "error") return <p role="alert" className="mt-6 text-slate-700">{t("feed.error")}</p>;
  if (!deals.length && empty) return <p className="mt-6 text-lg font-medium">{empty}</p>;
  if (!deals.length) {
    return (
      <div className="mt-6">
        <p className="text-lg font-medium">{t("feed.empty")}</p>
        <p className="mt-2 max-w-prose text-slate-700">{t("feed.emptyText")}</p>
      </div>
    );
  }
  return (
    <ul className="mt-8 grid gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-4">
      {deals.map((d, i) => {
        // Me 5 oferta e para zë vendin e katër kartave dhe rrjeti mbushet pa vrima.
        const lead = i === 0 && deals.length % 4 === 1 && deals.length > 1;
        return (
          <li key={d.id} className={lead ? "sm:col-span-2 xl:row-span-2" : ""}>
            <a href={d.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col rounded-3xl border border-white bg-white/60 p-2.5 transition duration-300 hover:bg-white/85">
              <div className={`relative overflow-hidden rounded-2xl bg-slate-200 ${lead ? "aspect-[4/3] xl:aspect-auto xl:grow" : "aspect-[16/10]"}`}>
                {d.imageUrl && <Image src={lead ? large(d.imageUrl) : d.imageUrl} alt="" fill unoptimized className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]" />}
                <Discount car={d} />
              </div>
              <div className={`px-2 pt-4 pb-2 ${lead ? "xl:px-4 xl:pt-5 xl:pb-4" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className={`line-clamp-1 font-semibold tracking-tight ${lead ? "text-lg xl:text-2xl" : "text-lg"}`}>{d.title}</h3>
                  <ArrowUpRight className="mt-1 size-4 shrink-0 text-slate-700 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                </div>
                <p className="mt-0.5 text-sm text-slate-700">{country(d.market)} • {d.year} • {num(d.km)} km • {ago(d.createdAt, lang)}</p>
                <p className={`mt-2 font-semibold tracking-[-0.02em] tabular-nums ${lead ? "text-3xl xl:text-5xl" : "text-2xl"}`}>{prices(d)[0]}</p>
                {/* Përmbledhja e AI-së ruhet vetëm në shqip. */}
                {lang === "sq" && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-700">{d.summary}</p>}
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
                  <span>AI {d.dealScore}/100</span>
                  {d.freshMfk && <span className="inline-flex items-center gap-1 text-sky-900"><ShieldCheck className="size-3.5" aria-hidden />{t("feed.inspection")}</span>}
                  <span>{t("feed.customs", { n: num(saving(d, "KS").taxesEur) })}</span>
                </p>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
