/** Exam dates and pace: which sitting fits the student, and how much preparation it takes. */
import { deadlineMonth } from "../engine";
import { allGaps } from "../coach";
import type { Extra } from "../store";
import type { StudentProfile, TestType, University } from "../types";
import { addDays, daysBetween, maxD, weekday } from "./dates";

export interface SatDate { date: string; reg: string; approx?: boolean }
export const SAT_DATES: SatDate[] = [
  { date: "2027-03-06", reg: "2027-02-19" },
  { date: "2027-05-01", reg: "2027-04-16" },
  { date: "2027-06-05", reg: "2027-05-21" },
  { date: "2027-08-28", reg: "2027-08-13", approx: true },
  { date: "2027-10-02", reg: "2027-09-17", approx: true },
  { date: "2027-11-06", reg: "2027-10-22", approx: true },
  { date: "2027-12-04", reg: "2027-11-19", approx: true },
];

/** Known sittings plus estimates for later years (same Saturdays as usual), marked approx until College Board publishes them. */
export function satDates(untilYear: number): SatDate[] {
  const out = [...SAT_DATES];
  const known = Number(SAT_DATES[SAT_DATES.length - 1].date.slice(0, 4));
  for (let y = known + 1; y <= Math.min(untilYear, known + 6); y++)
    for (const [m, nth] of [[3, 1], [5, 1], [6, 1], [8, 4], [10, 1], [11, 1], [12, 1]]) {
      const first = `${y}-${String(m).padStart(2, "0")}-01`;
      const date = addDays(first, ((5 - weekday(first) + 7) % 7) + (nth - 1) * 7);
      out.push({ date, reg: addDays(date, -15), approx: true });
    }
  return out;
}

/** The share of weekly study time exams may take. The rest belongs to the project, essays, school and the application. */
export const EXAM_SHARE = 0.42;

export interface ExamPlan {
  test: TestType;
  current: number | null;
  target: number;
  date: string | null;
  regDeadline?: string;
  daysLeft: number | null;
  hoursNeeded: number;
  minutesPerDay: number;
  dateIsSuggested: boolean;
  /** Suggested or future date that the organisers have not confirmed. */
  approx?: boolean;
  /** The student's own date has passed and the target is still not reached: the result has to be entered. */
  pastDate?: string;
  onTrack: boolean | null;
}

const EXAMS: TestType[] = ["SAT", "ACT", "IELTS", "TOEFL"];

/** The season the plan leads to. A graduation year that is already over means applying in the next season. */
export function seasonYear(profile: Pick<StudentProfile, "graduationYear">, date: string) {
  const year = Number(date.slice(0, 4));
  const now = date > `${year}-08-31` ? year + 1 : year;
  return Math.min(now + 5, Math.max(now, Math.round(profile.graduationYear) || now));
}

export const deadlineDates = (u: University, g: number) =>
  u.deadlines.map((d) => ({ type: d.type, date: `${deadlineMonth(g, d.month, d.day).ym}-${String(d.day).padStart(2, "0")}` }));

/** Dates from the "register for ..." tasks of the plan: ticked ones and ones that were shown. */
function seenDates(extra: Partial<Pick<Extra, "tasksDone" | "offered">>, test: TestType) {
  const mark = `:docs:${test.toLowerCase()}-reg-`;
  const of = (days?: Record<string, string[]>) => [...new Set(Object.values(days ?? {}).flat().filter((x) => x.includes(mark)).map((x) => x.split(mark)[1]))].sort().reverse();
  return { booked: of(extra.tasksDone), offered: of(extra.offered) };
}

export function examPlans(profile: StudentProfile, unis: University[], extra: Pick<Extra, "examDates"> & Partial<Pick<Extra, "tasksDone" | "offered">>, date: string): ExamPlan[] {
  const g = seasonYear(profile, date);
  const gaps = allGaps(profile, unis).filter((x) => (x.requirement.kind === "standardized_test" || x.requirement.kind === "english_test") && x.status !== "met" && x.status !== "not_applicable" && x.requirement.importance !== "not_used" && x.requirement.importance !== "optional");
  const need = new Map<TestType, { target: number; limit: string }>();
  for (const x of gaps) {
    const [t, v] = (x.target ?? "").split(" ");
    const test = t as TestType;
    if (!EXAMS.includes(test)) continue;
    const uni = unis.find((u) => u.id === x.universityId);
    // Results take about two weeks, so the sitting has to be earlier than the last deadline that needs it.
    const limit = uni ? maxD("", ...deadlineDates(uni, g).map((d) => addDays(d.date, -14))) : "";
    const old = need.get(test);
    need.set(test, { target: Math.max(old?.target ?? 0, Number(v)), limit: maxD(old?.limit ?? "", limit) });
  }
  const weekly = Math.max(3, profile.hoursPerWeek || 8) * 60 * EXAM_SHARE;
  const out: ExamPlan[] = [];
  let admissions: string | null = null; // date of the SAT/ACT, the English test comes after it
  for (const test of EXAMS) {
    const n = need.get(test);
    if (!n) continue;
    const { target } = n;
    const limit = n.limit || `${g}-01-01`;
    const current = profile.tests.find((x) => x.type === test)?.score ?? null;
    const gap = current === null ? (test === "SAT" ? Math.max(100, target - 1100) : test === "IELTS" ? Math.max(1, target - 5.5) : 6) : Math.max(0, target - current);
    const hours = test === "SAT" ? Math.round(gap / 1.6) : test === "ACT" ? gap * 8 : test === "IELTS" ? Math.round(gap * 90) : Math.round(gap * 3);
    const ready = addDays(date, Math.ceil((hours * 60) / weekly) * 7);

    const own = extra.examDates?.[test] ?? null;
    const past = own && own < date ? own : undefined;
    let d = own && !past ? own : null;
    let approx = false;
    const suggested = !d;
    const sat = satDates(g);
    // A date the student has already seen or registered for stays put instead of sliding forward every day.
    if (!d) {
      const seen = seenDates(extra, test);
      d = seen.booked.find((x) => x >= date) ?? seen.offered.find((x) => x <= limit && (test === "SAT" ? sat.some((s) => s.date === x && s.reg >= date) : daysBetween(date, x) >= 14)) ?? null;
    }
    if (!d && test === "SAT") {
      const can = sat.filter((x) => daysBetween(date, x.reg) >= 7 && x.date <= limit);
      // Enough time to prepare, and still before the application autumn so that a second try is possible.
      const pick = can.find((x) => x.date >= `${g - 1}-03-01` && x.date >= ready && x.date <= `${g - 1}-08-31`) ?? can.filter((x) => x.date <= `${g - 1}-08-31`).pop() ?? can[0];
      d = pick?.date ?? null;
    } else if (!d) {
      const soonest = addDays(date, 21);
      if (soonest <= limit) {
        const wish = maxD(addDays(date, 56), test === "ACT" ? `${g - 1}-04-10` : admissions ? addDays(admissions, 42) : `${g - 1}-04-15`);
        d = wish > limit ? limit : wish;
        const sat6 = addDays(d, 5 - weekday(d));
        d = sat6 <= limit && sat6 >= soonest ? sat6 : d;
      }
    }
    const known = test === "SAT" ? sat.find((x) => x.date === d) : undefined;
    if (known?.approx) approx = true;
    if (d && (test === "SAT" || test === "ACT")) admissions = maxD(admissions ?? "", d);

    const daysLeft = d ? daysBetween(date, d) : null;
    const perDay = daysLeft && daysLeft > 0 ? Math.min(180, Math.max(20, Math.round(((hours * 60) / daysLeft) / 5) * 5)) : 45;
    out.push({ test, current, target, date: d, regDeadline: known?.reg, daysLeft, hoursNeeded: hours, minutesPerDay: perDay, dateIsSuggested: suggested, approx, pastDate: past, onTrack: daysLeft === null ? null : perDay * 7 <= profile.hoursPerWeek * 60 * 0.7 });
  }
  return out.sort((a, b) => (a.daysLeft ?? 9999) - (b.daysLeft ?? 9999));
}
