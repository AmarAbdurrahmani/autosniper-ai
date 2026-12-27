import { z } from "zod";
import { FILTER_LIMITS } from "@/lib/catalog";
import { currentUser } from "@/lib/session";
import { addFilter, deleteFilter, filterInput } from "@/lib/users";

const unauthorized = () => Response.json({ error: "Hyr përsëri me kod të ri." }, { status: 401 });

export async function GET() {
  const user = await currentUser();
  return user ? Response.json({ filters: user.filters }) : unauthorized();
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return unauthorized();
  if (!user.isActive || user.trialEndsAt < new Date()) {
    return Response.json({ error: "Qasja jote ka përfunduar. Zgjidh një plan në bot." }, { status: 403 });
  }
  const input = filterInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Filtri nuk është i vlefshëm." }, { status: 400 });
  const result = await addFilter(user, input.data);
  if (result === "limit") {
    return Response.json({ error: `Plani yt lejon deri në ${FILTER_LIMITS[user.plan]} filtra.` }, { status: 409 });
  }
  if (result === "duplicate") return Response.json({ error: "Ky filtër ekziston tashmë." }, { status: 409 });
  return Response.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await currentUser();
  if (!user) return unauthorized();
  const input = z.object({ id: z.string().min(1) }).safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "ID mungon." }, { status: 400 });
  const deleted = await deleteFilter(user.id, input.data.id);
  return deleted ? Response.json({ ok: true }) : Response.json({ error: "Filtri nuk ekziston." }, { status: 404 });
}
