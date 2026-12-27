import "server-only";
import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./prisma";
import { deriveSecret, safeEqual } from "./secrets";

const COOKIE = "autosniper_session";
const MAX_AGE = 7 * 24 * 3600;

const sign = (payload: string) => createHmac("sha256", deriveSecret("session")).update(payload).digest("hex");

export async function startSession(telegramId: string) {
  const payload = `${telegramId}.${Math.floor(Date.now() / 1000) + MAX_AGE}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw || !process.env.TELEGRAM_BOT_TOKEN) return null;
  const [telegramId, expires, signature] = raw.split(".");
  if (!signature || !safeEqual(signature, sign(`${telegramId}.${expires}`))) return null;
  if (Number(expires) * 1000 < Date.now()) return null;
  return db().user.findUnique({ where: { telegramId }, include: { filters: { orderBy: { createdAt: "desc" } } } });
}
