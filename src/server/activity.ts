import { universityById } from "@/data/universities";
import { homeName } from "@/lib/countries";
import { majorName } from "@/lib/fields";
import type { ActivityDay, FeedItem, OverviewData, UserDetail, UserRow } from "@/lib/admin";
import type { Section } from "@/lib/sections";
import { HttpError } from "./auth";
import { one, q } from "./db";

/**
 * Who uses the site and what for. Counts and section names only: essays, mentor chats, grades and scores never leave through here.
 * Days are counted in the owner's time zone.
 */
const TZ = "Asia/Tashkent";
const TODAY = `(now() at time zone '${TZ}')::date`;
const dayOf = (col: string) => `(${col} at time zone '${TZ}')::date`;
const len = (json: string) => `(case when jsonb_typeof(${json}) = 'array' then jsonb_array_length(${json}) else 0 end)`;
/** Sessions last 180 days and are renewed on visits (see auth.ts), so their expiry tells the last visit. */
const SESSION_SEEN = "(expires_at - interval '180 days')";
const USERS_MAX = 500;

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

/** Every day on which a user did something we know about. Reaches back before visits were counted. */
const ACTIVE = `
  select user_id, day from activity
  union select user_id, ${dayOf("created_at")} from mentor_messages where role = 'user'
  union select user_id, ${dayOf("updated_at")} from user_state
  union select user_id, ${dayOf(SESSION_SEEN)} from sessions
  union select id, ${dayOf("created_at")} from users`;

interface RawUser { id: string; name: string; email: string; created_at: string; seen_at: string; google: boolean; country: string | null; grade: string | null; major: string | null; targets: number; essays: number; messages: number; ideas: number; sections: Partial<Record<Section, number>> | null }

const userRows = async (where: string, params: unknown[]): Promise<UserRow[]> => {
  const rows = await q<RawUser>(
    `select u.id, u.name, u.email, u.created_at, u.google_sub is not null as google,
       greatest(u.created_at, s.updated_at, se.at, a.at, m.at) as seen_at,
       s.data->'profile'->>'country' as country, s.data->'profile'->>'grade' as grade, s.data->'profile'->>'major' as major,
       ${len("s.data->'profile'->'targets'")} as targets, ${len("s.data->'extra'->'essays'")} as essays,
       coalesce(m.n, 0) as messages, coalesce(i.n, 0) as ideas, a.sections
     from users u
     left join user_state s on s.user_id = u.id
     left join (select user_id, max(${SESSION_SEEN}) as at from sessions group by user_id) se on se.user_id = u.id
     left join (select user_id, count(*)::int as n, max(created_at) as at from mentor_messages where role = 'user' group by user_id) m on m.user_id = u.id
     left join (select user_id, count(*)::int as n from niche_ideas group by user_id) i on i.user_id = u.id
     left join (
       select user_id, max(at) as at, jsonb_object_agg(section, days) filter (where days > 0) as sections from (
         select user_id, section, max(last_at) as at, (count(*) filter (where day > ${TODAY} - 30))::int as days from activity group by user_id, section
       ) x group by user_id
     ) a on a.user_id = u.id
     ${where}`, params);
  return rows.map(({ country, grade, major, ...r }) => ({
    ...r,
    country: country ? homeName(country, "ru") : "",
    grade: grade ?? "",
    major: major ? majorName({ major }, "ru") : "",
    sections: r.sections ?? {},
  }));
};

export async function overview(): Promise<OverviewData> {
  const [totals, days, sections, guests, feed, users] = await Promise.all([
    one<OverviewData["totals"]>(
      `with active as (${ACTIVE}), u as (select ${dayOf("created_at")} as day from users)
       select (select count(*) from u)::int as users,
         (select count(*) from u where day = ${TODAY})::int as "newToday",
         (select count(*) from u where day > ${TODAY} - 7)::int as "newWeek",
         (select count(*) from u where day > ${TODAY} - 14 and day <= ${TODAY} - 7)::int as "newPrevWeek",
         (select count(distinct user_id) from active where day = ${TODAY})::int as "activeToday",
         (select count(distinct user_id) from active where day > ${TODAY} - 7)::int as "activeWeek",
         (select coalesce(sum(count), 0) from usage_counters where key = 'guest:visitors' and day = ${TODAY})::int as "guestsToday",
         (select coalesce(sum(count), 0) from usage_counters where key = 'guest:visitors' and day > ${TODAY} - 7)::int as "guestsWeek",
         (select count(*) from feedback)::int as feedback`),
    q<OverviewData["days"][number]>(
      `with active as (${ACTIVE}),
         a as (select day, count(distinct user_id)::int as n from active group by day),
         s as (select ${dayOf("created_at")} as day, count(*)::int as n from users group by 1)
       select to_char(d, 'YYYY-MM-DD') as day, coalesce(s.n, 0) as signups, coalesce(a.n, 0) as active
       from generate_series((${TODAY} - 29)::timestamp, ${TODAY}::timestamp, interval '1 day') d
       left join a on a.day = d::date left join s on s.day = d::date order by d`),
    q<{ section: Section; users: number; opens: number }>(
      `select section, count(distinct user_id)::int as users, sum(opens)::int as opens from activity where day > ${TODAY} - 30 group by section`),
    q<{ section: Section; opens: number }>(
      `select substr(key, 15) as section, sum(count)::int as opens from usage_counters where key like 'guest:section:%' and day > ${TODAY} - 30 group by key`),
    q<FeedItem>(
      `select e.kind, e.at, e.what, e.n, u.id as "userId", coalesce(nullif(u.name, ''), u.email) as who from (
         (select 'signup' as kind, created_at as at, null as what, 1 as n, id as user_id from users order by created_at desc limit 40)
         union all (select 'visit', last_at, section, opens, user_id from activity order by day desc, last_at desc limit 40)
         union all (select 'mentor', max(created_at), null, count(*)::int, user_id from mentor_messages where role = 'user' and created_at > now() - interval '30 days' group by user_id, ${dayOf("created_at")} order by 2 desc limit 40)
         union all (select 'ideas', max(created_at), null, count(*)::int, user_id from niche_ideas where created_at > now() - interval '30 days' group by user_id, ${dayOf("created_at")} order by 2 desc limit 40)
         union all (select 'feedback', created_at, kind, 1, user_id from feedback order by id desc limit 40)
       ) e left join users u on u.id = e.user_id order by e.at desc limit 40`),
    userRows(`order by seen_at desc limit ${USERS_MAX}`, []),
  ]);
  const guestOpens = new Map(guests.map((x) => [x.section, x.opens]));
  const known = new Map(sections.map((x) => [x.section, x]));
  const all = [...new Set([...known.keys(), ...guestOpens.keys()])];
  return {
    totals: totals!, days, feed, users,
    sections: all.map((section) => ({ section, users: known.get(section)?.users ?? 0, opens: known.get(section)?.opens ?? 0, guestOpens: guestOpens.get(section) ?? 0 }))
      .sort((a, b) => b.users - a.users || b.opens + b.guestOpens - a.opens - a.guestOpens),
  };
}

export async function userDetail(id: string): Promise<UserDetail> {
  const [rows, targets, visits, messages] = await Promise.all([
    userRows("where u.id = $1", [id]),
    q<{ id: string | null }>(
      `select t->>'universityId' as id from user_state s, jsonb_array_elements(case when jsonb_typeof(s.data->'profile'->'targets') = 'array' then s.data->'profile'->'targets' else '[]'::jsonb end) t
       where s.user_id = $1 limit 40`, [id]),
    q<{ day: string; section: Section; opens: number; last_at: string }>(
      `select to_char(day, 'YYYY-MM-DD') as day, section, opens, last_at from activity where user_id = $1 and day > ${TODAY} - 90 order by day desc, last_at desc`, [id]),
    q<{ day: string; n: number }>(
      `select to_char(${dayOf("created_at")}, 'YYYY-MM-DD') as day, count(*)::int as n from mentor_messages
       where user_id = $1 and role = 'user' and created_at > now() - interval '90 days' group by 1`, [id]),
  ]);
  if (!rows[0]) throw new HttpError(404, "no_user");
  const days = new Map<string, ActivityDay>();
  const at = (day: string) => days.get(day) ?? days.set(day, { day, visits: [], messages: 0 }).get(day)!;
  for (const v of visits) at(v.day).visits.push({ section: v.section, opens: v.opens, last_at: v.last_at });
  for (const m of messages) at(m.day).messages = m.n;
  return {
    user: rows[0],
    unis: targets.flatMap((t) => (t.id ? universityById(t.id)?.name ?? [] : [])),
    days: [...days.values()].sort((a, b) => b.day.localeCompare(a.day)),
  };
}
