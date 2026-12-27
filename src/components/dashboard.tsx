"use client";

import { LogOut, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { CATALOG, COUNTRIES, PRICES, YEARS, findBrand, modelName } from "@/lib/catalog";
import { num } from "@/lib/format";
import { isKey, type Key, type Lang } from "@/lib/translations";
import { useT } from "./language";

/** "Seria 3" shkruhet ndryshe në çdo gjuhë; modelet e tjera janë emra të përveçëm. */
const localModel = (name: string, lang: Lang) => name.replace(/^Seria /, { sq: "Seria ", en: "Series ", de: "Serie ", fr: "Série ", it: "Serie ", pt: "Série " }[lang]);

async function call(url: string, method: string, body?: unknown): Promise<Key | null> {
  try {
    const res = await fetch(url, {
      method,
      headers: { "content-type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.ok) return null;
    const code = ((await res.json().catch(() => null)) as { code?: string } | null)?.code;
    const key = `err.${code}`;
    return isKey(key) ? key : "err.generic";
  } catch {
    return "err.network";
  }
}

function useAction() {
  const router = useRouter();
  const [error, setError] = useState<Key | null>(null);
  const [pending, start] = useTransition();
  const run = (url: string, method: string, body?: unknown) =>
    start(async () => {
      const message = await call(url, method, body);
      setError(message);
      if (!message) router.refresh();
    });
  return { error, pending, run };
}

function ErrorText({ error }: { error: Key | null }) {
  const { t } = useT();
  return error ? <p role="alert" className="mt-4 text-sm text-red-700">{t(error)}</p> : null;
}

export function LoginForm({ username }: { username: string | null }) {
  const { t } = useT();
  const { error, pending, run } = useAction();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    run("/api/session", "POST", Object.fromEntries(new FormData(e.currentTarget)));
  };
  return (
    <form onSubmit={submit} className="glass mx-auto max-w-md rounded-3xl p-6 sm:p-8">
      <h1 className="text-2xl font-semibold">{t("dash.login")}</h1>
      <p className="mt-2 text-slate-700">
        {t("dash.write")} <span className="font-mono text-sky-900">/code</span> {t("dash.at")}{" "}
        {username ? <a className="underline" href={`https://t.me/${username}`} target="_blank" rel="noopener noreferrer">{t("dash.bot")}</a> : t("dash.bot")} {t("dash.get")}
      </p>
      <label className="mt-6 block text-sm font-medium" htmlFor="telegramId">Telegram ID</label>
      <input id="telegramId" name="telegramId" required inputMode="numeric" pattern="\d{3,20}" autoComplete="username" className="field mt-2" />
      <label className="mt-4 block text-sm font-medium" htmlFor="code">{t("dash.code")}</label>
      <input id="code" name="code" required minLength={8} maxLength={8} autoComplete="one-time-code" className="field mt-2 font-mono uppercase" />
      <ErrorText error={error} />
      <button disabled={pending} className="btn-primary mt-6 w-full">{pending ? t("dash.entering") : t("dash.enter")}</button>
    </form>
  );
}

interface FilterView { id: string; brand: string; model: string; minYear: number; maxPrice: number; country: string }

export function FilterManager({ filters, limit, plan, accessUntil, accessUntilSq, expired }: {
  filters: FilterView[];
  limit: number;
  plan: string;
  accessUntil: string;
  accessUntilSq: string;
  expired: boolean;
}) {
  const { lang, t, country } = useT();
  const { error, pending, run } = useAction();
  const date = lang === "sq" ? accessUntilSq : new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeZone: "Europe/Belgrade" }).format(new Date(accessUntil));
  const [brand, setBrand] = useState<string>(CATALOG[0].slug);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    run("/api/filters", "POST", { ...f, minYear: Number(f.minYear), maxPrice: Number(f.maxPrice) });
  };
  return (
    <>
      <div className="glass flex flex-wrap items-end justify-between gap-4 rounded-3xl p-6 sm:p-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{t("dash.filters")}</h1>
          <p className="mt-2 text-slate-700">
            {t("dash.status", { plan, n: filters.length, limit })} • {t(expired ? "dash.expired" : "dash.active", { date })}
          </p>
        </div>
        <button onClick={() => run("/api/session", "DELETE")} disabled={pending} className="btn-ghost"><LogOut className="size-4" aria-hidden />{t("dash.logout")}</button>
      </div>
      {error && <div className="glass mt-4 rounded-3xl px-6 pb-4"><ErrorText error={error} /></div>}
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
        {filters.length ? (
          <ul className="glass divide-y divide-slate-200/80 rounded-3xl">
            {filters.map((f) => {
              const name = `${findBrand(f.brand)?.name ?? f.brand} ${f.model ? localModel(modelName(f.brand, f.model), lang) : `(${t("dash.allModels").toLowerCase()})`}`;
              return (
                <li key={f.id} className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="font-semibold">{name}</p>
                    <p className="mt-1 text-sm text-slate-700">{t("dash.from", { year: f.minYear })} • {t("dash.upTo", { price: num(f.maxPrice) })} • {country(f.country)}</p>
                  </div>
                  <button aria-label={t("dash.delete", { x: name })} disabled={pending} onClick={() => run("/api/filters", "DELETE", { id: f.id })} className="grid size-11 shrink-0 place-items-center rounded-full text-slate-700 hover:bg-red-50 hover:text-red-700">
                    <Trash2 className="size-5" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="glass rounded-3xl p-8 text-slate-700">{t("dash.empty")}</p>
        )}
        <form onSubmit={submit} className="glass space-y-4 rounded-3xl p-6">
          <h2 className="text-lg font-semibold">{t("dash.add")}</h2>
          <label className="block text-sm font-medium">{t("dash.brand")}
            <select name="brand" value={brand} onChange={(e) => setBrand(e.target.value)} className="field mt-2">
              {CATALOG.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">{t("dash.model")}
            <select key={brand} name="model" className="field mt-2">
              <option value="">{t("dash.allModels")}</option>
              {findBrand(brand)?.models.map(([slug, name]) => <option key={slug} value={slug}>{localModel(name, lang)}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">{t("dash.minYear")}
            <select name="minYear" defaultValue={2016} className="field mt-2">{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
          </label>
          <label className="block text-sm font-medium">{t("dash.maxPrice")}
            <select name="maxPrice" defaultValue={18000} className="field mt-2">{PRICES.map((p) => <option key={p} value={p}>{num(p)} €</option>)}</select>
          </label>
          <label className="block text-sm font-medium">{t("dash.country")}
            <select name="country" className="field mt-2">{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{country(c.code)}</option>)}</select>
          </label>
          <button disabled={pending || expired} className="btn-primary w-full">{pending ? t("dash.saving") : t("dash.save")}</button>
          {expired && <p className="text-sm text-slate-700">{t("dash.choosePlan")}</p>}
        </form>
      </div>
    </>
  );
}
