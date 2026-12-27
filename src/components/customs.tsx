"use client";

import { useState } from "react";
import { num } from "@/lib/format";
import { estimateImport } from "@/lib/pricing";
import { useT } from "./language";

export function CustomsCalculator() {
  const { t, country } = useT();
  const [price, setPrice] = useState("15000");
  const [year, setYear] = useState("2019");
  const [to, setTo] = useState<"KS" | "AL">("KS");
  const p = Number(price);
  const y = Number(year);
  const valid = p > 0 && p <= 1_000_000 && Number.isInteger(y) && y >= 1950 && y <= 2100;
  // "de" përfaqëson çdo treg të BE-së: taksat e importit janë të njëjta.
  const result = valid ? estimateImport(p, y, "de", to) : null;
  return (
    <div className="mt-8 grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">{t("calc.price")}
          <input type="number" inputMode="numeric" min={1} value={price} onChange={(e) => setPrice(e.target.value)} className="field mt-2" />
        </label>
        <label className="block text-sm font-medium">{t("calc.year")}
          <input type="number" inputMode="numeric" min={1950} max={2100} value={year} onChange={(e) => setYear(e.target.value)} className="field mt-2" />
        </label>
        <label className="block text-sm font-medium sm:col-span-2">{t("calc.to")}
          <select value={to} onChange={(e) => setTo(e.target.value as "KS" | "AL")} className="field mt-2">
            <option value="KS">{country("KS")}</option>
            <option value="AL">{country("AL")}</option>
          </select>
        </label>
      </div>
      <div aria-live="polite" className="rounded-2xl border border-white bg-white/60 p-5 sm:p-6">
        {result ? (
          <dl className="space-y-3">
            <div className="flex items-baseline justify-between gap-4"><dt className="text-slate-700">{t("calc.taxes")}</dt><dd className="text-2xl font-semibold whitespace-nowrap tabular-nums">~{num(result.taxesEur)} €</dd></div>
            <div className="flex items-baseline justify-between gap-4 border-t border-slate-200 pt-3"><dt className="text-slate-700">{t("calc.total")}</dt><dd className="text-4xl font-semibold tracking-tight whitespace-nowrap tabular-nums">~{num(result.totalEur)} €</dd></div>
          </dl>
        ) : <p>{t("calc.invalid")}</p>}
        <p className="mt-4 text-sm leading-relaxed text-slate-700">{t("calc.note")}</p>
      </div>
    </div>
  );
}
