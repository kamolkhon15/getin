import { checkOrigin, handle, requireUser } from "@/server/auth";
import { q } from "@/server/db";

export const GET = handle(async () => {
  const u = await requireUser();
  const rows = await q<{ role: string; text: string; meta: { actions?: string[]; sources?: { url: string; title: string }[]; next?: string[]; offer?: unknown } | null }>(
    "select role, text, meta from (select id, role, text, meta from mentor_messages where user_id = $1 order by id desc limit 80) t order by id", [u.id]);
  return Response.json({ messages: rows.map((r) => ({ role: r.role, text: r.text, actions: r.meta?.actions ?? [], sources: r.meta?.sources ?? [], next: r.meta?.next ?? [], ...(r.meta?.offer ? { offer: r.meta.offer } : {}) })) }, { headers: { "cache-control": "no-store" } });
});

/** Clears the visible chat. Long-term memory stays (it has its own controls). */
export const DELETE = handle(async (req: Request) => {
  checkOrigin(req);
  const u = await requireUser();
  await q("delete from mentor_messages where user_id = $1", [u.id]);
  return Response.json({ ok: true });
});
