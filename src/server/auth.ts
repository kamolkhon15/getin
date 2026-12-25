import { createHash, randomBytes, randomUUID, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { one, q } from "./db";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number, opts: { N: number; r: number; p: number; maxmem: number }) => Promise<Buffer>;
export const SESSION_COOKIE = "getin_session";
/** Long sessions, renewed on every visit: a student who comes back stays signed in. */
const SESSION_DAYS = 180;
const N = 16384;

export interface User { id: string; email: string; name: string; created_at: string; hasPassword: boolean }

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 64, { N, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${N}$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [alg, n, s, k] = stored.split("$");
  if (alg !== "scrypt" || !s || !k) return false;
  const key = Buffer.from(k, "base64");
  const got = await scrypt(pw, Buffer.from(s, "base64"), key.length, { N: Number(n), r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return got.length === key.length && timingSafeEqual(got, key);
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export const newUserId = () => randomUUID();

const expiry = () => new Date(Date.now() + SESSION_DAYS * 864e5);

/** A random secret for the browser and its hash for the database. */
export function newToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: sha(token) };
}
export const hashToken = sha;

export async function setSessionCookie(token: string, expires = expiry()) {
  // "Secure" follows the real protocol: on plain http (a phone opening the dev machine by IP) browsers drop Secure cookies silently.
  const h = await headers();
  const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim();
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: proto ? proto === "https" : !!process.env.VERCEL, path: "/", expires,
  });
}

export async function createSession(userId: string) {
  const { token, hash } = newToken();
  const expires = expiry();
  await q("insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)", [hash, userId, expires.toISOString()]);
  await setSessionCookie(token, expires);
}

/** Moves the expiry forward, at most about once a day. */
export async function renewSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return;
  const expires = expiry();
  const row = await one("update sessions set expires_at = $2 where token_hash = $1 and expires_at < $2::timestamptz - interval '1 day' returning token_hash", [sha(token), expires.toISOString()]);
  if (row) await setSessionCookie(token, expires);
}

/** Signs out every device of this user except the current one. */
export async function dropOtherSessions(userId: string) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  await q("delete from sessions where user_id = $1 and token_hash <> $2", [userId, sha(token)]);
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await q("delete from sessions where token_hash = $1", [sha(token)]);
  jar.delete(SESSION_COOKIE);
}

/** The signed-in user, or null. */
export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await one<User & { expires_at: string }>(
    `select u.id, u.email, u.name, u.created_at, u.password_hash <> 'none' as "hasPassword", s.expires_at from sessions s join users u on u.id = s.user_id where s.token_hash = $1`,
    [sha(token)],
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await q("delete from sessions where token_hash = $1", [sha(token)]);
    return null;
  }
  return { id: row.id, email: row.email, name: row.name, created_at: String(row.created_at), hasPassword: row.hasPassword };
}

export class HttpError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}

export async function requireUser() {
  const u = await currentUser();
  if (!u) throw new HttpError(401, "not_signed_in");
  return u;
}

/** Rejects cross-site writes (defence in depth on top of SameSite=Lax cookies). */
export function checkOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    if (new URL(origin).host !== host) throw new HttpError(403, "bad_origin");
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(403, "bad_origin");
  }
}

/** Counts an action for a key today; throws 429 past the limit. */
export async function bump(key: string, limit: number) {
  const day = new Date().toISOString().slice(0, 10);
  const row = await one<{ count: number }>(
    `insert into usage_counters (key, day, count) values ($1, $2, 1)
     on conflict (key, day) do update set count = usage_counters.count + 1 returning count`,
    [key, day],
  );
  if ((row?.count ?? 0) > limit) throw new HttpError(429, "rate_limited");
  return row?.count ?? 0;
}

/** Throws 429 when the key is already at its limit today, without counting this attempt. */
export async function checkLimit(key: string, limit: number) {
  const row = await one<{ count: number }>("select count from usage_counters where key = $1 and day = $2", [key, new Date().toISOString().slice(0, 10)]);
  if ((row?.count ?? 0) >= limit) throw new HttpError(429, "rate_limited");
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

export const passwordOk = (pw: string) => pw.length >= 8 && pw.length <= 200;

/** Wraps a route handler: turns HttpError into JSON, hides internal errors. */
export function handle<A extends unknown[]>(fn: (...a: A) => Promise<Response>) {
  return async (...a: A): Promise<Response> => {
    try {
      return await fn(...a);
    } catch (e) {
      if (e instanceof HttpError) return Response.json({ error: e.code }, { status: e.status });
      // Next.js control-flow errors (prerender bail-outs, redirects) must pass through.
      if (e && typeof e === "object" && "digest" in e) throw e;
      console.error(e);
      return Response.json({ error: "server_error" }, { status: 500 });
    }
  };
}

/** Postgres rejects NUL characters and broken emoji halves inside JSON: clean them instead of failing the save. */
const clean = (_: string, v: unknown) => (typeof v === "string" ? (v as string & { toWellFormed(): string }).toWellFormed().replaceAll("\u0000", "") : v);

export async function readJson<T = Record<string, unknown>>(req: Request, maxBytes = 512_000): Promise<T> {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "too_large");
  let v: unknown;
  try { v = JSON.parse(text || "{}", clean); } catch { throw new HttpError(400, "bad_json"); }
  if (!v || typeof v !== "object") throw new HttpError(400, "bad_json");
  return v as T;
}
