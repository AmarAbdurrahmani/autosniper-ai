import { MARKET_NAMES, findBrand } from "@/lib/catalog";
import { db } from "@/lib/prisma";
import type { Deal } from "@/lib/stats";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const market = params.get("market");
  const brand = params.get("brand");
  if ((market && !(market in MARKET_NAMES)) || (brand && !findBrand(brand))) return Response.json({ deals: [] });
  try {
    const cars = await db().seenCar.findMany({ where: { isDeal: true, ...(market && { market }), ...(brand && { title: { contains: brand, mode: "insensitive" as const } }) }, orderBy: { createdAt: "desc" }, take: 8 });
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
