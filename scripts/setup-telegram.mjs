// Ekzekutohet pas build-it: në production regjistron webhook-un dhe komandat e botit.
import { createHmac } from "node:crypto";

const token = process.env.TELEGRAM_BOT_TOKEN;
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

if (process.env.VERCEL_ENV !== "production" || !host) {
  console.log("[telegram] Jo production, webhook-u nuk preket.");
} else if (!token) {
  console.warn("[telegram] TELEGRAM_BOT_TOKEN mungon: boti nuk është aktiv.");
} else {
  const call = async (method, body) => {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!json.ok) throw new Error(`${method}: ${json.description}`);
  };
  try {
    await call("setWebhook", {
      url: `https://${host}/api/telegram`,
      // Duhet të përputhet me deriveSecret("webhook") në src/lib/secrets.ts
      secret_token: createHmac("sha256", token).update("webhook").digest("hex"),
      allowed_updates: ["message", "callback_query"],
    });
    await call("setMyCommands", {
      commands: [
        { command: "start", description: "Regjistrohu, 3 ditë falas" },
        { command: "addfilter", description: "Shto një filtër të ri" },
        { command: "myfilters", description: "Shiko ose fshi filtrat" },
        { command: "code", description: "Kodi për panelin web" },
      ],
    });
    console.log(`[telegram] Webhook aktiv: https://${host}/api/telegram`);
  } catch (error) {
    console.error("[telegram] Konfigurimi dështoi:", error.message);
    process.exitCode = 1;
  }
}
