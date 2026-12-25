/** Web Push on this device. The server side lives in src/server/push.ts, the handler in public/sw.js. */
import type { Locale } from "./types";

const HOUR_KEY = "getin.push.hour";
export const DEFAULT_HOUR = 18;

export type PushSupport = "ok" | "install" | "none";

export function pushSupport(): PushSupport {
  if (typeof window === "undefined" || !window.isSecureContext) return "none";
  if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window) return "ok";
  // iPhone and iPad allow notifications only for sites added to the Home Screen.
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios ? "install" : "none";
}

export const savedHour = () => {
  try {
    const raw = localStorage.getItem(HOUR_KEY);
    const h = Number(raw);
    return raw !== null && Number.isInteger(h) && h >= 0 && h <= 23 ? h : DEFAULT_HOUR;
  } catch { return DEFAULT_HOUR; }
};
const rememberHour = (h: number) => { try { localStorage.setItem(HOUR_KEY, String(h)); } catch { /* ignore */ } };

const send = (url: string, method: string, body?: unknown) =>
  fetch(url, { method, credentials: "same-origin", headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });

const toBytes = (b64: string) => {
  const s = atob(b64.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(b64.length / 4) * 4, "="));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};
const sameKey = (a: ArrayBuffer | null | undefined, b: Uint8Array) => {
  if (!a) return false;
  const x = new Uint8Array(a);
  return x.length === b.length && x.every((v, i) => v === b[i]);
};

export async function currentSubscription(): Promise<PushSubscription | null> {
  if (pushSupport() !== "ok") return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return (await reg?.pushManager.getSubscription()) ?? null;
}

const save = (sub: PushSubscription, hour: number, locale: Locale) =>
  send("/api/push", "POST", { subscription: sub.toJSON(), hour, locale, tz: Intl.DateTimeFormat().resolvedOptions().timeZone });

/** Asks for permission (must run from a tap) and turns reminders on. */
export async function enablePush(hour: number, locale: Locale): Promise<"on" | "denied" | "error"> {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return "denied";
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    const reg = await navigator.serviceWorker.ready;
    const r = await send("/api/push", "GET");
    if (!r.ok) return "error";
    const key = toBytes(((await r.json()) as { publicKey: string }).publicKey);
    let sub = await reg.pushManager.getSubscription();
    if (sub && !sameKey(sub.options.applicationServerKey, key)) { await sub.unsubscribe(); sub = null; }
    sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    if (!(await save(sub, hour, locale)).ok) return "error";
    rememberHour(hour);
    return "on";
  } catch (e) {
    console.warn("push", e);
    return "error";
  }
}

/** Changes the hour or language of an active reminder. */
export async function updatePush(hour: number, locale: Locale): Promise<boolean> {
  try {
    const sub = await currentSubscription();
    if (!sub || !(await save(sub, hour, locale)).ok) return false;
    rememberHour(hour);
    return true;
  } catch { return false; }
}

export async function testPush(): Promise<boolean> {
  try {
    const sub = await currentSubscription();
    return !!sub && (await send("/api/push/test", "POST", { endpoint: sub.endpoint })).ok;
  } catch { return false; }
}

/** Turns reminders off on this device. Also runs on sign-out, so a shared phone doesn't get someone else's tasks. */
export async function dropDevice(): Promise<void> {
  try {
    const sub = await currentSubscription();
    if (!sub) return;
    await send("/api/push", "DELETE", { endpoint: sub.endpoint }).catch(() => null);
    await sub.unsubscribe();
  } catch { /* nothing to turn off */ }
}
