import { after } from "next/server";
import { z } from "zod";
import { sendMatches } from "@/lib/alerts";
import { getBot } from "@/lib/bot";
import { FILTER_LIMITS } from "@/lib/catalog";
import { currentUser } from "@/lib/session";
import { addFilter, deleteFilter, filterInput } from "@/lib/users";

export const maxDuration = 30;

const unauthorized = () => Response.json({ code: "session", error: "Hyr përsëri me kod të ri." }, { status: 401 });

export async function GET() {
  const user = await currentUser();
  return user ? Response.json({ filters: user.filters }) : unauthorized();
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return unauthorized();
  if (!user.isActive || user.trialEndsAt < new Date()) {
    return Response.json({ code: "expired", error: "Qasja jote ka përfunduar. Zgjidh një plan në bot." }, { status: 403 });
  }
  const input = filterInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ code: "invalid", error: "Filtri nuk është i vlefshëm." }, { status: 400 });
  const result = await addFilter(user, input.data);
  if (result === "limit") {
    return Response.json({ code: "limit", error: `Plani yt lejon deri në ${FILTER_LIMITS[user.plan]} filtra.` }, { status: 409 });
  }
  if (result === "duplicate") return Response.json({ code: "duplicate", error: "Ky filtër ekziston tashmë." }, { status: 409 });
  after(() => sendMatches(getBot().api, user, input.data));
  return Response.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await currentUser();
  if (!user) return unauthorized();
  const input = z.object({ id: z.string().min(1) }).safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ code: "invalid", error: "ID mungon." }, { status: 400 });
  const deleted = await deleteFilter(user.id, input.data.id);
  return deleted ? Response.json({ ok: true }) : Response.json({ code: "missing", error: "Filtri nuk ekziston." }, { status: 404 });
}
