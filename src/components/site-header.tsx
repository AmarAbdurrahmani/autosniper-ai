"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { LanguageSwitcher, T } from "./language";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { TelegramLink } from "./telegram-link";

const NAV = [["#si-funksionon", "nav.how"], ["#ofertat", "nav.live"], ["#cmimet", "nav.pricing"], ["/dashboard", "nav.dashboard"]] as const;

function subscribe(listener: () => void) {
  window.addEventListener("scroll", listener, { passive: true });
  return () => window.removeEventListener("scroll", listener);
}

/** Header-i që rri gjithmonë në krye; pas 20 px scroll xhami bëhet më i fortë. */
export function SiteHeader({ username }: { username: string | null }) {
  const scrolled = useSyncExternalStore(subscribe, () => window.scrollY > 20, () => false);
  return (
    <header className="sticky top-3 isolate z-50 mx-3 mt-3 flex min-h-16 items-center justify-between gap-x-2 px-3 py-2.5 md:mx-4 md:mt-4 md:px-5">
      {/* Xhami është shtresë më vete, që menuja e hapur të turbullojë faqen poshtë saj. */}
      <div aria-hidden className={`absolute inset-0 -z-10 rounded-3xl border border-white/90 backdrop-blur-2xl transition duration-300 ${scrolled ? "bg-white/80 shadow-lg shadow-blue-900/5" : "bg-white/55"}`} />
      <Link href="#hero" className="rounded-xl"><Logo className="text-lg max-[359px]:text-base md:text-2xl" /></Link>
      <nav className="hidden items-center gap-x-6 text-sm font-medium lg:flex xl:gap-x-9 xl:text-base">
        {NAV.map(([href, label]) => (
          <Link key={href} href={href} className="inline-flex min-h-11 items-center whitespace-nowrap text-slate-700 hover:text-slate-900 hover:underline hover:underline-offset-8"><T k={label} /></Link>
        ))}
      </nav>
      <div className="flex items-center gap-2 md:gap-2.5">
        <LanguageSwitcher />
        <TelegramLink username={username} fallback="nav.telegram" className="btn-primary hidden min-h-11! px-5! text-sm whitespace-nowrap md:inline-flex"><T k="nav.telegram" /></TelegramLink>
        <MobileMenu links={NAV} username={username} />
      </div>
    </header>
  );
}
