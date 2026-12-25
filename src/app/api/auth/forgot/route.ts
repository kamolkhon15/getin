import { bump, checkOrigin, clientIp, handle, HttpError, newToken, readJson } from "@/server/auth";
import { one, q } from "@/server/db";
import { mailConfigured, sendResetEmail, siteUrl } from "@/server/mail";

/** Emails a password reset link. The answer is the same whether or not the address has an account. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  if (!mailConfigured()) throw new HttpError(503, "no_email");
  const b = await readJson<{ email?: string; locale?: string }>(req);
  const email = String(b.email ?? "").trim().toLowerCase().slice(0, 200);
  await bump(`forgot-ip:${clientIp(req)}`, 100);
  await bump(`forgot:${email}`, 5);
  const u = await one<{ id: string }>("select id from users where email = $1", [email]);
  if (u) {
    const { token, hash } = newToken();
    await q("delete from password_resets where user_id = $1 or expires_at < now()", [u.id]);
    await q("insert into password_resets (token_hash, user_id, expires_at) values ($1, $2, now() + interval '1 hour')", [hash, u.id]);
    await sendResetEmail(email, `${siteUrl(req)}/login?reset=${token}`, String(b.locale));
  }
  return Response.json({ ok: true });
});
