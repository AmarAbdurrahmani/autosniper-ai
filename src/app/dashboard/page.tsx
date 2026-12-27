import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import { FilterManager, LoginForm } from "@/components/dashboard";
import { getBotUsername } from "@/lib/bot";
import { FILTER_LIMITS } from "@/lib/catalog";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Paneli | AutoSniper AI", robots: { index: false } };

export default async function DashboardPage() {
  const user = await currentUser();
  return (
    <>
      <Backdrop />
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <Link href="/" className="mb-10 inline-flex min-h-11 items-center gap-2 text-sm text-slate-200 hover:text-white"><ArrowLeft className="size-4" aria-hidden />AutoSniper AI</Link>
        {user ? (
          <FilterManager
            filters={user.filters.map(({ id, brand, model, minYear, maxPrice, country }) => ({ id, brand, model, minYear, maxPrice, country }))}
            limit={FILTER_LIMITS[user.plan]}
            plan={user.plan}
            accessUntil={new Intl.DateTimeFormat("sq-AL", { dateStyle: "medium", timeZone: "Europe/Belgrade" }).format(user.trialEndsAt)}
            expired={!user.isActive || user.trialEndsAt < new Date()}
          />
        ) : (
          <LoginForm username={await getBotUsername()} />
        )}
      </main>
    </>
  );
}
