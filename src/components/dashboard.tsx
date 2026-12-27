"use client";

import { LogOut, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { CATALOG, COUNTRIES, PRICES, YEARS, countryOf, findBrand, modelName } from "@/lib/catalog";
import { num } from "@/lib/format";

async function call(url: string, method: string, body?: unknown): Promise<string | null> {
  try {
    const res = await fetch(url, {
      method,
      headers: { "content-type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.ok) return null;
    return ((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? "Diçka shkoi keq. Provo përsëri.";
  } catch {
    return "Nuk ka lidhje me serverin. Provo përsëri.";
  }
}

function useAction() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (url: string, method: string, body?: unknown) =>
    start(async () => {
      const message = await call(url, method, body);
      setError(message);
      if (!message) router.refresh();
    });
  return { error, pending, run };
}

const ErrorText = ({ children }: { children: string | null }) =>
  children ? <p role="alert" className="mt-4 text-sm text-red-300">{children}</p> : null;

export function LoginForm({ username }: { username: string | null }) {
  const { error, pending, run } = useAction();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    run("/api/session", "POST", Object.fromEntries(new FormData(e.currentTarget)));
  };
  return (
    <form onSubmit={submit} className="glass mx-auto max-w-md rounded-3xl p-6 sm:p-8">
      <h1 className="text-2xl font-semibold">Hyr në panel</h1>
      <p className="mt-2 text-slate-200">
        Shkruaj <span className="font-mono text-sky-300">/code</span> te{" "}
        {username ? <a className="underline" href={`https://t.me/${username}`} target="_blank" rel="noopener noreferrer">boti në Telegram</a> : "boti në Telegram"} për të marrë ID-në dhe kodin.
      </p>
      <label className="mt-6 block text-sm font-medium" htmlFor="telegramId">Telegram ID</label>
      <input id="telegramId" name="telegramId" required inputMode="numeric" pattern="\d{3,20}" autoComplete="username" className="field mt-2" />
      <label className="mt-4 block text-sm font-medium" htmlFor="code">Kodi (8 shenja)</label>
      <input id="code" name="code" required minLength={8} maxLength={8} autoComplete="one-time-code" className="field mt-2 font-mono uppercase" />
      <ErrorText>{error}</ErrorText>
      <button disabled={pending} className="btn-white mt-6 w-full">{pending ? "Po hyj…" : "Hyr"}</button>
    </form>
  );
}

interface FilterView { id: string; brand: string; model: string; minYear: number; maxPrice: number; country: string }

export function FilterManager({ filters, limit, plan, accessUntil, expired }: {
  filters: FilterView[];
  limit: number;
  plan: string;
  accessUntil: string;
  expired: boolean;
}) {
  const { error, pending, run } = useAction();
  const [brand, setBrand] = useState<string>(CATALOG[0].slug);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    run("/api/filters", "POST", { ...f, minYear: Number(f.minYear), maxPrice: Number(f.maxPrice) });
  };
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Filtrat e tu</h1>
          <p className="mt-2 text-slate-200">
            Plani {plan} • {filters.length} nga {limit} filtra • {expired ? "qasja përfundoi më" : "aktiv deri më"} {accessUntil}
          </p>
        </div>
        <button onClick={() => run("/api/session", "DELETE")} disabled={pending} className="btn-ghost"><LogOut className="size-4" aria-hidden />Dil</button>
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        {filters.length ? (
          <ul className="glass divide-y divide-white/10 rounded-3xl">
            {filters.map((f) => {
              const name = `${findBrand(f.brand)?.name ?? f.brand} ${modelName(f.brand, f.model)}`;
              return (
                <li key={f.id} className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="font-semibold">{name}</p>
                    <p className="mt-1 text-sm text-slate-200">nga {f.minYear} • deri {num(f.maxPrice)} € • {countryOf(f.country)?.name}</p>
                  </div>
                  <button aria-label={`Fshi filtrin ${name}`} disabled={pending} onClick={() => run("/api/filters", "DELETE", { id: f.id })} className="grid size-11 shrink-0 place-items-center rounded-full text-slate-200 hover:bg-red-500/20 hover:text-red-200">
                    <Trash2 className="size-5" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="glass rounded-3xl p-8 text-slate-100">Nuk ke ende asnjë filtër. Shto të parin dhe alarmet do të vijnë në Telegram.</p>
        )}
        <form onSubmit={submit} className="glass space-y-4 rounded-3xl p-6">
          <h2 className="text-lg font-semibold">Shto filtër</h2>
          <label className="block text-sm font-medium">Marka
            <select name="brand" value={brand} onChange={(e) => setBrand(e.target.value)} className="field mt-2">
              {CATALOG.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Modeli
            <select key={brand} name="model" className="field mt-2">
              <option value="">Të gjitha modelet</option>
              {findBrand(brand)?.models.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Viti minimal
            <select name="minYear" defaultValue={2016} className="field mt-2">{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
          </label>
          <label className="block text-sm font-medium">Çmimi maksimal i shpalljes
            <select name="maxPrice" defaultValue={18000} className="field mt-2">{PRICES.map((p) => <option key={p} value={p}>{num(p)} €</option>)}</select>
          </label>
          <label className="block text-sm font-medium">Vendi i regjistrimit
            <select name="country" className="field mt-2">{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select>
          </label>
          <button disabled={pending || expired} className="btn-white w-full">{pending ? "Po ruhet…" : "Ruaj filtrin"}</button>
          {expired && <p className="text-sm text-slate-200">Zgjidh një plan në bot për të shtuar filtra.</p>}
        </form>
      </div>
    </>
  );
}
