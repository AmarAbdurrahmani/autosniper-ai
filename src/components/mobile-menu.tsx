"use client";

import { AnimatePresence, m } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Key } from "@/lib/translations";
import { useT } from "./language";
import { TelegramLink } from "./telegram-link";

/** Menuja e telefonit. Paneli hapet poshtë header-it, prandaj header-i duhet të jetë `relative`. */
export function MobileMenu({ links, username }: { links: ReadonlyArray<readonly [href: string, label: Key]>; username: string | null }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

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
    <div ref={ref} className="lg:hidden">
      <button ref={button} type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label={t("nav.menu")} onClick={() => setOpen((o) => !o)} className="btn-ghost size-11 min-h-11! px-0!">
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full z-40 mt-3 rounded-3xl border border-white/90 bg-white/80 p-3 shadow-[0_25px_60px_-15px_rgba(30,64,175,0.35)] backdrop-blur-3xl"
          >
            <nav className="divide-y divide-slate-900/10">
              {links.map(([href, label]) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-13 items-center rounded-xl px-3 text-lg font-medium text-slate-900 active:bg-white/70">{t(label)}</Link>
              ))}
            </nav>
            <TelegramLink username={username} fallback="nav.telegram" className="btn-primary mt-3 min-h-14! w-full bg-blue-600! text-lg shadow-blue-600/30! hover:bg-blue-700!">{t("nav.telegram")}</TelegramLink>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
