import type { Section } from "@/lib/sections";
import { q } from "./db";

/** Counting visits. Days are counted in the owner's time zone. */
const TZ = "Asia/Tashkent";
export const TODAY = `(now() at time zone '${TZ}')::date`;
export const dayOf = (col: string) => `(${col} at time zone '${TZ}')::date`;

export async function trackUser(userId: string, section: Section) {
  await q(
    `insert into activity (user_id, day, section) values ($1, ${TODAY}, $2)
     on conflict (user_id, day, section) do update set opens = activity.opens + 1, last_at = now()`, [userId, section]);
}

/** Guests are only counted: nothing here says who they are. */
export async function trackGuest(section: Section, firstToday: boolean) {
  const keys = [`guest:section:${section}`, ...(firstToday ? ["guest:visitors"] : [])];
  for (const key of keys) {
    await q(
      `insert into usage_counters (key, day, count) values ($1, ${TODAY}, 1)
       on conflict (key, day) do update set count = usage_counters.count + 1`, [key]);
  }
}
