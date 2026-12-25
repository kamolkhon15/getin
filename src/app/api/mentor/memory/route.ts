import type { NextRequest } from "next/server";
import { checkOrigin, handle, requireUser } from "@/server/auth";
import { q } from "@/server/db";

/** What the mentor remembers about the student: visible and deletable by them. */
export const GET = handle(async () => {
  const u = await requireUser();
  const rows = await q("select id, category, fact, updated_at from mentor_memory where user_id = $1 order by id desc", [u.id]);
  return Response.json({ memory: rows }, { headers: { "cache-control": "no-store" } });
});

/** ?id=N deletes one fact, no id deletes all. */
export const DELETE = handle(async (req: NextRequest) => {
  checkOrigin(req);
  const u = await requireUser();
  const id = req.nextUrl.searchParams.get("id");
  if (id) await q("delete from mentor_memory where user_id = $1 and id = $2", [u.id, Number(id)]);
  else await q("delete from mentor_memory where user_id = $1", [u.id]);
  return Response.json({ ok: true });
});
