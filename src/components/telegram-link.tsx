import type { ReactNode } from "react";

/** Pa bot të konfiguruar nuk shfaqet një link që nuk të çon askund. */
export function TelegramLink({ username, start, fallback = "Boti hapet së shpejti", className, children }: {
  username: string | null;
  start?: string;
  fallback?: string;
  className: string;
  children: ReactNode;
}) {
  if (!username) return <button type="button" disabled className={className} title="Boti hapet së shpejti">{fallback}</button>;
  const href = `https://t.me/${username}${start ? `?start=${start}` : ""}`;
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
}
