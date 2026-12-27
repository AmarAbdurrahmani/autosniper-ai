import { Check } from "lucide-react";
import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import { Blob } from "@/components/blob";
import { DealsProvider, HeroAlert, LiveFeed } from "@/components/live-deals";
import { TelegramLink } from "@/components/telegram-link";
import { CustomsCalculator } from "@/components/customs";
import { Footer } from "@/components/footer";
import { LanguageSwitcher, T } from "@/components/language";
import { Enter, MotionRoot, Reveal, Tilt } from "@/components/motion";
import { getBotUsername } from "@/lib/bot";
import { FILTER_LIMITS } from "@/lib/catalog";
import { FAQ } from "@/lib/seo";
import { getShowcase } from "@/lib/showcase";
import { missingConfig } from "@/lib/sniper";

export const revalidate = 3600;

const PLANS = [
  { name: "Starter", key: "starter", price: 39, filters: FILTER_LIMITS.STARTER },
  { name: "Pro", key: "pro", price: 79, filters: FILTER_LIMITS.PRO },
] as const;

export default async function Home() {
  const [username, showcase] = await Promise.all([getBotUsername(), getShowcase()]);
  const scanning = missingConfig().length === 0;
  return (
    <MotionRoot>
    <DealsProvider>
      <Backdrop />
      <main className="overflow-x-clip">
        <div className="flex min-h-screen w-full items-center justify-center p-3 md:p-10">
        <div className="relative isolate w-full max-w-[1600px]">
        <Blob className="-top-16 -left-20 w-52 bg-[#2596ff] md:-top-24 md:-left-24 md:w-80" />
        <Blob className="right-[6%] -bottom-20 w-44 bg-[#3b82f6] md:-bottom-32 md:w-72" />
        <section className="border-glow relative isolate flex rounded-3xl min-h-[92vh] w-full flex-col justify-between p-5 sm:p-8 md:p-14">
          {/* Shtresë më vete, që xhami i kartës brenda të turbullojë rrathët saktë. */}
          <div aria-hidden className="glass-panel absolute inset-0 -z-20" />
          <header className="relative z-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <span className="text-2xl font-bold tracking-tight">AutoSniper AI</span>
            <nav className="order-last flex w-full flex-wrap items-center justify-between gap-x-4 sm:justify-center md:order-none md:w-auto md:gap-8">
              {([["#si-funksionon", "nav.how"], ["#ofertat", "nav.live"], ["#cmimet", "nav.pricing"]] as const).map(([href, label]) => (
                <a key={href} href={href} className="inline-flex min-h-11 items-center whitespace-nowrap text-slate-600 hover:text-slate-900 hover:underline hover:underline-offset-8"><T k={label} /></a>
              ))}
              <Link href="/dashboard" className="inline-flex min-h-11 items-center text-slate-600 hover:text-slate-900 hover:underline hover:underline-offset-8"><T k="nav.dashboard" /></Link>
            </nav>
            <div className="flex items-center gap-2.5">
              <LanguageSwitcher />
              <TelegramLink username={username} fallback="nav.telegram" className="btn-primary min-h-11! px-5! text-sm"><T k="nav.telegram" /></TelegramLink>
            </div>
          </header>
          <div className="grid flex-1 items-center gap-16 pt-14 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
            <div>
              <Enter>
                <p className="flex items-center gap-4 pl-2 font-medium text-emerald-700">
                  <span className="radar" aria-hidden />
                  <T k={scanning ? "hero.scanning" : "hero.connected"} />
                </p>
              </Enter>
              <Enter delay={0.12}>
                <h1 className="mt-6 text-5xl leading-[1.03] font-extrabold tracking-tight text-balance md:text-7xl lg:text-6xl xl:text-[5.2rem]">
                  <T k="hero.title" />
                </h1>
              </Enter>
              <Enter delay={0.26}>
                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 md:text-2xl md:leading-relaxed">
                  <T k="hero.text" />
                </p>
              </Enter>
              <Enter delay={0.4} className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <TelegramLink username={username} className="btn-primary min-h-14! px-8! text-lg"><T k="hero.cta" /> <span aria-hidden>→</span></TelegramLink>
                <a href="#ofertat" className="btn-ghost min-h-14! px-8! text-lg"><T k="nav.live" /></a>
              </Enter>
            </div>
            <Enter glass delay={0.3} className="w-full max-w-xl justify-self-center lg:justify-self-end">
              <div className="relative isolate mb-8">
                <Blob className="-top-10 -right-8 w-36 bg-[#2596ff] md:-top-10 md:-right-14 md:w-52" />
                <Blob className="-bottom-14 -left-8 w-36 bg-[#3b82f6] md:-left-16 md:w-48" />
                <Tilt><HeroAlert showcase={showcase} /></Tilt>
                <p className="chip orb-slow -top-8 left-2 lg:-left-6">⚡ <T k="hero.chip" /></p>
              </div>
            </Enter>
          </div>
        </section>
        </div>
        </div>
        <div className="mx-auto w-full max-w-[1680px] px-3 md:px-10">

        <section id="ofertat" className="scroll-mt-8 pt-24">
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-tight"><T k="feed.title" /></h2>
          <p className="mt-2 text-slate-600"><T k="feed.text" /></p>
            <LiveFeed />
          </Reveal>
        </section>

        <section id="si-funksionon" className="scroll-mt-8 pt-24">
          <h2 className="text-3xl font-semibold tracking-tight"><T k="nav.how" /></h2>
          <Reveal className="relative isolate mt-8">
          <Blob className="-top-24 right-[12%] w-44 bg-[#2596ff] md:-top-28 md:w-56" />
          <ol className="glass-panel grid gap-8 p-6 sm:p-8 md:grid-cols-3">
            {(["1", "2", "3"] as const).map((n) => (
              <li key={n}>
                <span className="text-3xl font-bold text-sky-700">{n}</span>
                <h3 className="mt-3 text-lg font-semibold"><T k={`how.${n}.title`} /></h3>
                <p className="mt-2 leading-relaxed text-slate-600"><T k={`how.${n}.text`} /></p>
              </li>
            ))}
          </ol></Reveal>
        </section>

        <section id="cmimet" className="scroll-mt-8 pt-24">
          <h2 className="text-3xl font-semibold tracking-tight"><T k="nav.pricing" /></h2>
          <p className="mt-2 text-slate-600"><T k="price.text" /></p>
          <div className="relative isolate mt-10 grid gap-8 md:grid-cols-2">
            <Blob className="-top-8 -right-20 w-44 bg-[#2596ff] md:-top-28 md:right-[8%] md:w-72" />
            <Blob className="-bottom-20 -left-16 w-52 bg-[#3b82f6] md:-bottom-24 md:-left-20 md:w-72" />
            {PLANS.map((p, i) => (
              <Reveal key={p.key} delay={i * 0.12}>
              <article className="glass-panel relative flex h-full flex-col p-6 sm:p-8">
                {p.key === "pro" && <p className="absolute -top-4 left-6 rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 sm:left-8"><T k="price.badge" /></p>}
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-3 text-5xl font-semibold tracking-tight tabular-nums">{p.price}€ <span className="text-base font-normal text-slate-600"><T k="price.period" /></span></p>
                <p className="mt-3 text-slate-600"><T k={`price.${p.key}`} /></p>
                <ul className="my-6 space-y-3 text-slate-600">
                  {(["price.f1", "price.f2", "price.f3"] as const).map((f) => (
                    <li key={f} className="flex gap-2"><Check className="mt-0.5 size-5 shrink-0 text-sky-700" aria-hidden /><T k={f} v={{ n: p.filters }} /></li>
                  ))}
                </ul>
                <TelegramLink username={username} start={`plan_${p.key}`} className={`mt-auto ${p.key === "pro" ? "btn-primary" : "btn-ghost"}`}><T k="price.choose" v={{ x: p.name }} /></TelegramLink>
              </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="dogana" className="scroll-mt-8 pt-36">
          <h2 className="text-3xl font-semibold tracking-tight"><T k="calc.title" /></h2>
          <p className="mt-2 text-slate-600"><T k="calc.text" /></p>
          <CustomsCalculator />
        </section>

        <section id="pyetje" className="scroll-mt-8 pt-24">
          <h2 className="text-3xl font-semibold tracking-tight"><T k="faq.title" /></h2>
          <dl className="glass-panel mt-8 grid gap-8 p-6 sm:p-8 md:grid-cols-2">
            {FAQ.map((n) => (
              <div key={n}>
                <dt className="text-lg font-semibold"><T k={`faq.${n}.q`} /></dt>
                <dd className="mt-2 leading-relaxed text-slate-600"><T k={`faq.${n}.a`} /></dd>
              </div>
            ))}
          </dl>
        </section>

        <Footer username={username} />
        </div>
      </main>
    </DealsProvider>
    </MotionRoot>
  );
}
