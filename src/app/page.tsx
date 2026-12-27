import { ArrowRight, Check, Radar } from "lucide-react";
import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import { Blob } from "@/components/blob";
import { DealsProvider, HeroAlert, LiveFeed } from "@/components/live-deals";
import { TelegramLink } from "@/components/telegram-link";
import { CustomsCalculator } from "@/components/customs";
import { Footer } from "@/components/footer";
import { LanguageSwitcher, T } from "@/components/language";
import { Logo } from "@/components/logo";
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

const PANEL = "glass-panel scroll-mt-4 p-6 sm:p-10 lg:p-14";
const TITLE = "text-4xl leading-none font-semibold tracking-[-0.04em] text-balance md:text-5xl";

export default async function Home() {
  const [username, showcase] = await Promise.all([getBotUsername(), getShowcase()]);
  const scanning = missingConfig().length === 0;
  return (
    <MotionRoot>
    <DealsProvider>
      <Backdrop />
      <main className="mx-auto grid w-full max-w-none gap-3 overflow-x-clip p-3 md:gap-8 md:p-4">
        <section id="hero" className="relative isolate flex min-h-[calc(100vh-24px)] flex-col rounded-3xl p-5 sm:p-8 md:min-h-[calc(100vh-32px)] lg:px-14 lg:py-9">
          {/* Shtresë më vete, që xhami i kartës brenda të turbullojë sferat saktë. */}
          <div aria-hidden className="glass-panel absolute inset-0 -z-20" />
          <header className="relative z-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <Logo />
            <nav className="order-last flex w-full flex-wrap items-center justify-between gap-x-3 text-[0.9rem] font-medium sm:justify-center sm:gap-x-6 sm:text-base lg:order-none lg:w-auto lg:gap-9">
              {([["#si-funksionon", "nav.how"], ["#ofertat", "nav.live"], ["#cmimet", "nav.pricing"]] as const).map(([href, label]) => (
                <a key={href} href={href} className="inline-flex min-h-11 items-center whitespace-nowrap text-slate-700 hover:text-slate-900 hover:underline hover:underline-offset-8"><T k={label} /></a>
              ))}
              <Link href="/dashboard" className="inline-flex min-h-11 items-center text-slate-700 hover:text-slate-900 hover:underline hover:underline-offset-8"><T k="nav.dashboard" /></Link>
            </nav>
            <div className="flex items-center gap-2.5">
              <LanguageSwitcher />
              <TelegramLink username={username} fallback="nav.telegram" className="btn-primary min-h-11! px-5! text-sm"><T k="nav.telegram" /></TelegramLink>
            </div>
          </header>
          <div className="grid flex-1 items-center gap-16 pt-14 pb-8 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:pt-10">
            <div>
              <Enter>
                <p className="flex items-center gap-4 pl-2 font-medium text-emerald-900">
                  <span className="radar" aria-hidden />
                  <T k={scanning ? "hero.scanning" : "hero.connected"} />
                </p>
              </Enter>
              <Enter delay={0.1}>
                <h1 className="mt-7 max-w-[13ch] text-[clamp(2.9rem,6.3vw,7.25rem)] leading-[0.97] font-semibold tracking-[-0.05em] text-balance">
                  <T k="hero.title" />
                </h1>
              </Enter>
              <Enter delay={0.2}>
                <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-pretty text-slate-700 md:text-xl md:leading-relaxed">
                  <T k="hero.text" />
                </p>
              </Enter>
              <Enter delay={0.3} className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <TelegramLink username={username} className="btn-primary min-h-14! px-8! text-lg"><T k="hero.cta" /> <ArrowRight className="size-5" aria-hidden /></TelegramLink>
                <a href="#ofertat" className="btn-ghost min-h-14! px-8! text-lg"><T k="nav.live" /></a>
              </Enter>
            </div>
            <Enter glass delay={0.15} className="w-full max-w-xl justify-self-center lg:justify-self-end 2xl:mr-[5%] 2xl:max-w-[40rem]">
              <div className="relative isolate">
                <Blob className="-top-10 -right-8 w-44 md:-top-8 md:-right-12 md:w-64 2xl:-top-20 2xl:w-72" />
                <Blob className="-bottom-12 -left-8 w-40 md:-bottom-20 md:-left-24 md:w-64" />
                <Tilt><HeroAlert showcase={showcase} /></Tilt>
                <p className="chip float-a -top-7 left-3 lg:-left-6"><Radar className="size-4 text-blue-700" aria-hidden /><T k="hero.chip" /></p>
              </div>
            </Enter>
          </div>
        </section>

        <Reveal>
          <section id="ofertat" className={PANEL}>
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
              <h2 className={TITLE}><T k="feed.title" /></h2>
              <p className="text-lg text-slate-700"><T k="feed.text" /></p>
            </div>
            <LiveFeed />
          </section>
        </Reveal>

        <Reveal>
          <section id="si-funksionon" className={`${PANEL} grid gap-10 lg:grid-cols-[1fr_2.4fr] lg:gap-16`}>
            <h2 className={TITLE}><T k="nav.how" /></h2>
            <ol className="grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-slate-900/10">
              {(["1", "2", "3"] as const).map((n) => (
                <li key={n} className="md:px-8 md:first:pl-0 md:last:pr-0">
                  <span className="text-5xl font-semibold tracking-tight text-blue-700 tabular-nums">{n}</span>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight"><T k={`how.${n}.title`} /></h3>
                  <p className="mt-2 leading-relaxed text-pretty text-slate-700"><T k={`how.${n}.text`} /></p>
                </li>
              ))}
            </ol>
          </section>
        </Reveal>

        <section id="cmimet" className="grid scroll-mt-4 gap-3 md:grid-cols-2 md:gap-8 xl:grid-cols-[1fr_1.1fr_1.1fr]">
          <Reveal className="md:col-span-2 xl:col-span-1">
            <div className="glass-panel flex h-full flex-col justify-between gap-6 p-6 sm:p-10">
              <h2 className={TITLE}><T k="nav.pricing" /></h2>
              <p className="max-w-[22ch] text-2xl leading-snug font-medium tracking-tight text-balance text-slate-700"><T k="price.text" /></p>
            </div>
          </Reveal>
          {PLANS.map((p, i) => (
            <Reveal key={p.key} delay={0.08 * (i + 1)}>
              <article className={`glass-panel relative flex h-full flex-col p-6 sm:p-10 ${p.key === "pro" ? "outline-2 -outline-offset-2 outline-blue-600" : ""}`}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold tracking-tight">{p.name}</h3>
                  {p.key === "pro" && <p className="rounded-full bg-blue-600 px-3.5 py-1.5 text-sm font-semibold text-white"><T k="price.badge" /></p>}
                </div>
                <p className="mt-5 text-7xl font-semibold tracking-[-0.02em]">{p.price}€ <span className="text-base font-normal tracking-normal text-slate-700"><T k="price.period" /></span></p>
                <p className="mt-4 text-slate-700"><T k={`price.${p.key}`} /></p>
                <ul className="my-8 space-y-3 text-slate-700">
                  {(["price.f1", "price.f2", "price.f3"] as const).map((f) => (
                    <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-5 shrink-0 text-blue-700" aria-hidden /><T k={f} v={{ n: p.filters }} /></li>
                  ))}
                </ul>
                <TelegramLink username={username} start={`plan_${p.key}`} className={`mt-auto min-h-14! text-lg ${p.key === "pro" ? "btn-primary" : "btn-ghost"}`}><T k="price.choose" v={{ x: p.name }} /></TelegramLink>
              </article>
            </Reveal>
          ))}
        </section>

        <div className="grid gap-3 md:gap-8 xl:grid-cols-2">
          <Reveal>
            <section id="dogana" className={`${PANEL} h-full`}>
              <h2 className={TITLE}><T k="calc.title" /></h2>
              <p className="mt-3 text-lg text-slate-700"><T k="calc.text" /></p>
              <CustomsCalculator />
            </section>
          </Reveal>
          <Reveal delay={0.08}>
            <section id="pyetje" className={`${PANEL} h-full`}>
              <h2 className={TITLE}><T k="faq.title" /></h2>
              <dl className="mt-6 divide-y divide-slate-900/10">
                {FAQ.map((n) => (
                  <div key={n} className="py-4 last:pb-0">
                    <dt className="text-lg font-semibold tracking-tight"><T k={`faq.${n}.q`} /></dt>
                    <dd className="mt-1.5 leading-relaxed text-pretty text-slate-700"><T k={`faq.${n}.a`} /></dd>
                  </div>
                ))}
              </dl>
            </section>
          </Reveal>
        </div>

        <Footer username={username} />
      </main>
    </DealsProvider>
    </MotionRoot>
  );
}
