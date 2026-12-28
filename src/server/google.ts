import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { hashToken, newToken, newUserId, createSession } from "./auth";
import { one, q } from "./db";

/** "Sign in with Google": OAuth code flow with PKCE, entirely on the server. Off until both keys are set (see README). */
const clientId = () => (process.env.GOOGLE_CLIENT_ID ?? "").trim();
const clientSecret = () => (process.env.GOOGLE_CLIENT_SECRET ?? "").trim();
/** The ID is public and goes into the address of Google's page, so a secret pasted there by mistake must never be used. */
export const googleConfigured = () => !!clientId() && !!clientSecret() && !clientId().startsWith("GOCSPX-");

const FLOW = "getin_google";
export interface Flow { state: string; verifier: string; nonce: string; next: string; accepted: boolean; minor: boolean; version: string }
export interface GoogleUser { sub: string; email: string; name: string }

const rand = () => randomBytes(32).toString("base64url");
/** Only paths inside the site: never a redirect to someone else's address. */
export const safePath = (v: string | null | undefined, fallback = "") => (v && /^\/(?![/\\])[^\s\\]*$/.test(v) && v.length < 300 ? v : fallback);

export async function startFlow(site: string, o: Pick<Flow, "next" | "accepted" | "minor" | "version">, locale: string): Promise<string> {
  const f: Flow = { state: rand(), verifier: rand(), nonce: rand(), ...o };
  await setTemp(FLOW, JSON.stringify(f));
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  u.search = new URLSearchParams({
    client_id: clientId(), redirect_uri: `${site}/api/auth/google/callback`, response_type: "code", scope: "openid email profile",
    state: f.state, nonce: f.nonce, code_challenge: createHash("sha256").update(f.verifier).digest("base64url"), code_challenge_method: "S256",
    prompt: "select_account", hl: locale,
  }).toString();
  return u.href;
}

async function setTemp(name: string, value: string) {
  const proto = (await headers()).get("x-forwarded-proto")?.split(",")[0]?.trim();
  (await cookies()).set(name, value, { httpOnly: true, sameSite: "lax", secure: proto ? proto === "https" : !!process.env.VERCEL, path: "/api/auth/google", maxAge: 900 });
}

export async function takeFlow(): Promise<Flow | null> {
  const jar = await cookies();
  const raw = jar.get(FLOW)?.value;
  jar.set(FLOW, "", { path: "/api/auth/google", maxAge: 0 });
  try { return raw ? (JSON.parse(raw) as Flow) : null; } catch { return null; }
}

/** Trades the code for the person's identity. The token comes straight from Google over TLS, so its claims are checked, not its signature. */
export async function exchange(code: string, site: string, f: Flow): Promise<GoogleUser> {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({ code, client_id: clientId(), client_secret: clientSecret(), redirect_uri: `${site}/api/auth/google/callback`, grant_type: "authorization_code", code_verifier: f.verifier }),
  });
  const data = (await r.json().catch(() => ({}))) as { id_token?: string; error?: string };
  // Says what is wrong with the key without printing it.
  if (data.error === "invalid_client") console.error("GOOGLE_CLIENT_SECRET refused:", clientSecret().startsWith("GOCSPX-") ? "right shape, but not a secret of this client (or not active yet)" : clientSecret().endsWith(".googleusercontent.com") ? "it holds the client ID" : "it does not look like a Google secret");
  if (!r.ok || !data.id_token) throw new Error(`google token ${r.status} ${data.error ?? ""}`);
  const c = JSON.parse(Buffer.from(data.id_token.split(".")[1] ?? "", "base64url").toString("utf8")) as Record<string, unknown>;
  const ok = (c.iss === "https://accounts.google.com" || c.iss === "accounts.google.com") && c.aud === clientId() && c.nonce === f.nonce && Number(c.exp) * 1000 > Date.now() && typeof c.sub === "string";
  if (!ok) throw new Error("google token claims do not match");
  if (typeof c.email !== "string" || c.email_verified !== true) throw new Error("google email is not verified");
  return { sub: c.sub as string, email: c.email.trim().toLowerCase(), name: String(c.name ?? "").trim().slice(0, 80) };
}

/** Finds the account of this Google user, connecting an existing one with the same email. */
export async function findAccount(g: GoogleUser): Promise<string | null> {
  const known = await one<{ id: string }>("select id from users where google_sub = $1", [g.sub]);
  if (known) return known.id;
  // Emails typed at registration are never confirmed, so whoever set that password may not own the address. Google proves
  // ownership: the old password and sessions stop working, the progress stays. A new password can be set in Settings.
  const linked = await one<{ id: string }>("update users set google_sub = $2, password_hash = 'none' where email = $1 and google_sub is null returning id", [g.email, g.sub]);
  if (linked) {
    await q("delete from sessions where user_id = $1", [linked.id]);
    await q("delete from push_subscriptions where user_id = $1", [linked.id]);
  }
  return linked?.id ?? null;
}

export async function createAccount(g: GoogleUser, minor: boolean, version: string) {
  const row = await one<{ id: string }>(
    `insert into users (id, email, name, password_hash, google_sub, accepted_terms_at, legal_version, minor)
     values ($1, $2, $3, 'none', $4, now(), $5, $6) on conflict do nothing returning id`,
    [newUserId(), g.email, g.name, g.sub, version.slice(0, 20) || null, minor]);
  const id = row?.id ?? (await findAccount(g));
  if (!id) throw new Error("google account could not be created");
  await createSession(id);
}

const PENDING = "getin_google_new";
/** A new person who has not accepted the terms yet: remember who they are until they do. */
export async function holdPending(g: GoogleUser) {
  const { token, hash } = newToken();
  await q("delete from google_pending where expires_at < now()");
  await q("insert into google_pending (token_hash, sub, email, name, expires_at) values ($1, $2, $3, $4, now() + interval '15 minutes')", [hash, g.sub, g.email, g.name]);
  await setTemp(PENDING, token);
}
export async function takePending(): Promise<GoogleUser | null> {
  const jar = await cookies();
  const token = jar.get(PENDING)?.value;
  jar.set(PENDING, "", { path: "/api/auth/google", maxAge: 0 });
  return token ? one<GoogleUser>("delete from google_pending where token_hash = $1 and expires_at > now() returning sub, email, name", [hashToken(token)]) : null;
}
