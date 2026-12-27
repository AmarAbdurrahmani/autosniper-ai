"use client";

import type { ReactNode } from "react";
import type { Key } from "@/lib/translations";
import { useT } from "./language";

/** Pa bot të konfiguruar nuk shfaqet një link që nuk të çon askund. */
export function TelegramLink({ username, start, fallback = "bot.soon", className, children }: {
  username: string | null;
  start?: string;
  fallback?: Key;
  className: string;
  children: ReactNode;
}) {
  const { t } = useT();
  if (!username) return <button type="button" disabled className={className} title={t("bot.soon")}>{t(fallback)}</button>;
  const href = `https://t.me/${username}${start ? `?start=${start}` : ""}`;
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
}
