import { safeEqual } from "@/lib/secrets";
import { missingConfig, runSniper } from "@/lib/sniper";

export const maxDuration = 120;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !safeEqual(request.headers.get("authorization") ?? "", `Bearer ${secret}`)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const missing = missingConfig();
  if (missing.length) return Response.json({ error: "Mungojnë variablat", missing }, { status: 503 });
  try {
    const result = await runSniper();
    console.log("[sniper]", JSON.stringify(result));
    // Nëse çdo kërkesë dështoi, cron-i duhet të duket si i dështuar.
    return Response.json(result, { status: result.scanned === 0 && result.errors.length ? 502 : 200 });
  } catch (error) {
    console.error("[sniper]", error);
    return Response.json({ error: "Skanimi dështoi" }, { status: 500 });
  }
}
