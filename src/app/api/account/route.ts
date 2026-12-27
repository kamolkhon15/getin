import { checkOrigin, destroySession, handle, readJson, requireUser, HttpError, verifyPassword } from "@/server/auth";
import { one, q } from "@/server/db";

/** Everything stored about the user, as one JSON file (right of access / portability). */
export const GET = handle(async () => {
  const u = await requireUser();
  const [state, memory, chat, devices, feedback, nicheIdeas, visits] = await Promise.all([
    one("select data, rev, updated_at from user_state where user_id = $1", [u.id]),
    q("select id, category, fact, created_at, updated_at from mentor_memory where user_id = $1 order by id", [u.id]),
    q("select role, text, created_at from mentor_messages where user_id = $1 order by id", [u.id]),
    q("select tz, hour, locale, created_at from push_subscriptions where user_id = $1", [u.id]),
    q("select kind, mood, message, contact, page, created_at from feedback where user_id = $1", [u.id]).catch(() => []),
    q("select key, sig, created_at from niche_ideas where user_id = $1 order by id", [u.id]).catch(() => []),
    q("select to_char(day, 'YYYY-MM-DD') as day, section, opens, last_at from activity where user_id = $1 order by day, section", [u.id]).catch(() => []),
  ]);
  const body = JSON.stringify({ app: "getin", exportedAt: new Date().toISOString(), account: u, state, mentorMemory: memory, mentorChat: chat, reminderDevices: devices, feedback, nicheIdeas, visits }, null, 2);
  return new Response(body, { headers: { "content-type": "application/json", "content-disposition": 'attachment; filename="getin-data.json"', "cache-control": "no-store" } });
});

/** Deletes the account and all its data for good (right to erasure). Needs the password. */
export const DELETE = handle(async (req: Request) => {
  checkOrigin(req);
  const u = await requireUser();
  const b = await readJson<{ password?: string; email?: string }>(req);
  const row = await one<{ password_hash: string }>("select password_hash from users where id = $1", [u.id]);
  // Accounts opened with Google have no password: they confirm by typing their email.
  const confirmed = u.hasPassword ? !!row && (await verifyPassword(String(b.password ?? ""), row.password_hash)) : String(b.email ?? "").trim().toLowerCase() === u.email;
  if (!confirmed) throw new HttpError(401, u.hasPassword ? "bad_credentials" : "wrong_email");
  await destroySession();
  await q("delete from users where id = $1", [u.id]);
  return Response.json({ ok: true });
});
