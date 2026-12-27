import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import { FilterManager, LoginForm } from "@/components/dashboard";
import { LanguageSwitcher } from "@/components/language";
import { Logo } from "@/components/logo";
import { getBotUsername } from "@/lib/bot";
import { FILTER_LIMITS } from "@/lib/catalog";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Paneli | AutoSniper AI", robots: { index: false }, alternates: { canonical: "/dashboard" } };

export default async function DashboardPage() {
  const user = await currentUser();
  return (
    <>
      <Backdrop />
      <main className="mx-auto w-full max-w-6xl px-3 py-3 md:px-4 md:py-4">
        <div className="glass relative z-20 mb-6 flex items-center justify-between gap-3 rounded-3xl py-2.5 pr-2.5 pl-4">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-slate-700 hover:text-slate-900"><ArrowLeft className="size-4" aria-hidden /><Logo className="text-xl" /></Link>
        <LanguageSwitcher />
        </div>
        {user ? (
          <FilterManager
            filters={user.filters.map(({ id, brand, model, minYear, maxPrice, country }) => ({ id, brand, model, minYear, maxPrice, country }))}
            limit={FILTER_LIMITS[user.plan]}
            plan={user.plan}
            accessUntil={user.trialEndsAt.toISOString()}
            accessUntilSq={new Intl.DateTimeFormat("sq-AL", { dateStyle: "medium", timeZone: "Europe/Belgrade" }).format(user.trialEndsAt)}
            expired={!user.isActive || user.trialEndsAt < new Date()}
          />
        ) : (
          <LoginForm username={await getBotUsername()} />
        )}
      </main>
    </>
  );
}
