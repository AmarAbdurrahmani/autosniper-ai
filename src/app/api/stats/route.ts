import { db } from "@/lib/prisma";
import type { Deal } from "@/lib/stats";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cars = await db().seenCar.findMany({ where: { isDeal: true }, orderBy: { createdAt: "desc" }, take: 5 });
    const deals: Deal[] = cars.map((c) => ({
      id: c.id, title: c.title, market: c.market, year: c.year, km: c.km, imageUrl: c.imageUrl,
      priceEur: c.priceEur, priceChf: c.priceChf, marketPriceChf: c.marketPriceChf, profitEur: c.profitEur,
      dealScore: c.dealScore, freshMfk: c.freshMfk, summary: c.summary, url: c.url,
      createdAt: c.createdAt.toISOString(),
    }));
    return Response.json({ deals }, { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=60" } });
  } catch (error) {
    console.error("[stats]", error);
    return Response.json({ error: "Ofertat nuk u ngarkuan" }, { status: 500 });
  }
}
