import { z } from "zod";
import { endSession, startSession } from "@/lib/session";
import { consumeLoginCode } from "@/lib/users";

const body = z.object({ telegramId: z.string().trim().regex(/^\d{3,20}$/), code: z.string().trim().length(8) });

export async function POST(request: Request) {
  if (!process.env.TELEGRAM_BOT_TOKEN) return Response.json({ code: "bot", error: "Boti nuk është aktivizuar ende." }, { status: 503 });
  const input = body.safeParse(await request.json().catch(() => null));
  if (!input.success || !(await consumeLoginCode(input.data.telegramId, input.data.code))) {
    return Response.json({ code: "login", error: "ID ose kodi nuk është i saktë. Merr një kod të ri me /code në bot." }, { status: 401 });
  }
  await startSession(input.data.telegramId);
  return Response.json({ ok: true });
}

export async function DELETE() {
  await endSession();
  return Response.json({ ok: true });
}
