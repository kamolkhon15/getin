import { bump, checkOrigin, clientIp, handle, hashPassword, HttpError, newToken, newUserId, passwordOk, readJson, setSessionCookie } from "@/server/auth";
import { one } from "@/server/db";

export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const b = await readJson<{ email?: string; password?: string; name?: string; acceptTerms?: boolean; minor?: boolean; legalVersion?: string; state?: unknown }>(req, 1_500_000);
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  const name = String(b.name ?? "").trim().slice(0, 80).toWellFormed();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) throw new HttpError(400, "bad_email");
  if (!passwordOk(password)) throw new HttpError(400, "weak_password");
  if (!b.acceptTerms) throw new HttpError(400, "terms_required");
  // A whole class can sign up from one school network, so the limit per address is generous.
  await bump(`signup:${clientIp(req)}`, Number(process.env.SIGNUP_IP_LIMIT ?? 300));
  const id = newUserId();
  const { token, hash } = newToken();
  // The guest's local progress moves into the new account.
  const state = b.state && typeof b.state === "object" ? JSON.stringify(b.state) : null;
  // One statement: the user, their progress and the session appear together or not at all, and a double click can't fail halfway.
  const row = await one(
    `with u as (
       insert into users (id, email, name, password_hash, accepted_terms_at, legal_version, minor)
       values ($1, $2, $3, $4, now(), $5, $6) on conflict (email) do nothing returning id
     ), st as (
       insert into user_state (user_id, data) select id, $7::jsonb from u where $7::text is not null
     ), se as (
       insert into sessions (token_hash, user_id, expires_at) select $8, id, now() + interval '180 days' from u
     ) select id from u`,
    [id, email, name, await hashPassword(password), String(b.legalVersion ?? "").slice(0, 20) || null, !!b.minor, state, hash],
  );
  if (!row) throw new HttpError(409, "email_taken");
  await setSessionCookie(token);
  return Response.json({ user: { id, email, name }, rev: state ? 1 : 0 });
});
