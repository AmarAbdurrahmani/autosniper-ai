import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Sekretet e brendshme nxirren nga token-i i botit, që të mos duhen variabla shtesë. */
export function deriveSecret(purpose: "webhook" | "session" | "code"): string {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN mungon");
  return createHmac("sha256", token).update(purpose).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}
