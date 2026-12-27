import { after } from "next/server";
import { safeEqual } from "@/lib/secrets";
import { SCAN_MIN_HOURS, claimScan, missingConfig, runSniper } from "@/lib/sniper";

export const maxDuration = 120;

async function scan() {
  const result = await runSniper();
  console.log("[sniper]", JSON.stringify(result));
  return result;
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const byHeader = !!secret && safeEqual(request.headers.get("authorization") ?? "", `Bearer ${secret}`);
  const byQuery = !!secret && safeEqual(new URL(request.url).searchParams.get("secret") ?? "", secret);
  if (!byHeader && !byQuery) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const missing = missingConfig();
  if (missing.length) return Response.json({ error: "Mungojnë variablat", missing }, { status: 503 });

  try {
    // 200, që cron-job.org të mos e çaktivizojë job-in si të dështuar.
    if (!(await claimScan())) return Response.json({ skipped: true, reason: `Lejohet një skanim në ${SCAN_MIN_HOURS} orë` });
  } catch (error) {
    console.error("[sniper]", error);
    return Response.json({ error: "Skanimi dështoi" }, { status: 500 });
  }

  // Shërbimet e jashtme (cron-job.org) e mbyllin lidhjen pas 30 sekondash, kurse skanimi mund të zgjasë më shumë.
  if (!byHeader) {
    after(() => scan().catch((error) => console.error("[sniper]", error)));
    return Response.json({ started: true }, { status: 202 });
  }
  try {
    const result = await scan();
    // Nëse çdo kërkesë dështoi, cron-i duhet të duket si i dështuar.
    return Response.json(result, { status: result.scanned === 0 && result.errors.length ? 502 : 200 });
  } catch (error) {
    console.error("[sniper]", error);
    return Response.json({ error: "Skanimi dështoi" }, { status: 500 });
  }
}
