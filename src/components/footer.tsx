"use client";

import { Blob, Wave } from "./blob";
import { Logo } from "./logo";
import { Braces, Globe, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { MARKET_NAMES_DEFINITE, isLiveMarket } from "@/lib/catalog";
import { CREATOR } from "@/lib/creator";
import { useT } from "./language";

const MARKETS = ["de", "ch", "at", "it", "fr", "nl"];
const BRANDS = [
  ["foot.vw", "/?market=de&brand=volkswagen#ofertat"], ["foot.audi", "/?brand=audi#ofertat"], ["foot.bmw", "/?brand=bmw#ofertat"],
  ["foot.mercedes", "/?brand=mercedes-benz#ofertat"], ["foot.porsche", "/?brand=porsche#ofertat"],
] as const;
const API = [
  ["UsedCarAPI.com - European Car Data API", "https://www.usedcarapi.com"],
  ["UsedCarAPI Documentation", "https://www.usedcarapi.com/#docs"],
  ["Car Listings JSON Schema", "https://www.usedcarapi.com/docs#fields"],
] as const;
const LINK = "inline-block py-1.5 text-slate-700 hover:text-slate-900 hover:underline hover:underline-offset-4";

const Brand = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4 shrink-0"><path d={d} /></svg>;
const LINKEDIN = "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.23 0z";
const GITHUB = "M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3";
const CONTACT = [
  [<Globe key="i" className="size-4 shrink-0" aria-hidden />, "amarabdurrahmani.com", CREATOR.portfolio],
  [<MessageCircle key="i" className="size-4 shrink-0" aria-hidden />, "WhatsApp +383 48 881 191", CREATOR.whatsapp],
  [<Brand key="i" d={LINKEDIN} />, "LinkedIn", CREATOR.linkedin],
  [<Brand key="i" d={GITHUB} />, "GitHub", CREATOR.github],
  [<Braces key="i" className="size-4 shrink-0" aria-hidden />, "UsedCarAPI.com", CREATOR.api],
] as const;

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-3 text-sm">{children}</ul>
    </div>
  );
}

export function Footer({ username }: { username: string | null }) {
  const { lang, t, country } = useT();
  const from = (m: string) => (lang === "sq" ? MARKET_NAMES_DEFINITE[m] : country(m));
  return (
    <div className="relative isolate mt-32 mb-3 md:mb-4">
    <Blob className="-top-20 left-[38%] w-44 bg-[#38bdf8] md:-top-24 md:w-72" />
    <Wave className="-bottom-4 h-48 md:h-64" />
    <footer className="glass-panel p-6 sm:p-10">
      <Logo />
      <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
        <Column title={t("foot.product")}>
          {([["#si-funksionon", "nav.how"], ["#ofertat", "nav.live"], ["#cmimet", "nav.pricing"]] as const).map(([href, key]) => <li key={href}><a href={href} className={LINK}>{t(key)}</a></li>)}
          <li><Link href="/dashboard" className={LINK}>{t("nav.dashboard")}</Link></li>
          {username && <li><a href={`https://t.me/${username}`} target="_blank" rel="noopener noreferrer" className={LINK}>{t("foot.bot")}</a></li>}
          <li><a href="#dogana" className={LINK}>{t("foot.customs")}</a></li>
        </Column>
        <Column title={t("foot.markets")}>
          {MARKETS.map((m) => (
            <li key={m}><Link href={`/?market=${m}#ofertat`} className={LINK}>{t("foot.from", { x: from(m) })}{!isLiveMarket(m) && ` (${t("foot.soon")})`}</Link></li>
          ))}
        </Column>
        <Column title={t("foot.brands")}>
          {BRANDS.map(([key, href]) => <li key={key}><Link href={href} className={LINK}>{t(key)}</Link></li>)}
        </Column>
        <Column title={t("foot.api")}>
          {API.map(([text, href]) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer" lang="en" className={LINK}>{text}</a></li>)}
        </Column>
        <Column title={t("foot.contact")}>
          <li className="py-1.5 font-medium">{CREATOR.name}</li>
          {CONTACT.map(([icon, text, href]) => (
            <li key={text}><a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 py-1.5 text-slate-700 hover:text-slate-900 hover:underline hover:underline-offset-4">{icon}{text}</a></li>
          ))}
        </Column>
      </div>
      <div className="mt-10 border-t border-slate-200 pt-6 text-sm leading-relaxed text-slate-700">
        <p className="font-medium text-slate-900">{t("foot.about")}</p>
        <p className="mt-1">{t("foot.note")}</p>
      </div>
    </footer>
    </div>
  );
}
