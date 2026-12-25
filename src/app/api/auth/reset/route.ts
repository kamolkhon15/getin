import { bump, checkOrigin, clientIp, createSession, handle, hashPassword, hashToken, HttpError, passwordOk, readJson } from "@/server/auth";
import { one, q } from "@/server/db";

/** Sets a new password from a reset link, signs out every device and signs this one in. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const b = await readJson<{ token?: string; password?: string }>(req);
  const password = String(b.password ?? "");
  if (!passwordOk(password)) throw new HttpError(400, "weak_password");
  await bump(`reset-ip:${clientIp(req)}`, 100);
  const r = await one<{ user_id: string }>("delete from password_resets where token_hash = $1 and expires_at > now() returning user_id", [hashToken(String(b.token ?? ""))]);
  if (!r) throw new HttpError(400, "bad_link");
  const u = await one<{ id: string; email: string; name: string }>("update users set password_hash = $2 where id = $1 returning id, email, name", [r.user_id, await hashPassword(password)]);
  if (!u) throw new HttpError(400, "bad_link");
  await q("delete from sessions where user_id = $1", [u.id]);
  await createSession(u.id);
  return Response.json({ user: u });
});
