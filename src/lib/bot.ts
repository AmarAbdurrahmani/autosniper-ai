import { Bot, InlineKeyboard, type Context } from "grammy";
import { after } from "next/server";
import type { Plan, User } from "@/generated/prisma/client";
import { sendMatches } from "./alerts";
import { CATALOG, COUNTRIES, FILTER_LIMITS, PLAN_PRICES, PRICES, YEARLY_PAID_MONTHS, YEARS, countryOf, findBrand, modelName } from "./catalog";
import { escapeHtml, num } from "./format";
import { db } from "./prisma";
import { DAY_MS, TRIAL_DAYS, addFilter, deleteFilter, filterInput, issueLoginCode, registerUser } from "./users";

const PLANS = {
  starter: { plan: "STARTER", price: PLAN_PRICES.starter, days: 30, period: "30 ditë" },
  pro: { plan: "PRO", price: PLAN_PRICES.pro, days: 30, period: "30 ditë" },
  starter_yearly: { plan: "STARTER", price: PLAN_PRICES.starter * YEARLY_PAID_MONTHS, days: 365, period: "vit" },
  pro_yearly: { plan: "PRO", price: PLAN_PRICES.pro * YEARLY_PAID_MONTHS, days: 365, period: "vit" },
} as const;
type PlanKey = keyof typeof PLANS;
const isPlanKey = (key: string): key is PlanKey => Object.hasOwn(PLANS, key);

export const hasAccess = (u: Pick<User, "isActive" | "trialEndsAt">) => u.isActive && u.trialEndsAt > new Date();

const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("sq-AL", { dateStyle: "medium", timeStyle: "short", hourCycle: "h23", timeZone: "Europe/Belgrade" }).format(d);

function plansKeyboard() {
  const label = (name: string, key: PlanKey) => [`${name} ${PLANS[key].price}€ / ${PLANS[key].period}`, `plan:${key}`] as const;
  return new InlineKeyboard()
    .text(...label("Starter", "starter")).text(...label("Pro", "pro")).row()
    .text(...label("Starter", "starter_yearly")).text(...label("Pro", "pro_yearly"));
}

// Gjendja e menusë mbahet në callback_data (max 64 byte), sepse funksionet serverless nuk kanë memorie.
function brandMenu() {
  const kb = new InlineKeyboard();
  CATALOG.forEach((b, i) => {
    kb.text(b.name, `a:${b.slug}`);
    if (i % 2) kb.row();
  });
  return kb;
}

function stepMenu(parts: string[]): { text: string; keyboard: InlineKeyboard } | null {
  const [brandSlug, model, year, price] = parts;
  const brand = brandSlug ? findBrand(brandSlug) : undefined;
  if (!brand) return { text: "Zgjidh <b>markën</b>:", keyboard: brandMenu() };

  const kb = new InlineKeyboard();
  const here = `a:${parts.join(":")}`;
  const back = `a:${parts.slice(0, -1).join(":")}`;
  const grid = (items: Array<[label: string, value: string]>, columns: number) => {
    items.forEach(([label, value], i) => {
      kb.text(label, `${here}:${value}`);
      if ((i + 1) % columns === 0) kb.row();
    });
    kb.row().text("‹ Kthehu", back);
  };

  let text = `<b>${brand.name}</b>`;
  if (!model) {
    grid([["Të gjitha modelet", "*"], ...brand.models.map(([s, n]): [string, string] => [n, s])], 2);
    return { text: `${text}\nZgjidh <b>modelin</b>:`, keyboard: kb };
  }
  text += ` ${modelName(brand.slug, model === "*" ? "" : model)}`;
  if (!year) {
    grid(YEARS.map((y) => [`nga ${y}`, String(y)]), 3);
    return { text: `${text}\nViti <b>minimal</b>:`, keyboard: kb };
  }
  text += ` • nga ${year}`;
  if (!price) {
    grid(PRICES.map((p) => [`${num(p)} €`, String(p)]), 3);
    return { text: `${text}\nÇmimi <b>maksimal</b> i shpalljes:`, keyboard: kb };
  }
  if (parts.length > 4) return null;
  grid(COUNTRIES.map((c) => [`${c.flag} ${c.name}`, c.code]), 3);
  return { text: `${text} • deri ${num(Number(price))} €\nKu do ta <b>regjistrosh</b> veturën? (për doganën)`, keyboard: kb };
}

async function requireUser(ctx: Context) {
  return db().user.findUnique({ where: { telegramId: String(ctx.from!.id) } });
}

async function showFilters(ctx: Context, userId: string, edit = false) {
  const filters = await db().filter.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
  const kb = new InlineKeyboard();
  filters.forEach((f, i) => kb.text(`🗑 Fshi ${i + 1}`, `d:${f.id}`).row());
  kb.text("➕ Shto filtër", "a:");
  const lines = filters.map(
    (f, i) =>
      `${i + 1}. <b>${findBrand(f.brand)?.name ?? f.brand} ${modelName(f.brand, f.model)}</b>\n` +
      `    nga ${f.minYear} • deri ${num(f.maxPrice)} € • ${countryOf(f.country)?.name}`,
  );
  const text = lines.length ? `<b>Filtrat e tu</b>\n\n${lines.join("\n")}` : "Nuk ke ende asnjë filtër.";
  const options = { parse_mode: "HTML", reply_markup: kb } as const;
  await (edit ? ctx.editMessageText(text, options) : ctx.reply(text, options));
}

async function requestPlan(ctx: Context, key: PlanKey) {
  const { plan, price, days, period } = PLANS[key];
  const admin = process.env.ADMIN_ID;
  const id = String(ctx.from!.id);
  if (!admin) {
    await ctx.reply("Aktivizimi i planeve nuk është hapur ende. Provo përsëri më vonë.");
    return;
  }
  const who = ctx.from!.username ? `@${ctx.from!.username}` : ctx.from!.first_name;
  // Dështon p.sh. kur admini nuk e ka nisur ende botin; klienti duhet ta dijë që kërkesa nuk shkoi.
  const sent = await ctx.api.sendMessage(
    admin,
    `Kërkesë për planin <b>${plan}</b> (${price}€ / ${period})\nPërdoruesi: ${escapeHtml(who)}\n\n<code>/activate ${id} ${days} ${plan}</code>`,
    { parse_mode: "HTML" },
  ).then(() => true, (error) => {
    console.error("[plan] Admini nuk u njoftua:", error instanceof Error ? error.message : error);
    return false;
  });
  if (!sent) {
    await ctx.reply("Kërkesa për planin nuk u dërgua. Provo përsëri pas pak.");
    return;
  }
  await ctx.reply(`Kërkesa për planin ${plan} (${price}€ / ${period}) u dërgua. Do të të kontaktojmë këtu për pagesën.`);
}

function mainMenu(user: User) {
  return new InlineKeyboard()
    .text("➕ Shto Filtër", "a:").text("📋 Filtrat e Mi", "filters").row()
    .text(user.plan === "TRIAL" ? `📊 Statusi / ${TRIAL_DAYS} Ditë Falas` : "📊 Statusi", "status");
}

const planLabel = (user: User) => (user.plan === "TRIAL" ? `Prova ${TRIAL_DAYS}-ditore` : `Plani ${user.plan}`);

async function showWelcome(ctx: Context, user: User) {
  if (!hasAccess(user)) {
    await ctx.reply("Qasja jote ka përfunduar. Zgjidh një plan për të vazhduar me alarmet.", { reply_markup: plansKeyboard() });
    return;
  }
  await ctx.reply(
    `<b>Mirë se vjen në AutoRadar AI</b>\n\n` +
      `${planLabel(user)} vlen deri më ${formatDate(user.trialEndsAt)}.\n\n` +
      `Shto një filtër dhe të njoftoj sapo të gjej një veturë të paktën 12% nën treg.\n\n` +
      `/addfilter shto filtër\n/myfilters shiko ose fshi filtrat\n/code kodi për panelin web`,
    { parse_mode: "HTML", reply_markup: mainMenu(user) },
  );
}

async function showStatus(ctx: Context, user: User) {
  const used = await db().filter.count({ where: { userId: user.id } });
  const active = hasAccess(user);
  await ctx.reply(
    `<b>Statusi yt</b>\n\n${planLabel(user)}: ${active ? "aktiv deri më" : "përfundoi më"} ${formatDate(user.trialEndsAt)}\n` +
      `Filtra: ${used} nga ${FILTER_LIMITS[user.plan]}` +
      (user.plan === "PRO" ? "" : `\n\nStarter lejon ${FILTER_LIMITS.STARTER} filtra, Pro ${FILTER_LIMITS.PRO}.`),
    { parse_mode: "HTML", reply_markup: user.plan === "PRO" && active ? mainMenu(user) : plansKeyboard() },
  );
}

function createBot(token: string) {
  const bot = new Bot(token, {
    // Opsionale: server lokal i Bot API-së (përdoret edhe në teste).
    client: process.env.TELEGRAM_API_ROOT ? { apiRoot: process.env.TELEGRAM_API_ROOT } : undefined,
  });
  // Filtrat dhe kodet janë personale, prandaj boti punon vetëm në biseda private.
  const pm = bot.chatType("private");

  pm.command("start", async (ctx) => {
    const user = await registerUser(String(ctx.from.id), ctx.from.username ?? null);
    const wanted = ctx.match.toLowerCase().replace(/^plan_/, "");
    if (isPlanKey(wanted)) {
      await requestPlan(ctx, wanted);
      // Klienti me qasje i vendos filtrat menjëherë; të tjerët presin aktivizimin e planit.
      if (!hasAccess(user)) return;
    }
    await showWelcome(ctx, user);
  });

  pm.command("addfilter", async (ctx) => {
    const user = await requireUser(ctx);
    if (!user) return void (await ctx.reply("Shtyp /start për t'u regjistruar."));
    if (!hasAccess(user)) {
      return void (await ctx.reply("Qasja jote ka përfunduar. Zgjidh një plan:", { reply_markup: plansKeyboard() }));
    }
    const menu = stepMenu([])!;
    await ctx.reply(menu.text, { parse_mode: "HTML", reply_markup: menu.keyboard });
  });

  pm.command("myfilters", async (ctx) => {
    const user = await requireUser(ctx);
    if (!user) return void (await ctx.reply("Shtyp /start për t'u regjistruar."));
    await showFilters(ctx, user.id);
  });

  pm.command("code", async (ctx) => {
    const user = await requireUser(ctx);
    if (!user) return void (await ctx.reply("Shtyp /start për t'u regjistruar."));
    const code = await issueLoginCode(user.telegramId);
    await ctx.reply(
      `Telegram ID: <code>${user.telegramId}</code>\nKodi: <code>${code}</code>\n\nVlen 10 minuta dhe vetëm një herë. Mos ia jep askujt.`,
      { parse_mode: "HTML" },
    );
  });

  pm.command("activate", async (ctx) => {
    if (!process.env.ADMIN_ID || String(ctx.from.id) !== process.env.ADMIN_ID) return;
    const [telegramId = "", daysRaw = "", planRaw = "STARTER"] = ctx.match.trim().split(/\s+/);
    const days = Number(daysRaw);
    const plan = planRaw.toUpperCase();
    if (!/^\d+$/.test(telegramId) || !Number.isInteger(days) || days < 1 || days > 3650 || !["STARTER", "PRO"].includes(plan)) {
      return void (await ctx.reply("Përdorimi: /activate <telegramId> <ditë> [STARTER|PRO]"));
    }
    const user = await db().user.findUnique({ where: { telegramId } });
    if (!user) return void (await ctx.reply("Ky përdorues nuk e ka nisur ende botin."));
    // Ditët shtohen mbi qasjen e mbetur, nëse ka.
    const from = Math.max(Date.now(), user.trialEndsAt.getTime());
    const updated = await db().user.update({
      where: { telegramId },
      data: { plan: plan as Plan, isActive: true, trialEndsAt: new Date(from + days * DAY_MS) },
    });
    await ctx.reply(`✅ ${telegramId}: ${plan} deri më ${formatDate(updated.trialEndsAt)}`);
    await ctx.api
      .sendMessage(telegramId, `✅ Plani ${plan} u aktivizua deri më ${formatDate(updated.trialEndsAt)}.`)
      .catch(() => ctx.reply("Përdoruesi nuk u njoftua (mund ta ketë bllokuar botin)."));
  });

  pm.callbackQuery(/^plan:((?:starter|pro)(?:_yearly)?)$/, async (ctx) => {
    await ctx.answerCallbackQuery();
    await requestPlan(ctx, ctx.match[1] as PlanKey);
  });

  pm.callbackQuery(/^d:(.+)$/, async (ctx) => {
    const user = await requireUser(ctx);
    const deleted = user ? await deleteFilter(user.id, ctx.match[1]) : false;
    await ctx.answerCallbackQuery(deleted ? "Filtri u fshi" : "Filtri nuk ekziston më");
    if (deleted) await showFilters(ctx, user!.id, true);
  });

  pm.callbackQuery("status", async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = await requireUser(ctx);
    if (user) await showStatus(ctx, user);
  });

  pm.callbackQuery("filters", async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = await requireUser(ctx);
    if (user) await showFilters(ctx, user.id);
  });

  pm.callbackQuery(/^a:(.*)$/, async (ctx) => {
    const user = await requireUser(ctx);
    if (!user || !hasAccess(user)) {
      return void (await ctx.answerCallbackQuery({ text: "Nuk ke qasje aktive. Shtyp /start.", show_alert: true }));
    }
    const parts = ctx.match[1].split(":").filter(Boolean);
    const menu = stepMenu(parts);
    if (menu) {
      await ctx.answerCallbackQuery();
      await ctx.editMessageText(menu.text, { parse_mode: "HTML", reply_markup: menu.keyboard }).catch(() =>
        ctx.reply(menu.text, { parse_mode: "HTML", reply_markup: menu.keyboard }),
      );
      return;
    }
    const [brand, model, year, price, country] = parts;
    const input = filterInput.safeParse({
      brand, model: model === "*" ? "" : model, minYear: Number(year), maxPrice: Number(price), country,
    });
    if (!input.success) return void (await ctx.answerCallbackQuery("Zgjedhje e pavlefshme"));
    const result = await addFilter(user, input.data);
    if (result === "limit") {
      return void (await ctx.answerCallbackQuery({
        text: `Plani ${user.plan} lejon deri në ${FILTER_LIMITS[user.plan]} filtra. Fshi një me /myfilters.`,
        show_alert: true,
      }));
    }
    await ctx.answerCallbackQuery(result === "ok" ? "Filtri u ruajt ✅" : "Ky filtër ekziston tashmë");
    await showFilters(ctx, user.id, true);
    // Pas përgjigjes, që Telegram të mos e ridërgojë klikimin nëse fotot vonojnë.
    if (result === "ok") after(() => sendMatches(ctx.api, user, input.data));
  });

  return bot;
}

let instance: Bot | undefined;
export function getBot(): Bot {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN mungon");
  return (instance ??= createBot(token));
}

/** Emri i botit për linkun t.me; null derisa boti të konfigurohet. */
export async function getBotUsername(): Promise<string | null> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  try {
    const root = process.env.TELEGRAM_API_ROOT ?? "https://api.telegram.org";
    const res = await fetch(`${root}/bot${token}/getMe`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5_000) });
    const json = await res.json();
    return json.ok ? String(json.result.username) : null;
  } catch {
    console.error("[telegram] getMe dështoi");
    return null;
  }
}
