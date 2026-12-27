import { GrammyError, InlineKeyboard, type Api } from "grammy";
import type { Filter, SeenCar, User } from "@/generated/prisma/client";
import { MARKET_NAMES, countryOf, titleMatches } from "./catalog";
import { escapeHtml, num } from "./format";
import { landedSaving } from "./pricing";
import { db } from "./prisma";
import { DAY_MS, type FilterInput } from "./users";

type AlertFilter = Pick<Filter, "country">;

/** Sa oferta të gjetura më parë dërgohen kur ruhet një filtër i ri. */
const INSTANT_DEALS = 3;
/** Shpalljet më të vjetra zakonisht janë shitur. */
const INSTANT_MAX_AGE_DAYS = 3;

function alertText(car: SeenCar, filter: AlertFilter): string {
  const imported = landedSaving(car.priceEur, car.priceEur + car.profitEur, car.year, car.market, filter.country);
  const discount = Math.round((1 - car.priceChf / car.marketPriceChf) * 100);
  const country = countryOf(filter.country)!;
  return [
    `🎯 <b>${escapeHtml(car.title.slice(0, 200))}</b>`,
    `📍 ${MARKET_NAMES[car.market] ?? car.market} • ${num(car.km)} km`,
    "",
    `💶 <b>${num(car.priceEur)} €</b> (${num(car.priceChf)} CHF)`,
    `📉 ${discount}% nën treg: −${num(car.marketPriceChf - car.priceChf)} CHF / ${num(car.profitEur)} €`,
    imported.taxesEur
      ? `${country.flag} Dogana e vlerësuar: ~${num(imported.taxesEur)} € • totali ~${num(imported.totalEur)} €`
      : `${country.flag} Pa taksa importi`,
    `💰 Kursim pas doganës: <b>+${num(imported.savingEur)} €</b>`,
    `🤖 Vlerësimi AI: <b>${car.dealScore}/100</b>${car.freshMfk ? " • ✅ kontroll teknik i ri" : ""}`,
    "",
    escapeHtml(car.summary.slice(0, 400)),
  ].join("\n");
}

export async function sendAlert(api: Api, user: User, filter: AlertFilter, car: SeenCar): Promise<boolean> {
  const options = {
    parse_mode: "HTML" as const,
    reply_markup: new InlineKeyboard().url("Hap shpalljen", car.url).row().text("Filtrat e mi", "filters"),
  };
  const text = alertText(car, filter);
  try {
    if (car.imageUrl) {
      try {
        await api.sendPhoto(user.telegramId, car.imageUrl, { caption: text, ...options });
        return true;
      } catch (error) {
        // 400 = Telegram nuk e shkarkoi dot foton; dërgohet vetëm teksti.
        if (!(error instanceof GrammyError) || error.error_code !== 400) throw error;
      }
    }
    await api.sendMessage(user.telegramId, text, options);
    return true;
  } catch (error) {
    if (error instanceof GrammyError && error.error_code === 403) {
      // Përdoruesi e bllokoi botin; /start e riaktivizon.
      await db().user.update({ where: { id: user.id }, data: { isActive: false } });
    } else {
      console.error("[alerts] Alarmi nuk u dërgua:", error instanceof Error ? error.message : error);
    }
    return false;
  }
}

/** Pas ruajtjes së filtrit: ofertat e fundit nga baza jonë, pa kërkesa shtesë te usedcarapi. */
export async function sendMatches(api: Api, user: User, filter: FilterInput): Promise<void> {
  try {
    const recent = await db().seenCar.findMany({
      where: {
        isDeal: true,
        year: { gte: filter.minYear },
        priceEur: { lte: filter.maxPrice },
        createdAt: { gte: new Date(Date.now() - INSTANT_MAX_AGE_DAYS * DAY_MS) },
      },
      orderBy: { createdAt: "desc" },
    });
    const cars = recent.filter((car) => titleMatches(car.title, filter.brand, filter.model)).slice(0, INSTANT_DEALS);
    await api.sendMessage(
      user.telegramId,
      cars.length
        ? "Këto janë ofertat e fundit që i përshtaten filtrit tënd. Kontrollo nëse janë ende në shitje. Për ofertat e reja të njoftoj vetë."
        : "Tani nuk kam asnjë ofertë për këtë filtër. Të njoftoj sapo të gjej një; tregjet kontrollohen disa herë në ditë.",
    );
    for (const car of cars) if (!(await sendAlert(api, user, filter, car))) break;
  } catch (error) {
    console.error("[alerts] Ofertat e filtrit nuk u dërguan:", error instanceof Error ? error.message : error);
  }
}
