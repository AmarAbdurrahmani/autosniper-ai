import { webhookCallback } from "grammy";
import { getBot } from "@/lib/bot";
import { deriveSecret } from "@/lib/secrets";

export const maxDuration = 30;

export async function POST(request: Request) {
  if (!process.env.TELEGRAM_BOT_TOKEN) return Response.json({ error: "Boti nuk është konfiguruar" }, { status: 503 });
  try {
    return await webhookCallback(getBot(), "std/http", { secretToken: deriveSecret("webhook") })(request);
  } catch (error) {
    // 200, që Telegram të mos e ridërgojë pafund të njëjtin mesazh.
    console.error("[telegram]", error);
    return new Response("ok");
  }
}
