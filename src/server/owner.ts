import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { bump, checkLimit, HttpError } from "./auth";

/**
 * The owner's sign-in for /admin. The password is FEEDBACK_KEY from the server environment (12 characters or more).
 * The browser keeps a signed pass instead of the password; changing FEEDBACK_KEY cancels every pass.
 */
const COOKIE = "getin_owner";
const DAYS = 30;

function secret() {
  const key = process.env.FEEDBACK_KEY?.trim();
  return key && key.length >= 12 ? key : null;
}
const digest = (s: string) => createHash("sha256").update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));
const sign = (key: string, until: string) => createHmac("sha256", key).update(`getin-owner:${until}`).digest("base64url");

export async function isOwner() {
  const pass = (await cookies()).get(COOKIE)?.value;
  const key = secret();
  if (!pass || !key) return false;
  const [until, sig] = pass.split(".");
  return !!until && !!sig && same(sig, sign(key, until)) && Number(until) > Date.now();
}

export async function requireOwner() {
  if (await isOwner()) return;
  throw secret() ? new HttpError(401, "not_owner") : new HttpError(503, "no_key");
}

export async function ownerSignIn(password: string, ip: string) {
  const key = secret();
  if (!key) throw new HttpError(503, "no_key");
  // Wrong tries are counted per address, and past the limit even the right password waits until tomorrow.
  await checkLimit(`owner:${ip}`, 20);
  if (!same(password.trim(), key)) {
    await bump(`owner:${ip}`, Infinity);
    throw new HttpError(401, "bad_key");
  }
  const until = String(Date.now() + DAYS * 864e5);
  const proto = (await headers()).get("x-forwarded-proto")?.split(",")[0]?.trim();
  (await cookies()).set(COOKIE, `${until}.${sign(key, until)}`, {
    httpOnly: true, sameSite: "lax", secure: proto ? proto === "https" : !!process.env.VERCEL, path: "/", expires: new Date(Number(until)),
  });
}

export const ownerSignOut = async () => { (await cookies()).delete(COOKIE); };
