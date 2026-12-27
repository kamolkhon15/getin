import { homeName } from "@/lib/countries";
import { majorName, shortUni, UNDECIDED } from "@/lib/fields";
import { universityById } from "@/data/universities";
import { LOCALE_NAMES, isLocale } from "@/lib/lang";
import type { OverviewData, Share, Status, Step, UserRow } from "@/lib/admin";
import type { Section } from "@/lib/sections";

/** Numbers for the owner's page, worked out from one record per student. No database here. Days are "YYYY-MM-DD" strings. */
export interface Student {
  id: string; name: string; email: string; google: boolean; created_at: string; seen_at: string; created: string; seen: string;
  country: string | null; grade: string | null; major: string | null; locale: string | null;
  unis: string[] | null; tasks: number; essays: number; messages: number; ideas: number;
  sections: Section[] | null;
  /** Days with activity, sign-up day included, sorted. */
  days: string[];
}

export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/** False for impossible dates such as 2027-02-31. */
export const realDay = (day: string) => { const t = Date.parse(`${day}T00:00:00Z`); return !Number.isNaN(t) && new Date(t).toISOString().startsWith(day); };
/** Monday of the week. */
const weekOf = (day: string) => addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7));

const statusOf = (seen: string, today: string): Status => {
  const n = daysBetween(seen, today);
  return n < 7 ? "active" : n <= 30 ? "quiet" : "gone";
};
const hasProfile = (s: Student) => !!s.country && !!s.major;
const field = (s: Student) => (s.major === UNDECIDED ? "Ещё не решил" : s.major ? majorName({ major: s.major }, "ru") : "");

export function toRow(s: Student, today: string): UserRow {
  return {
    id: s.id, name: s.name, email: s.email, google: s.google, created_at: s.created_at, seen_at: s.seen_at, status: statusOf(s.seen, today),
    country: s.country ? homeName(s.country, "ru") : "", major: field(s), locale: s.locale ?? "", profile: hasProfile(s),
    // A new profile starts with grade 10, so the grade means nothing until the form is filled in.
    grade: hasProfile(s) ? s.grade ?? "" : "",
    targets: s.unis?.length ?? 0, tasks: s.tasks, essays: s.essays, messages: s.messages, ideas: s.ideas, days: s.days.length, sections: s.sections ?? [],
  };
}

const STEPS: [Step, (s: Student) => boolean][] = [
  ["signup", () => true], ["profile", hasProfile], ["targets", (s) => !!s.unis?.length], ["tasks", (s) => s.tasks > 0], ["returned", (s) => s.days.length > 1],
];
export function funnel(all: Student[], from: string): OverviewData["funnel"] {
  let left = all.filter((s) => s.created >= from);
  return STEPS.map(([step, ok]) => { left = left.filter(ok); return { step, n: left.length }; });
}

/** Only accounts for which the time in question has fully passed are counted. */
export function comeBack(all: Student[], today: string): OverviewData["back"] {
  const count = (list: Student[], ok: (s: Student) => boolean) => ({ n: list.filter(ok).length, of: list.length });
  return {
    nextDay: count(all.filter((s) => daysBetween(s.created, today) >= 2), (s) => s.days.includes(addDays(s.created, 1))),
    later: count(all.filter((s) => daysBetween(s.created, today) >= 14), (s) => s.days.some((d) => daysBetween(s.created, d) >= 7)),
  };
}

export function cohorts(all: Student[], today: string, weeks = 8): OverviewData["cohorts"] {
  const now = weekOf(today);
  return Array.from({ length: weeks }, (_, i) => addDays(now, -7 * i)).map((week, age) => {
    const group = all.filter((s) => weekOf(s.created) === week);
    const back = Array.from({ length: age + 1 }, (_, k) => { const w = addDays(week, 7 * k); return group.filter((s) => s.days.some((d) => weekOf(d) === w)).length; });
    return { week, size: group.length, back };
  }).filter((c) => c.size > 0);
}

const tally = (names: string[]): Share[] => {
  const m = new Map<string, number>();
  for (const n of names) if (n) m.set(n, (m.get(n) ?? 0) + 1);
  return [...m].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "ru"));
};
export function splits(all: Student[]): OverviewData["splits"] {
  const filled = all.filter(hasProfile);
  return {
    country: tally(filled.map((s) => homeName(s.country!, "ru"))),
    grade: tally(filled.map((s) => (s.grade ? `${s.grade} класс` : ""))),
    major: tally(filled.map(field)),
    locale: tally(all.map((s) => (isLocale(s.locale) ? LOCALE_NAMES[s.locale] : ""))),
    unis: tally(all.flatMap((s) => [...new Set(s.unis ?? [])].flatMap((id) => { const u = universityById(id); return u ? [shortUni(u)] : []; }))).slice(0, 10),
  };
}
