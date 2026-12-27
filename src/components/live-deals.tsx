"use client";

import { ArrowUpRight, Car, ShieldCheck, TrendingDown } from "lucide-react";
import Image from "next/image";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { MARKET_NAMES } from "@/lib/catalog";
import { num } from "@/lib/format";
import { landedSaving } from "@/lib/pricing";
import type { Deal } from "@/lib/stats";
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

const ago = (iso: string) => {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (minutes < 1) return "tani";
  if (minutes < 60) return `para ${minutes} min`;
  if (minutes < 1440) return `para ${Math.round(minutes / 60)} orësh`;
  return `para ${Math.round(minutes / 1440)} ditësh`;
};

/** Shfaqet vetëm derisa sistemi të kapë ofertën e parë, gjithmonë me etiketën "Shembull". */
const EXAMPLE = {
  title: "VW Golf 7 2.0 TDI", market: "ch", year: 2018, km: 112_000, imageUrl: null,
  priceEur: 15_029, priceChf: 13_900, marketPriceChf: 16_300, profitEur: 2_595,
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

export function HeroAlert() {
  const { status, deals } = useContext(DealsContext);
  const deal = deals[0];
  if (status === "loading") {
    return <div className="h-[30rem] w-full animate-pulse rounded-3xl bg-slate-950/50" aria-label="Po ngarkohet alarmi i fundit" />;
  }
  const car = deal ?? EXAMPLE;
  const [main, converted] = prices(car);
  return (
    <article className="w-full max-w-md justify-self-end rounded-3xl border border-white/15 bg-slate-950/65 p-4 shadow-2xl shadow-black/40 max-lg:justify-self-center sm:p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-telegram"><TelegramPlane className="size-6 text-white" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">AutoSniper AI</p>
          <p className="text-sm text-sky-200">Mesazh nga boti</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${deal ? "bg-telegram text-white" : "bg-white/15 text-white"}`}>
          {deal ? ago(deal.createdAt) : "Shembull"}
        </span>
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl rounded-tl-md bg-[#10263f]">
        <div className="relative grid aspect-[2/1] place-items-center bg-linear-to-br from-telegram/50 to-[#0a1a30]">
          {car.imageUrl ? <Image src={car.imageUrl} alt="" fill unoptimized className="object-cover" /> : <Car className="size-20 text-sky-100/80" strokeWidth={1.2} aria-hidden />}
        </div>
        <div className="p-4">
          <h2 className="line-clamp-2 text-lg font-semibold">{car.title}</h2>
          <p className="mt-0.5 text-sm text-sky-100">{MARKET_NAMES[car.market] ?? car.market} • {car.year} • {num(car.km)} km</p>
          <p className="mt-3 text-3xl font-bold tabular-nums">{main} <span className="text-base font-normal text-sky-100">{converted}</span></p>
          <p className="mt-1 text-sm font-medium text-sky-300 tabular-nums">−{num(car.marketPriceChf - car.priceChf)} CHF nën çmimin e tregut</p>
          <dl className="mt-3 space-y-1.5 border-t border-white/15 pt-3 text-sm">
            <dt className="font-medium">Kursim pas doganës (vlerësim)</dt>
            {([["Kosovë", "KS"], ["Shqipëri", "AL"]] as const).map(([name, code]) => (
              <dd key={code} className="flex justify-between gap-3 text-sky-100">{name}<span className="font-semibold text-white tabular-nums">+{num(saving(car, code).savingEur)} €</span></dd>
            ))}
          </dl>
        </div>
      </div>
      {deal && (
        <a href={deal.url} target="_blank" rel="noopener noreferrer" className="mt-2 flex min-h-11 items-center justify-center gap-1 rounded-xl bg-white/10 text-sm font-medium hover:bg-white/20">
          Hap shpalljen <ArrowUpRight className="size-4" aria-hidden />
        </a>
      )}
    </article>
  );
}

export function LiveFeed() {
  const { status, deals } = useContext(DealsContext);
  if (status === "loading") return <div className="glass-panel mt-8 h-40 animate-pulse rounded-3xl" aria-label="Po ngarkohen ofertat" />;
  if (status === "error") return <p role="alert" className="glass-panel mt-8 p-8 text-slate-100">Ofertat nuk u ngarkuan. Do të provojmë sërish automatikisht.</p>;
  if (!deals.length) {
    return (
      <div className="glass-panel mt-8 p-8">
        <p className="text-lg font-medium">Ende pa kapje</p>
        <p className="mt-2 max-w-prose text-slate-200">Oferta e parë shfaqet këtu sapo sistemi të gjejë një veturë të paktën 12% nën treg dhe AI ta konfirmojë pa defekte.</p>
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
                {MARKET_NAMES[d.market] ?? d.market} • {d.year} • {num(d.km)} km • {ago(d.createdAt)}
              </p>
              <p className="mt-2 line-clamp-2 text-sm text-slate-200">{d.summary}</p>
              <p className="mt-2 flex flex-wrap gap-x-4 text-xs text-slate-200">
                <span>AI {d.dealScore}/100</span>
                {d.freshMfk && <span className="inline-flex items-center gap-1 text-sky-300"><ShieldCheck className="size-3.5" aria-hidden />Kontroll teknik i ri</span>}
                <span>Dogana në Kosovë ~{num(saving(d, "KS").taxesEur)} € (vlerësim)</span>
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xl font-semibold tabular-nums">{prices(d)[0]}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-sky-300 tabular-nums">
                <TrendingDown className="size-4" aria-hidden />
                {Math.round((1 - d.priceChf / d.marketPriceChf) * 100)}% nën treg
              </p>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
