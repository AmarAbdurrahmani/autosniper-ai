import { Check } from "lucide-react";
import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import { DealsProvider, HeroAlert, LiveFeed } from "@/components/live-deals";
import { TelegramLink } from "@/components/telegram-link";
import { getBotUsername } from "@/lib/bot";
import { FILTER_LIMITS } from "@/lib/catalog";

export const revalidate = 3600;

const STEPS = [
  { title: "Vendos filtrin", text: "Zgjidh markën, modelin, vitin dhe çmimin maksimal direkt në Telegram ose nga paneli web." },
  { title: "AI krahason çmimin", text: "Çdo shpallje krahasohet me vetura të njëjta në treg. AI largon ato me shenja aksidenti ose defekti." },
  { title: "Merr alarmin", text: "Të vjen fotoja, diferenca ndaj tregut, dogana e vlerësuar dhe linku i shpalljes." },
];

const PLANS = [
  { name: "Starter", key: "starter", price: 39, filters: FILTER_LIMITS.STARTER, note: "Për ata që kërkojnë disa modele të caktuara." },
  { name: "Pro", key: "pro", price: 79, filters: FILTER_LIMITS.PRO, note: "Për tregtarë që mbulojnë shumë marka njëkohësisht." },
];

export default async function Home() {
  const username = await getBotUsername();
  return (
    <DealsProvider>
      <Backdrop />
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-12">
        <section className="glass-panel">
          <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 pt-6 sm:px-10 sm:pt-8">
            <span className="text-xl font-bold tracking-tight">AutoSniper AI</span>
            <nav aria-label="Kryesore" className="order-last flex w-full items-center justify-between gap-1 text-sm sm:justify-center md:order-none md:w-auto md:gap-6">
              {[["#si-funksionon", "Si funksionon"], ["#ofertat", "Ofertat Live"], ["#cmimet", "Çmimet"]].map(([href, label]) => (
                <a key={href} href={href} className="inline-flex min-h-11 items-center whitespace-nowrap text-slate-100 hover:text-white hover:underline hover:underline-offset-8">{label}</a>
              ))}
              <Link href="/dashboard" className="inline-flex min-h-11 items-center text-slate-100 hover:text-white hover:underline hover:underline-offset-8">Paneli</Link>
            </nav>
            <TelegramLink username={username} fallback="Hap Telegram" className="btn-white min-h-11! px-5! text-sm">Hap Telegram</TelegramLink>
          </header>
          <div className="grid items-center gap-10 px-5 pt-10 pb-8 sm:px-10 sm:pb-12 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
            <div>
              <h1 className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl xl:text-6xl">
                Kapi veturat nën çmimin e tregut para të tjerëve
              </h1>
              <p className="mt-5 max-w-[48ch] text-lg leading-relaxed text-slate-100">
                AutoSniper skanon shpalljet, llogarit çmimin real të tregut dhe të njofton në Telegram kur një veturë del të paktën 12% më lirë.
              </p>
              <TelegramLink username={username} className="btn-white mt-8 min-h-14! px-8! text-lg">Fillo 3 Ditë Falas <span aria-hidden>→</span></TelegramLink>
            </div>
            <HeroAlert />
          </div>
        </section>

        <section id="ofertat" className="scroll-mt-8 pt-24">
          <h2 className="text-3xl font-semibold tracking-tight">Live Sniper Feed</h2>
          <p className="mt-2 text-slate-200">Pesë ofertat e fundit të kapura nga sistemi.</p>
          <LiveFeed />
        </section>

        <section id="si-funksionon" className="scroll-mt-8 pt-24">
          <h2 className="text-3xl font-semibold tracking-tight">Si funksionon</h2>
          <ol className="glass-panel mt-8 grid gap-8 p-6 sm:p-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} >
                <span className="text-3xl font-bold text-sky-300">{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-200">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="cmimet" className="scroll-mt-8 pt-24">
          <h2 className="text-3xl font-semibold tracking-tight">Çmimet</h2>
          <p className="mt-2 text-slate-200">Tri ditët e para janë falas, me deri në {FILTER_LIMITS.TRIAL} filtra.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {PLANS.map((p) => (
              <article key={p.key} className="glass-panel flex flex-col p-6 sm:p-8">
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-3 text-5xl font-semibold tracking-tight tabular-nums">{p.price}€ <span className="text-base font-normal text-slate-200">/ 30 ditë</span></p>
                <p className="mt-3 text-slate-200">{p.note}</p>
                <ul className="my-6 space-y-3 text-slate-100">
                  {[`Deri në ${p.filters} filtra aktivë`, "Alarme në Telegram me foto dhe link", "Analizë AI dhe doganë e vlerësuar"].map((f) => (
                    <li key={f} className="flex gap-2"><Check className="mt-0.5 size-5 shrink-0 text-sky-300" aria-hidden />{f}</li>
                  ))}
                </ul>
                <TelegramLink username={username} start={p.key} className={`mt-auto ${p.key === "pro" ? "btn-white" : "btn-ghost"}`}>Zgjidh {p.name}</TelegramLink>
              </article>
            ))}
          </div>
        </section>

        <footer className="mt-24 border-t border-white/10 py-8 text-sm leading-relaxed text-slate-300">
          Çmimi i tregut, fitimi dhe dogana janë vlerësime automatike. Kontrollo veturën dhe tarifat zyrtare para blerjes.
        </footer>
      </main>
    </DealsProvider>
  );
}
