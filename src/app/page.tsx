import { ArrowRight, Radar } from "lucide-react";
import { Backdrop } from "@/components/backdrop";
import { Blob } from "@/components/blob";
import { DealsProvider, HeroAlert, LiveFeed } from "@/components/live-deals";
import { TelegramLink } from "@/components/telegram-link";
import { CustomsCalculator } from "@/components/customs";
import { FaqAccordion } from "@/components/faq";
import { Footer } from "@/components/footer";
import { T } from "@/components/language";
import { Enter, MotionRoot, Reveal, Tilt } from "@/components/motion";
import { SiteHeader } from "@/components/site-header";
import { Pricing } from "@/components/pricing";
import { getBotUsername } from "@/lib/bot";
import { getShowcase } from "@/lib/showcase";
import { missingConfig } from "@/lib/sniper";

export const revalidate = 3600;

const PANEL = "glass-panel scroll-mt-24 p-6 sm:p-10 lg:p-14";
const TITLE = "text-4xl leading-none font-semibold tracking-[-0.04em] text-balance md:text-5xl";

export default async function Home() {
  const [username, showcase] = await Promise.all([getBotUsername(), getShowcase()]);
  const scanning = missingConfig().length === 0;
  return (
    <MotionRoot>
    <DealsProvider>
      <Backdrop />
      <SiteHeader username={username} />
      <main className="mx-auto grid w-full grid-cols-1 max-w-none gap-3 overflow-x-clip p-3 md:gap-8 md:p-4">
        <section id="hero" className="relative isolate flex min-h-[calc(100vh-100px)] scroll-mt-24 flex-col rounded-3xl p-4 sm:p-8 md:min-h-[calc(100vh-116px)] lg:px-14 lg:py-6">
          {/* Shtresë më vete, që xhami i kartës brenda të turbullojë sferat saktë. */}
          <div aria-hidden className="glass-panel absolute inset-0 -z-20" />
          <div className="grid flex-1 grid-cols-1 items-center gap-16 pt-14 pb-8 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:pt-8">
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
          <section id="ofertat" className="glass-panel scroll-mt-24 p-5 sm:p-8 lg:p-10">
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

        <section id="cmimet" className="grid scroll-mt-24 grid-cols-1 gap-3 md:grid-cols-2 md:gap-8 xl:grid-cols-[1fr_1.1fr_1.1fr] xl:grid-rows-[auto_1fr]">
          <Reveal className="md:col-span-2 xl:col-span-1 xl:row-span-2">
            <div className="glass-panel flex h-full flex-col justify-between gap-6 p-6 sm:p-10">
              <h2 className={TITLE}><T k="nav.pricing" /></h2>
              <p className="max-w-[22ch] text-2xl leading-snug font-medium tracking-tight text-balance text-slate-700"><T k="price.text" /></p>
            </div>
          </Reveal>
          <Pricing username={username} />
        </section>

        <div className="grid grid-cols-1 gap-3 md:gap-8 xl:grid-cols-2">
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
              <FaqAccordion />
            </section>
          </Reveal>
        </div>

        <Footer username={username} />
      </main>
    </DealsProvider>
    </MotionRoot>
  );
}
