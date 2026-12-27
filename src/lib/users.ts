import { createHmac, randomInt } from "node:crypto";
import { z } from "zod";
import { COUNTRIES, FILTER_LIMITS, PRICES, YEARS, findBrand } from "./catalog";
import { db } from "./prisma";
import { deriveSecret } from "./secrets";

export const DAY_MS = 86_400_000;
export const TRIAL_DAYS = 3;
const CODE_TTL_MS = 10 * 60_000;

export const filterInput = z
  .object({
    brand: z.string(),
    model: z.string(),
    minYear: z.number().refine((y) => (YEARS as readonly number[]).includes(y)),
    maxPrice: z.number().refine((p) => (PRICES as readonly number[]).includes(p)),
    country: z.enum(COUNTRIES.map((c) => c.code)),
  })
  .refine((f) => {
    const brand = findBrand(f.brand);
    return brand && (!f.model || brand.models.some(([slug]) => slug === f.model));
  });
export type FilterInput = z.infer<typeof filterInput>;

/** Regjistron përdoruesin; provën 3-ditore e merr vetëm herën e parë. */
export function registerUser(telegramId: string, username: string | null) {
  return db().user.upsert({
    where: { telegramId },
    create: { telegramId, username, trialEndsAt: new Date(Date.now() + TRIAL_DAYS * DAY_MS) },
    update: { username, isActive: true },
  });
}

export type AddFilterResult = "ok" | "limit" | "duplicate";

export async function addFilter(user: { id: string; plan: keyof typeof FILTER_LIMITS }, input: FilterInput): Promise<AddFilterResult> {
  return db().$transaction(async (tx) => {
    // Kyç rreshtin e përdoruesit, që dy klikime paralele të mos e kalojnë limitin.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${user.id} FOR UPDATE`;
    const existing = await tx.filter.findMany({ where: { userId: user.id } });
    const same = (f: (typeof existing)[number]) =>
      f.brand === input.brand && f.model === input.model && f.minYear === input.minYear &&
      f.maxPrice === input.maxPrice && f.country === input.country;
    if (existing.some(same)) return "duplicate";
    if (existing.length >= FILTER_LIMITS[user.plan]) return "limit";
    await tx.filter.create({ data: { ...input, userId: user.id } });
    return "ok";
  });
}

export async function deleteFilter(userId: string, filterId: string): Promise<boolean> {
  const { count } = await db().filter.deleteMany({ where: { id: filterId, userId } });
  return count > 0;
}

const hashCode = (telegramId: string, code: string) =>
  createHmac("sha256", deriveSecret("code")).update(`${telegramId}:${code}`).digest("hex");

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export async function issueLoginCode(telegramId: string): Promise<string> {
  const code = Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  await db().user.update({
    where: { telegramId },
    data: { loginCodeHash: hashCode(telegramId, code), loginCodeExpiresAt: new Date(Date.now() + CODE_TTL_MS) },
  });
  return code;
}

/** Kodi vlen një herë: fshihet në të njëjtin query që e verifikon. */
export async function consumeLoginCode(telegramId: string, code: string): Promise<boolean> {
  const { count } = await db().user.updateMany({
    where: {
      telegramId,
      loginCodeHash: hashCode(telegramId, code.trim().toUpperCase()),
      loginCodeExpiresAt: { gt: new Date() },
    },
    data: { loginCodeHash: null, loginCodeExpiresAt: null },
  });
  return count === 1;
}
