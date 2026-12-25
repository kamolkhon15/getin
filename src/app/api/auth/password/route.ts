import { bump, checkLimit, checkOrigin, dropOtherSessions, handle, hashPassword, HttpError, passwordOk, readJson, requireUser, verifyPassword } from "@/server/auth";
import { one, q } from "@/server/db";

/** Changes the password of the signed-in user and signs out their other devices. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const u = await requireUser();
  const b = await readJson<{ current?: string; next?: string }>(req);
  const next = String(b.next ?? "");
  if (!passwordOk(next)) throw new HttpError(400, "weak_password");
  await checkLimit(`password:${u.id}`, 20);
  const row = await one<{ password_hash: string }>("select password_hash from users where id = $1", [u.id]);
  // An account opened with Google has no password yet, so there is nothing to confirm.
  if (!row || (u.hasPassword && !(await verifyPassword(String(b.current ?? ""), row.password_hash)))) {
    await bump(`password:${u.id}`, Infinity);
    throw new HttpError(401, "bad_credentials");
  }
  await q("update users set password_hash = $2 where id = $1", [u.id, await hashPassword(next)]);
  await dropOtherSessions(u.id);
  return Response.json({ ok: true });
});
