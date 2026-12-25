import { generateVAPIDKeys, sendNotification } from "web-push";
import { smartTasks } from "@/lib/brain";
import { streak } from "@/lib/coach";
import { universityById } from "@/data/universities";
import type { Extra } from "@/lib/store";
import type { Locale, StudentProfile, University } from "@/lib/types";
import { one, q } from "./db";

/**
 * Daily reminders about unfinished tasks (Web Push).
 * Each device picks an hour; once that hour comes in its own time zone it gets at most one reminder a day,
 * and only when something in today's list is still open.
 */

/** Keys identify this site to push services. Generated on first use and kept in the database, so there is nothing to set up. */
async function vapid(): Promise<{ publicKey: string; privateKey: string }> {
  const { VAPID_PUBLIC_KEY: pub, VAPID_PRIVATE_KEY: priv } = process.env;
  if (pub && priv) return { publicKey: pub, privateKey: priv };
  const read = () => one<{ value: string }>("select value from app_config where key = 'vapid'");
  let row = await read();
  if (!row) {
    await q("insert into app_config (key, value) values ('vapid', $1) on conflict (key) do nothing", [JSON.stringify(generateVAPIDKeys())]);
    row = await read(); // another instance may have won the race
  }
  return JSON.parse(row!.value);
}
export const publicKey = async () => (await vapid()).publicKey;

/** Only real browser push services: the server must never be talked into calling an arbitrary address. */
export function validEndpoint(url: unknown): url is string {
  if (typeof url !== "string" || url.length > 1000) return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && !u.port && /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(u.hostname);
  } catch { return false; }
}

export function validTz(tz: unknown): tz is string {
  if (typeof tz !== "string" || !tz || tz.length > 60) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; }
}

export interface Sub { endpoint: string; user_id: string; p256dh: string; auth: string; tz: string; hour: number; locale: Locale; last_day: string | null }
export interface Note { title: string; body: string; url: string; tag: string }

/** Sends one notification. "gone" means the device unsubscribed and its row was removed. */
export async function sendTo(s: Pick<Sub, "endpoint" | "p256dh" | "auth">, note: Note): Promise<"ok" | "gone" | "failed"> {
  const keys = await vapid();
  try {
    await sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(note), {
      vapidDetails: { subject: process.env.VAPID_SUBJECT || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://getin.uz"), ...keys },
      TTL: 4 * 3600, urgency: "normal", timeout: 10_000,
    });
    return "ok";
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode;
    if (code === 404 || code === 410) {
      await q("delete from push_subscriptions where endpoint = $1", [s.endpoint]);
      return "gone";
    }
    console.error("push failed", code ?? e);
    return "failed";
  }
}

/** Calendar date and hour on the student's clock. */
export function localClock(tz: string, now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}

/** Text of today's reminder, or null when there is nothing left to do. */
export function reminderNote(data: { profile?: StudentProfile | null; extra?: Partial<Extra>; done?: string[] }, date: string, l: Locale): Note | null {
  if (!data.profile) return null;
  const extra = { tasksDone: {}, customTasks: [], offered: {}, scoreLog: [], examDates: {}, essays: [], savedEvents: [], niche: null, ...data.extra } as unknown as Extra;
  const unis = (data.profile.targets ?? []).map((t) => universityById(t.universityId)).filter((u): u is University => !!u);
  const doneIds = extra.tasksDone[date] ?? [];
  const open = smartTasks(data.profile, unis, extra, date, data.done ?? []).filter((t) => !doneIds.includes(t.id));
  if (!open.length) return null;
  const n = open.length;
  const min = open.reduce((s, t) => s + t.minutes, 0);
  const days = doneIds.length ? 0 : streak(extra.tasksDone, date);
  const first = open[0].title[l];
  const more = n > 1 ? { ru: ` и ещё ${n - 1}`, en: ` and ${n - 1} more`, uz: ` va yana ${n - 1} ta` }[l] : "";
  const title = days > 1
    ? { ru: `Не потеряй серию: ${days} дн. подряд`, en: `Keep your ${days}-day streak`, uz: `${days} kunlik seriyani uzib qoʻyma` }[l]
    : { ru: `Осталось задач на сегодня: ${n}`, en: `Tasks left for today: ${n}`, uz: `Bugunga qolgan vazifalar: ${n}` }[l];
  const left = { ru: `≈ ${min} мин`, en: `≈ ${min} min`, uz: `≈ ${min} daqiqa` }[l];
  return { title, body: `${first}${more} · ${left}`, url: "/tasks", tag: `today-${date}` };
}

/** Sends every reminder that is due now. Safe to call as often as you like, from several places at once. */
export async function sendDueReminders(now = new Date()) {
  const subs = await q<Sub>("select endpoint, user_id, p256dh, auth, tz, hour, locale, last_day from push_subscriptions order by last_day nulls first, created_at limit 5000");
  const due = subs.map((s) => ({ s, c: localClock(s.tz, now) })).filter(({ s, c }) => c.hour >= s.hour && s.last_day !== c.date);
  const out = { devices: subs.length, due: due.length, sent: 0 };
  const stopAt = Date.now() + 40_000; // stay inside the serverless time limit; the rest goes out on the next run
  const work = async () => {
    for (let x = due.shift(); x && Date.now() < stopAt; x = due.shift()) {
      const { s, c } = x;
      try {
        // Claim the day first, so two runs at the same moment can't notify twice.
        const mine = await one("update push_subscriptions set last_day = $2 where endpoint = $1 and last_day is distinct from $2 returning endpoint", [s.endpoint, c.date]);
        if (!mine) continue;
        const row = await one<{ data: Parameters<typeof reminderNote>[0] }>("select data from user_state where user_id = $1", [s.user_id]);
        const note = row && reminderNote(row.data, c.date, s.locale);
        if (!note) continue;
        const r = await sendTo(s, note);
        if (r === "ok") out.sent++;
        if (r === "failed") await q("update push_subscriptions set last_day = $2 where endpoint = $1", [s.endpoint, s.last_day]);
      } catch (e) { console.error("reminder failed", e); }
    }
  };
  await Promise.all(Array.from({ length: 5 }, work));
  return out;
}

const g = globalThis as unknown as { __getinTick?: number };

/** Visitors also move reminders along: at most one run every 10 minutes across all servers. */
export async function tick() {
  if (Date.now() - (g.__getinTick ?? 0) < 5 * 60_000) return null;
  g.__getinTick = Date.now();
  const mine = await one(
    `insert into app_config (key, value) values ('tick', '1')
     on conflict (key) do update set updated_at = now() where app_config.updated_at < now() - interval '10 minutes' returning key`);
  return mine ? sendDueReminders() : null;
}
