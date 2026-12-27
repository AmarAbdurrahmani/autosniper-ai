"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MARKET_NAMES } from "@/lib/catalog";
import { LANGUAGES, isLang, translate, type Key, type Lang, type Values } from "@/lib/translations";

const STORAGE = "autosniper-lang";
const listeners = new Set<() => void>();
/** Përdoret kur localStorage është i bllokuar: zgjedhja vlen deri në mbylljen e faqes. */
let memory: Lang | null = null;

function read(): Lang {
  if (memory) return memory;
  try {
    const saved = localStorage.getItem(STORAGE);
    return isLang(saved) ? saved : "sq";
  } catch {
    return "sq";
  }
}
function subscribe(listener: () => void) {
  const sync = (e: StorageEvent) => {
    if (e.key !== STORAGE) return;
    memory = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", sync);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", sync);
  };
}
function setLang(lang: Lang) {
  memory = lang;
  try {
    localStorage.setItem(STORAGE, lang);
  } catch {}
  listeners.forEach((l) => l());
}

export function useT() {
  const lang = useSyncExternalStore(subscribe, read, () => "sq" as Lang);
  const t = (key: Key, values?: Values) => translate(lang, key, values);
  /** Emri i shtetit; Chrome nuk i ka emrat shqip, prandaj për "sq" përdoret lista jonë. */
  const country = (code: string) => {
    const market = code.toLowerCase() === "ks" ? "xk" : code.toLowerCase();
    if (lang === "sq") return MARKET_NAMES[market] ?? code;
    return new Intl.DisplayNames([lang], { type: "region" }).of(market.toUpperCase()) ?? code;
  };
  return { lang, t, country };
}

/** Tekst i përkthyer që mund të përdoret edhe brenda komponentëve të serverit. */
export function T({ k, v }: { k: Key; v?: Values }) {
  return useT().t(k, v);
}

export function LanguageSwitcher() {
  const { lang, t } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-label={`${t("nav.language")}: ${lang.toUpperCase()}`}
        onClick={() => setOpen((o) => !o)}
        className="btn-ghost min-h-11! px-3.5! text-sm"
      >
        <Globe className="size-4 max-[359px]:hidden" aria-hidden />
        {lang.toUpperCase()}
        <ChevronDown className={`hidden size-4 sm:block transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <ul className="absolute top-full right-0 z-50 mt-2 w-48 rounded-2xl border border-white bg-white/95 p-1.5 shadow-[0_20px_50px_rgba(8,112,184,0.18)] backdrop-blur-xl">
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                lang={l.code}
                aria-current={l.code === lang}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                  button.current?.focus();
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-sky-50"
              >
                <span className="w-6 text-sm font-semibold text-sky-900">{l.code.toUpperCase()}</span>
                {l.name}
                {l.code === lang && <Check className="ml-auto size-4" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
