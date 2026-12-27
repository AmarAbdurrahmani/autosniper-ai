"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { FILTER_LIMITS, PLAN_PRICES, YEARLY_PAID_MONTHS } from "@/lib/catalog";
import { T } from "./language";
import { Reveal } from "./motion";
import { TelegramLink } from "./telegram-link";

const PLANS = [
  { name: "Starter", key: "starter", filters: FILTER_LIMITS.STARTER },
  { name: "Pro", key: "pro", filters: FILTER_LIMITS.PRO },
] as const;

/** Zgjedhësi Mujore / Vjetore dhe dy kartat e planeve; vendosen direkt në rrjetin e seksionit `#cmimet`. */
export function Pricing({ username }: { username: string | null }) {
  const [yearly, setYearly] = useState(false);
  const option = (active: boolean) =>
    `min-h-12 rounded-2xl px-5 py-2 font-semibold transition duration-300 ${active ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30" : "text-slate-900 hover:bg-white/60"}`;
  return (
    <>
      <Reveal className="md:col-span-2">
        <div className="glass-panel grid grid-cols-[auto_1fr] gap-1.5 p-1.5 sm:mx-auto sm:w-fit">
          <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)} className={option(!yearly)}><T k="price.monthly" /></button>
          <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)} className={`${option(yearly)} flex flex-wrap items-center justify-center gap-x-3`}>
            <T k="price.yearly" />
            <span className="text-xs font-medium sm:text-sm"><T k="price.offer" /> • −50%</span>
          </button>
        </div>
      </Reveal>
      {PLANS.map((p, i) => {
        const month = PLAN_PRICES[p.key];
        const year = month * YEARLY_PAID_MONTHS;
        return (
          <Reveal key={p.key} delay={0.08 * (i + 1)}>
            <article className={`glass-panel relative flex h-full flex-col p-6 sm:p-10 ${p.key === "pro" ? "outline-2 -outline-offset-2 outline-blue-600" : ""}`}>
              <div className="flex min-h-8 items-center justify-between gap-3">
                <h3 className="text-xl font-semibold tracking-tight">{p.name}</h3>
                {p.key === "pro" && <p className="rounded-full bg-blue-600 px-3.5 py-1.5 text-sm font-semibold text-white"><T k="price.badge" /></p>}
              </div>
              <div aria-live="polite">
                <p className="mt-5 text-6xl font-semibold tracking-[-0.02em] sm:text-7xl">
                  {yearly ? (year / 12).toFixed(2) : month}€ <span className="text-base font-normal tracking-normal whitespace-nowrap text-slate-700"><T k={yearly ? "price.perMonth" : "price.period"} /></span>
                </p>
                {yearly && (
                  <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-lg">
                    <s className="text-slate-700">{month * 12}€</s>
                    <span className="font-semibold">{year}€ <T k="price.perYear" /></span>
                    <span className="rounded-full bg-emerald-900 px-3 py-1 text-sm font-semibold text-white"><T k="price.free" /></span>
                  </p>
                )}
              </div>
              <p className="mt-4 text-slate-700"><T k={`price.${p.key}`} /></p>
              <ul className="my-8 space-y-3 text-slate-700">
                {(["price.f1", "price.f2", "price.f3"] as const).map((f) => (
                  <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-5 shrink-0 text-blue-700" aria-hidden /><T k={f} v={{ n: p.filters }} /></li>
                ))}
              </ul>
              <TelegramLink username={username} start={`plan_${p.key}${yearly ? "_yearly" : ""}`} className={`mt-auto min-h-14! text-lg ${p.key === "pro" ? "btn-primary" : "btn-ghost"}`}><T k="price.choose" v={{ x: p.name }} /></TelegramLink>
            </article>
          </Reveal>
        );
      })}
    </>
  );
}
