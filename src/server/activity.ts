import { universityById } from "@/data/universities";
import type { ActivityDay, FeedItem, OverviewData, Period, UserDetail } from "@/lib/admin";
import type { Section } from "@/lib/sections";
import { addDays, cohorts, comeBack, funnel, realDay, splits, toRow, type Student } from "./analytics";
import { HttpError } from "./auth";
import { aiConfig } from "./claude";
import { one, q } from "./db";
import { dayOf, TODAY } from "./track";

/**
 * Who uses the site and what for. Counts and section names only: essays, mentor chats, grades and scores never leave through here.
 */
const text = (col: string) => `to_char(${col}, 'YYYY-MM-DD')`;
const obj = (json: string) => `(case when jsonb_typeof(${json}) = 'object' then ${json} else '{}'::jsonb end)`;
const arr = (json: string) => `(case when jsonb_typeof(${json}) = 'array' then ${json} else '[]'::jsonb end)`;
const len = (json: string) => `jsonb_array_length(${arr(json)})`;
/** Sessions last 180 days and are renewed on visits (see auth.ts), so their expiry tells the last visit. */
const SESSION_SEEN = "(expires_at - interval '180 days')";
const USERS_MAX = 1000;

/**
 * Every day on which a user did something we know about, as text. Saved progress keeps the days of finished tasks and of opened
 * overviews, so this reaches back before visits were counted. Those days come from the browser: anything that is not
 * a real day between sign-up and today (a wrong clock, a damaged file) is dropped in students().
 */
const ACTIVE = `
  select user_id, ${text("day")} as day from activity
  union select user_id, ${text(dayOf("created_at"))} from mentor_messages where role = 'user'
  union select user_id, ${text(dayOf("updated_at"))} from user_state
  union select user_id, ${text(dayOf(SESSION_SEEN))} from sessions
  union select user_id, e.key from user_state, jsonb_each(${obj("data->'extra'->'tasksDone'")}) e where ${len("e.value")} > 0
  union select user_id, h->>'date' from user_state, jsonb_array_elements(${arr("data->'extra'->'history'")}) h
  union select id, ${text(dayOf("created_at"))} from users`;

/** One record per student, latest first. */
const students = async (where = "", params: unknown[] = []) => (await q<Student>(
  `with active as (${ACTIVE}),
     d as (select a.user_id, array_agg(a.day order by a.day) as days from active a join users u on u.id = a.user_id
       where a.day ~ '^\\d{4}-\\d\\d-\\d\\d$' and a.day between ${text(dayOf("u.created_at"))} and ${text(TODAY)} group by a.user_id),
     r as (select u.id, u.name, u.email, u.created_at, u.google_sub is not null as google,
         greatest(u.created_at, s.updated_at, se.at, a.at, m.at) as seen_at,
         left(s.data->'profile'->>'country', 60) as country, left(s.data->'profile'->>'grade', 10) as grade, left(s.data->'profile'->>'major', 80) as major, left(s.data->>'locale', 5) as locale,
         (select array_agg(t->>'universityId') from jsonb_array_elements(${arr("s.data->'profile'->'targets'")}) t where t->>'universityId' is not null) as unis,
         (select coalesce(sum(${len("e.value")}), 0)::int from jsonb_each(${obj("s.data->'extra'->'tasksDone'")}) e) as tasks,
         ${len("s.data->'extra'->'essays'")} as essays, coalesce(m.n, 0) as messages, coalesce(i.n, 0) as ideas, a.sections, d.days
       from users u
       left join d on d.user_id = u.id
       left join user_state s on s.user_id = u.id
       left join (select user_id, max(${SESSION_SEEN}) as at from sessions group by user_id) se on se.user_id = u.id
       left join (select user_id, count(*)::int as n, max(created_at) as at from mentor_messages where role = 'user' group by user_id) m on m.user_id = u.id
       left join (select user_id, count(*)::int as n from niche_ideas group by user_id) i on i.user_id = u.id
       left join (select user_id, max(at) as at, array_agg(section order by n desc, section) as sections
         from (select user_id, section, max(last_at) as at, count(*) as n from activity group by user_id, section) x group by user_id) a on a.user_id = u.id
       ${where})
   select *, ${text(dayOf("created_at"))} as created, ${text(dayOf("seen_at"))} as seen from r order by seen_at desc`, params)).map((s) => ({ ...s, days: s.days.filter(realDay) }));

export async function overview(period: Period): Promise<OverviewData> {
  const cfg = aiConfig();
  // AI limits start over at midnight UTC (see bump in auth.ts); everything else here follows Tashkent days.
  const used = "case when key like 'mentor:%' then least(count, $1::int) else least(count, $2::int) end";
  const limits = [cfg.mentorDaily, cfg.aiDaily];
  const [today, all, guests, messages, sections, guestSections, aiDays, aiToday, feedback, feed] = await Promise.all([
    one<{ day: string }>(`select ${text(TODAY)} as day`),
    students(),
    q<{ day: string; n: number }>(`select ${text("day")} as day, sum(count)::int as n from usage_counters where key = 'guest:visitors' and day > ${TODAY} - $1::int group by 1`, [period * 2]),
    q<{ day: string; n: number }>(`select ${text(dayOf("created_at"))} as day, count(*)::int as n from mentor_messages where role = 'user' and ${dayOf("created_at")} > ${TODAY} - $1::int group by 1`, [period * 2]),
    q<{ section: Section; users: number }>(`select section, count(distinct user_id)::int as users from activity where day > ${TODAY} - $1::int group by section`, [period]),
    q<{ section: Section; opens: number }>(`select substr(key, 15) as section, sum(count)::int as opens from usage_counters where key like 'guest:section:%' and day > ${TODAY} - $1::int group by key`, [period]),
    q<{ day: string; n: number }>(`select ${text("day")} as day, sum(${used})::int as n from usage_counters where (key like 'mentor:%' or key like 'ai:%') and day > ${TODAY} - $3::int group by 1`, [...limits, period]),
    one<{ mentor: number; other: number; full: number }>(
      `select coalesce(sum(${used}) filter (where key like 'mentor:%'), 0)::int as mentor, coalesce(sum(${used}) filter (where key like 'ai:%'), 0)::int as other,
         (count(distinct split_part(key, ':', 2)) filter (where count >= case when key like 'mentor:%' then $1::int else $2::int end))::int as "full"
       from usage_counters where (key like 'mentor:%' or key like 'ai:%') and day = (now() at time zone 'UTC')::date`, limits),
    one<{ n: number }>("select count(*)::int as n from feedback where status = 'new'"),
    q<FeedItem>(
      `select e.kind, e.at, e.what, e.n, u.id as "userId", coalesce(nullif(u.name, ''), u.email) as who from (
         (select 'signup' as kind, created_at as at, null as what, 1 as n, id as user_id from users order by created_at desc limit 60)
         union all (select 'visit', last_at, section, opens, user_id from activity order by day desc, last_at desc limit 60)
         union all (select 'mentor', max(created_at), null, count(*)::int, user_id from mentor_messages where role = 'user' and created_at > now() - interval '30 days' group by user_id, ${dayOf("created_at")} order by 2 desc limit 60)
         union all (select 'ideas', max(created_at), null, count(*)::int, user_id from niche_ideas where created_at > now() - interval '30 days' group by user_id, ${dayOf("created_at")} order by 2 desc limit 60)
         union all (select 'feedback', created_at, kind, 1, user_id from feedback order by id desc limit 60)
       ) e left join users u on u.id = e.user_id order by e.at desc limit 60`),
  ]);
  const now = today!.day;
  const from = addDays(now, 1 - period);
  const before = addDays(from, -period);
  const per = (rows: { day: string; n: number }[]) => new Map(rows.map((r) => [r.day, r.n]));
  const g = per(guests), m = per(messages), ai = per(aiDays);
  const active = new Map<string, number>(), signups = new Map<string, number>();
  for (const s of all) {
    signups.set(s.created, (signups.get(s.created) ?? 0) + 1);
    for (const d of s.days) active.set(d, (active.get(d) ?? 0) + 1);
  }
  const days = Array.from({ length: period }, (_, i) => addDays(from, i));
  const sum = (x: Map<string, number>) => ({
    now: days.reduce((n, d) => n + (x.get(d) ?? 0), 0),
    before: days.reduce((n, d) => n + (x.get(addDays(d, -period)) ?? 0), 0),
  });
  const guestOpens = new Map(guestSections.map((x) => [x.section, x.opens]));
  const opened = new Map(sections.map((x) => [x.section, x.users]));
  return {
    period, users: all.length,
    measures: {
      active: { now: all.filter((s) => s.days.some((d) => d >= from)).length, before: all.filter((s) => s.days.some((d) => d >= before && d < from)).length },
      signups: sum(signups), guests: sum(g), messages: sum(m),
    },
    days: days.map((day) => ({ day, active: active.get(day) ?? 0, signups: signups.get(day) ?? 0, guests: g.get(day) ?? 0, messages: m.get(day) ?? 0 })),
    funnel: funnel(all, from), back: comeBack(all, now), cohorts: cohorts(all, now), splits: splits(all),
    sections: [...new Set([...opened.keys(), ...guestOpens.keys()])]
      .map((section) => ({ section, users: opened.get(section) ?? 0, guestOpens: guestOpens.get(section) ?? 0 }))
      .sort((a, b) => b.users - a.users || b.guestOpens - a.guestOpens),
    ai: {
      days: days.map((day) => ({ day, value: ai.get(day) ?? 0 })), mentorToday: aiToday!.mentor, otherToday: aiToday!.other, full: aiToday!.full,
      mentorLimit: cfg.mentorDaily, otherLimit: cfg.aiDaily, provider: cfg.provider,
    },
    feedbackNew: feedback!.n, feed, list: all.slice(0, USERS_MAX).map((s) => toRow(s, now)),
  };
}

export async function userDetail(id: string): Promise<UserDetail> {
  const [today, rows, visits, messages] = await Promise.all([
    one<{ day: string }>(`select ${text(TODAY)} as day`),
    students("where u.id = $1", [id]),
    q<{ day: string; section: Section; opens: number; last_at: string }>(
      `select ${text("day")} as day, section, opens, last_at from activity where user_id = $1 and day > ${TODAY} - 90 order by day desc, last_at desc`, [id]),
    q<{ day: string; n: number }>(
      `select ${text(dayOf("created_at"))} as day, count(*)::int as n from mentor_messages
       where user_id = $1 and role = 'user' and created_at > now() - interval '90 days' group by 1`, [id]),
  ]);
  const s = rows[0];
  if (!s) throw new HttpError(404, "no_user");
  const days = new Map<string, ActivityDay>();
  const at = (day: string) => days.get(day) ?? days.set(day, { day, visits: [], messages: 0 }).get(day)!;
  for (const v of visits) at(v.day).visits.push({ section: v.section, opens: v.opens, last_at: v.last_at });
  for (const x of messages) at(x.day).messages = x.n;
  return {
    user: toRow(s, today!.day), active: s.days, today: today!.day,
    unis: (s.unis ?? []).slice(0, 40).flatMap((u) => universityById(u)?.name ?? []),
    days: [...days.values()].sort((a, b) => b.day.localeCompare(a.day)),
  };
}
