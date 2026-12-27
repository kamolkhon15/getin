/**
 * The plan: every day from today until the student leaves for university.
 *
 * Work is cut into units (units.ts) and grouped into streams: exam, project, contest, field, essays, documents, ...
 * Each stream has a window and a rhythm; the scheduler walks the calendar day by day and gives each day to the streams
 * that have waited longest, within the hours the student has. Rules that keep it a real plan and not a list of drills:
 * - exams get fixed weekdays (three a week, four in the last five weeks) and at most ~42% of the time;
 * - what is finished never comes back, what is skipped returns on the stream's next turn, dates move by themselves;
 * - today's page of this plan is exactly the list in "Tasks": one source for the day, the week and the whole road.
 * Nothing is stored: the plan is rebuilt from the profile and the history, so it always fits what really happened.
 */
import { allGaps, type Area, type DailyTask } from "../coach";
import { shortUni } from "../fields";
import type { Extra } from "../store";
import type { Locale, StudentProfile, University } from "../types";
import { addDays, daysBetween, maxD, minD, mondayOf, weekday } from "./dates";
import { deadlineDates, examPlans, EXAM_SHARE, satDates, seasonYear, type ExamPlan } from "./exams";
import * as U from "./units";
import type { Text, Unit } from "./units";

export type { Text } from "./units";
export type StageId = "base" | "profile" | "results" | "apply" | "wait" | "move";
export interface Stage { id: StageId; from: string; to: string }
export interface PlanDay { date: string; tasks: DailyTask[] }
export interface Mark { date: string; title: Text; area: Area; kind: "deadline" | "exam" | "result"; approx?: boolean }
export interface PlanWeek { from: string; to: string; stage: StageId; days: PlanDay[]; focus: Text[]; marks: Mark[]; minutes: number }
export interface Plan {
  start: string;
  end: string;
  /** First deadline still ahead. */
  apply: string | null;
  stages: Stage[];
  weeks: PlanWeek[];
  marks: Mark[];
  /** Minutes per area over the whole plan, biggest first. */
  balance: { area: Area; minutes: number }[];
  /** Exam pace: hours the plan really gives against the estimate. */
  exams: (ExamPlan & { planned: number })[];
  /** Tests that can no longer be taken before the deadlines. */
  late: ExamPlan[];
}

type History = Pick<Extra, "tasksDone" | "offered" | "examDates" | "niche">;
interface Stream {
  id: string;
  units: Unit[];
  loop?: Unit[];
  /** Days between sessions. */
  every: number;
  from: string;
  until: string;
  weight: number;
  /** Weekdays it may use (0 = Monday); all when missing. */
  days?: (d: string) => boolean;
  exam?: ExamPlan;
}

// ---------- calendar ----------

interface Cal { g: number; end: string; first: string | null; last: string; applyFrom: string; stages: Stage[]; deadlines: { uni: University; type: string; date: string }[] }

function calendar(profile: StudentProfile, unis: University[], date: string): Cal {
  const g = seasonYear(profile, date);
  const end = `${g}-08-31`;
  const deadlines = unis.flatMap((uni) => deadlineDates(uni, g).map((d) => ({ uni, ...d }))).sort((a, b) => a.date.localeCompare(b.date));
  const ahead = deadlines.filter((d) => d.date >= date);
  const first = ahead[0]?.date ?? null;
  // Without a list of universities the plan aims at the usual 1 January.
  const last = ahead[ahead.length - 1]?.date ?? deadlines[deadlines.length - 1]?.date ?? `${g}-01-01`;
  const season = deadlines[0]?.date ?? `${g}-01-01`;
  const applyFrom = addDays(season, -150);
  const results = addDays(applyFrom, -180);
  const strong = addDays(results, -210);
  const decided = minD(maxD(`${g}-05-15`, addDays(last, 14)), `${g}-08-10`);
  const cuts: [StageId, string][] = [["base", "0000-00-00"], ["profile", strong], ["results", results], ["apply", applyFrom], ["wait", minD(addDays(last, 1), decided)], ["move", decided]];
  const stages = cuts.map(([id, from], i): Stage => ({ id, from: maxD(from, date), to: i < cuts.length - 1 ? addDays(cuts[i + 1][1], -1) : end })).filter((s) => s.to >= date && s.from <= s.to);
  return { g, end, first, last, applyFrom, stages, deadlines: ahead };
}

// ---------- streams ----------

/** Exams keep Monday, Wednesday and Saturday; Friday joins when the date is close or two exams run together. */
const examDays = (n: number) => (d: string) => (n > 3 ? [0, 2, 4, 5] : [0, 2, 5]).includes(weekday(d));

function streams(profile: StudentProfile, unis: University[], extra: History, date: string, c: Cal, exams: ExamPlan[]): Stream[] {
  const { g, end, last, applyFrom } = c;
  const out: Stream[] = [];
  const add = (s: Partial<Stream> & Pick<Stream, "id" | "units" | "every">) => out.push({ from: date, until: end, weight: 1, ...s });
  const gaps = allGaps(profile, unis).filter((x) => x.status !== "met" && x.status !== "not_applicable");
  // Essays, letters and research are only worth doing for applications that can still be sent.
  const open = unis.length ? unis.filter((u) => c.deadlines.some((d) => d.uni.id === u.id)) : [];
  const still = (k: string) => open.some((u) => u.requirements.some((r) => r.kind === k && r.importance !== "not_used"));
  const rush = !!c.first && daysBetween(date, c.first) <= 45;
  const needs = (k: string) => gaps.some((x) => x.requirement.kind === k);
  const school = (d: string) => !["07", "08"].includes(d.slice(5, 7));

  const weekly = Math.max(3, profile.hoursPerWeek || 8) * 60 * EXAM_SHARE;
  let free = date; // the second exam starts when the first is nearly over
  for (const ex of exams) {
    add({ id: `reg-${ex.test}`, units: U.examRegistration(ex), every: 5, weight: 2 });
    if (!ex.date) continue;
    const need = Math.min(230, Math.max(70, Math.ceil((ex.hoursNeeded * 60) / weekly) * 7));
    const from = maxD(date, minD(maxD(addDays(ex.date, -need), free), addDays(ex.date, -84)));
    free = addDays(ex.date, -28);
    add({ id: `exam-${ex.test}`, units: U.examUnits(ex), loop: U.examLoop(ex.test), every: 2, from, until: addDays(ex.date, -1), weight: 3, exam: ex });
  }
  const english = exams.find((x) => U.examArea(x.test) === "english");
  const englishFrom = english && out.find((s) => s.id === `exam-${english.test}`)?.from;
  if (english && englishFrom && englishFrom > date) add({ id: "english", units: [], loop: U.ENGLISH_LOOP, every: 4, until: addDays(englishFrom, -1) });

  add({ id: "grades", units: [], loop: U.GRADES_LOOP, every: needs("grades") ? 4 : 9, until: `${g}-06-10`, days: school });
  add({ id: "project", units: U.projectUnits(profile, extra, date, projectToday(extra, date)), loop: U.PROJECT_LOOP, every: 4, until: last, weight: 1.3 });
  add({ id: "project-after", units: [], loop: U.PROJECT_LOOP, every: 7, from: addDays(last, 1), until: `${g}-06-30` });
  add({ id: "subject", units: U.subjectUnits(profile), loop: U.subjectLoop(profile), every: 5 });
  add({ id: "activities", units: U.activityUnits(profile), loop: U.ACTIVITY_LOOP, every: needs("extracurricular") ? 5 : 8, until: `${g}-05-31` });
  add({ id: "unis", units: U.uniUnits(profile, unis.length ? open : []), every: Math.min(12, Math.max(2, Math.floor(daysBetween(date, maxD(addDays(applyFrom, 60), addDays(date, 14))) / (unis.length * 2 + 3)))), until: last });
  const essays = U.essayUnits(open);
  const essayFrom = maxD(date, addDays(applyFrom, -20));
  // Spread over the time before the first deadline, or before the last one when the first is almost here.
  const essayBy = addDays(c.first && daysBetween(date, c.first) > 30 ? c.first : last, -10);
  add({ id: "essays", units: essays, every: Math.min(6, Math.max(1, Math.floor(daysBetween(essayFrom, essayBy) / Math.max(1, essays.length)))), from: essayFrom, until: last, weight: 1.6 });
  if (still("essays")) add({ id: "diary", units: [], loop: U.ESSAY_DIARY, every: 14, until: addDays(applyFrom, -21) });
  if (still("recommendations")) {
    const [list, sheet, ask, remind, thanks] = U.recUnits();
    const r = addDays(applyFrom, -60);
    add({ id: "recs", every: rush ? 1 : 6, from: maxD(date, r), weight: 1.7, units: [list, sheet, ask, { ...remind, from: addDays(c.first ?? last, -21) }, { ...thanks, from: addDays(last, 5) }] });
  }
  add({ id: "docs", units: U.docUnits(profile, unis), every: 8, from: maxD(date, addDays(applyFrom, -60)), until: `${g}-05-31`, weight: 1.3 });
  const adm = U.admissionUnits(profile, unis);
  // UK admissions tests are sat in October, or in January for some courses.
  add({ id: "admission", units: adm.uk, every: 3, from: maxD(date, `${g - 1}-05-20`), until: `${g - 1}-10-12`, weight: 1.6 });
  for (const x of adm.other) {
    const dl = maxD("", ...c.deadlines.filter((d) => d.uni.id === x.uni.id).map((d) => d.date));
    if (dl) add({ id: `admission-${x.uni.id}`, units: x.units, every: 4, from: maxD(date, addDays(dl, -150)), until: dl, weight: 1.4 });
  }
  const lang = unis.filter((u) => gaps.some((x) => x.universityId === u.id && x.requirement.kind === "language_other"));
  if (lang.length) add({ id: "language", units: lang.flatMap(U.languageUnits), loop: U.LANGUAGE_LOOP, every: 3, until: last });
  if (needs("interview")) add({ id: "interview", units: U.interviewUnits(), every: 6, from: maxD(date, addDays(c.first ?? last, -45)), until: `${g}-04-10`, weight: 1.4 });
  add({ id: "apply", units: c.deadlines.flatMap((d) => U.applyUnits(d.uni, d.type, d.date)).sort((a, b) => a.due!.localeCompare(b.due!)), every: 1, weight: 2.5 });
  add({ id: "after", units: U.afterUnits(profile, unis, g, last), every: 5, from: addDays(last, 1), weight: 1.8 });
  add({ id: "review", units: [], loop: U.REVIEW_LOOP, every: 7, days: (d) => weekday(d) === 6, weight: 4 });
  return out.filter((s) => s.until >= date && (s.units.length || s.loop));
}

const projectToday = (extra: History, date: string) => new Set((extra.tasksDone[date] ?? []).filter((x) => x.includes(":project:")).map((x) => x.split(":project:")[1]));

// ---------- history ----------

/** Everything before today: finished units and when each area last had its turn (done or only offered). */
function past(extra: History, date: string) {
  const done = new Set<string>();
  const last = new Map<string, string>();
  const see = (id: string, d: string) => {
    const [, area, ...rest] = id.split(":");
    if (!area || !rest.length) return;
    if (d > (last.get(area) ?? "")) last.set(area, d);
    return `${area}:${rest.join(":")}`;
  };
  for (const [d, ids] of Object.entries(extra.tasksDone)) if (d < date) for (const id of ids) {
    const u = see(id, d);
    // Steps of an earlier project carry the same ids as the steps of the current one.
    if (u && !(u.startsWith("project:m") && extra.niche?.startedAt && d < extra.niche.startedAt)) done.add(u);
  }
  for (const [d, ids] of Object.entries(extra.offered ?? {})) if (d < date) for (const id of ids) see(id, d);
  return { done, last };
}

// ---------- scheduler ----------

const CAN_WAIT = new Set(["project", "subject", "activities", "diary", "english"]);
const round5 = (n: number) => Math.round(n / 5) * 5;

function* schedule(profile: StudentProfile, unis: University[], extra: History, steps: string[], date: string) {
  const c = calendar(profile, unis, date);
  const exams = examPlans(profile, unis, extra, date);
  const all = streams(profile, unis, extra, date, c, exams);
  const { done, last } = past(extra, date);
  const ticked = new Set(steps);
  /** When each area had its last turn: the same memory the real history gives, so tomorrow matches what today's plan promised. */
  const turn = last;
  const family = (s: Stream) => s.loop![0].id;
  const rounds = new Map<string, number>();
  for (const s of all) if (s.loop) rounds.set(family(s), s.loop.reduce((n, u) => n + [...done].filter((x) => x.startsWith(`${u.area}:${u.id}~`)).length, 0));
  const queue = new Map(all.map((s) => [s.id, s.units.filter((u) => !done.has(`${u.area}:${u.id}`) && !(u.step && ticked.has(u.step)))]));

  const next = (s: Stream, d: string): Unit | undefined => {
    const q = queue.get(s.id)!;
    for (let i = q.length - 1; i >= 0; i--) if (q[i].hard && q[i].due! < d) q.splice(i, 1);
    const open = q.filter((u) => !u.from || u.from <= d);
    const dated = open.filter((u) => u.due).sort((a, b) => a.due!.localeCompare(b.due!))[0];
    if (dated && (daysBetween(d, dated.due!) <= 10 || s.exam || !open.some((u) => !u.due))) return dated;
    if (open.length) return open[0];
    if (!s.loop || q.some((u) => !u.from)) return undefined;
    const k = rounds.get(family(s)) ?? 0;
    const u = s.loop[k % s.loop.length];
    return { ...u, id: `${u.id}~${k}` };
  };

  const daily = Math.max(45, ((profile.hoursPerWeek || 8) * 60) / 7);
  for (let d = date; d <= c.end; d = addDays(d, 1)) {
    const sunday = weekday(d) === 6;
    const max = daily < 75 ? 3 : daily < 130 ? 4 : 5;
    const active = exams.filter((ex) => all.some((s) => s.exam === ex && s.from <= d && d <= s.until));
    const close = active.some((ex) => daysBetween(d, ex.date!) <= 35);
    const perWeek = active.length > 1 || close ? 4 : 3;
    const examDay = all.some((s) => s.exam && s.from <= d && d <= s.until) && examDays(perWeek)(d);
    // Exam days are longer, the days between them lighter: the week still adds up to the student's hours.
    const cap = daily * (examDay ? 1.25 : sunday ? 0.75 : active.length ? 0.9 : 1);
    const free = exams.some((ex) => ex.date === d); // the exam day itself carries no other work

    const tasks: { unit: Unit; stream: Stream; minutes: number }[] = [];
    let left = cap;
    // In the last three weeks before a deadline unfinished applications push out everything that can wait.
    const deadline = c.deadlines.find((x) => x.date >= d);
    const crunch = !!deadline && daysBetween(d, deadline.date) <= 21 && all.some((s) => (s.id === "essays" || s.id === "recs") && s.from <= d && queue.get(s.id)!.some((u) => !u.from || u.from <= d));
    const pool = free ? all.filter((s) => s.id.startsWith("reg-")) : all.filter((s) => s.from <= d && d <= s.until && (!s.days || s.days(d)) && !(crunch && CAN_WAIT.has(s.id)));
    const score = (s: Stream, u: Unit) => {
      const t = turn.get(u.area);
      let r = t ? daysBetween(t, d) / s.every : 1.5;
      if (s.exam) r = examDays(perWeek)(d) || (u.due && u.due >= d && daysBetween(d, u.due) <= 1) ? 2 + Math.min(1, r / 10) : 0;
      if (u.due && !s.exam) { const slack = daysBetween(d, u.due); r += slack <= 3 ? 6 : slack <= 14 ? 0.5 : 0; }
      return { r, w: Math.min(r, 3) * s.weight + (u.due && !s.exam && daysBetween(d, u.due) <= 3 ? 20 : 0) };
    };
    let hadExam = false;
    while (tasks.length < max && left >= 15) {
      const cand = pool.flatMap((s) => {
        if (tasks.some((t) => t.stream === s) || (s.exam && hadExam)) return [];
        // One area a day: two streams may share it (applications and what follows, English and IELTS).
        const u = next(s, d);
        if (!u || tasks.some((t) => t.unit.area === u.area && u.area !== "apply" && u.area !== "docs")) return [];
        return [{ s, u, ...score(s, u) }];
      }).sort((a, b) => b.w - a.w);
      const pick = cand.find((x) => x.r >= 1) ?? (tasks.length < 2 ? cand.find((x) => x.r >= (tasks.length ? 0.6 : 0.3)) : undefined);
      if (!pick) break;
      const { s, u } = pick;
      let minutes = u.minutes;
      if (s.exam) {
        const sessions = Math.max(1, Math.round((daysBetween(d, s.until) + 1) * (perWeek / 7)));
        const pace = Math.min((daily * 7 * EXAM_SHARE) / perWeek, (s.exam.hoursNeeded * 60) / sessions / 0.8);
        minutes = u.due ? u.minutes : Math.max(25, Math.min(120, cap * 0.75, u.id.includes("-mock") ? Math.max(pace, u.minutes) : pace));
        hadExam = true;
      } else if (minutes > left) {
        const urgent = u.due && daysBetween(d, u.due) <= 3;
        // A piece that doesn't fit waits for a freer day, unless the day would stay almost empty.
        if (!urgent && (tasks.length >= 2 || (tasks.length && left < u.minutes * 0.6))) { pool.splice(pool.indexOf(s), 1); continue; }
        minutes = urgent ? minutes : Math.max(20, left);
      }
      minutes = Math.max(10, round5(minutes));
      tasks.push({ unit: u, stream: s, minutes });
      left -= minutes;
    }
    for (const t of tasks) {
      turn.set(t.unit.area, d);
      const q = queue.get(t.stream.id)!;
      const i = q.indexOf(t.unit);
      if (i >= 0) q.splice(i, 1);
      else rounds.set(family(t.stream), (rounds.get(family(t.stream)) ?? 0) + 1);
    }
    yield { date: d, tasks, c, exams };
  }
}

const say = (date: string, l: Locale) => {
  const M: Record<Locale, string[]> = {
    ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  };
  const m = M[l][Number(date.slice(5, 7)) - 1];
  return l === "uz" ? `${Number(date.slice(8))}-${m}` : `${Number(date.slice(8))} ${m}`;
};

function why(u: Unit, s: Stream, d: string): Text | undefined {
  if (s.exam?.date) {
    const ex = s.exam;
    const n = daysBetween(d, ex.date!);
    const from = (l: Locale) => (ex.current !== null ? { ru: `С ${ex.current} до ${ex.target}.`, en: `From ${ex.current} to ${ex.target}.`, uz: `${ex.current} dan ${ex.target} gacha.` } : { ru: `Цель ${ex.target}.`, en: `Target ${ex.target}.`, uz: `Maqsad ${ex.target}.` })[l];
    return {
      ru: `До ${ex.test} ${say(ex.date!, "ru")} осталось ${n} дн. ${from("ru")}`,
      en: `${n} days to the ${ex.test} on ${say(ex.date!, "en")}. ${from("en")}`,
      uz: `${ex.test} (${say(ex.date!, "uz")}) gacha ${n} kun. ${from("uz")}`,
    };
  }
  if (u.due) return { ru: `Успеть до ${say(u.due, "ru")}.`, en: `Due by ${say(u.due, "en")}.`, uz: `Muddat: ${say(u.due, "uz")}.` };
  if (u.key) return { ru: `После этого шага на карте закроется веха «${u.key.ru}».`, en: `This step completes a milestone on your map: “${u.key.en}”.`, uz: `Bu qadam xaritadagi «${u.key.uz}» marrasini yopadi.` };
  if (u.goal) return { ru: `Ведёт к цели: ${u.goal.ru}.`, en: `Leads to: ${u.goal.en}.`, uz: `Maqsad: ${u.goal.uz}.` };
  return undefined;
}

const toTask = (d: string, { unit, stream, minutes }: { unit: Unit; stream: Stream; minutes: number }): DailyTask => ({
  id: `${d}:${unit.area}:${unit.id}`, title: unit.title, area: unit.area, minutes,
  priority: stream.exam || (unit.due && daysBetween(d, unit.due) <= 14) || unit.key ? "high" : "medium",
  why: why(unit, stream, d), href: unit.href, ...(unit.due ? { fixed: true } : {}),
});

/** The plan's page for one day. */
export function dayTasks(profile: StudentProfile, unis: University[], extra: History, steps: string[], date: string): DailyTask[] {
  const first = schedule(profile, unis, extra, steps, date).next().value;
  return first ? first.tasks.map((t) => toTask(date, t)) : [];
}

/** The whole plan, from today to the start of university. */
export function buildPlan(profile: StudentProfile, unis: University[], extra: History, steps: string[], date: string): Plan {
  const weeks: PlanWeek[] = [];
  const marks: Mark[] = [];
  const minutes = new Map<Area, number>();
  const byExam = new Map<string, number>();
  let c = calendar(profile, unis, date);
  let exams: ExamPlan[] = [];
  const rows = new Map<string, { unit: Unit; stream: Stream }[]>();
  for (const day of schedule(profile, unis, extra, steps, date)) {
    ({ c, exams } = day);
    const from = mondayOf(day.date);
    let w = weeks[weeks.length - 1];
    if (!w || w.from !== from) {
      w = { from, to: addDays(from, 6), stage: "base", days: [], focus: [], marks: [], minutes: 0 };
      weeks.push(w);
      rows.set(from, []);
    }
    w.days.push({ date: day.date, tasks: day.tasks.map((t) => toTask(day.date, t)) });
    for (const t of day.tasks) {
      w.minutes += t.minutes;
      minutes.set(t.unit.area, (minutes.get(t.unit.area) ?? 0) + t.minutes);
      const test = t.stream.exam?.test ?? (t.stream.id === "english" ? exams.find((x) => U.examArea(x.test) === "english")?.test : undefined);
      if (test) byExam.set(test, (byExam.get(test) ?? 0) + t.minutes);
      if (t.unit.key) marks.push({ date: day.date, title: t.unit.key, area: t.unit.area, kind: "result" });
      rows.get(from)!.push(t);
    }
  }
  for (const ex of exams) if (ex.date && ex.date <= c.end) {
    marks.push({ date: ex.date, area: U.examArea(ex.test), kind: "exam", approx: ex.approx || ex.dateIsSuggested, title: { ru: `${ex.test}: цель ${ex.target}`, en: `${ex.test}: target ${ex.target}`, uz: `${ex.test}: maqsad ${ex.target}` } });
    const again = ex.test === "SAT" && satDates(c.g).find((x) => x.date > addDays(ex.date!, 20) && x.date <= addDays(c.last, -14));
    if (again) marks.push({ date: again.date, area: "sat", kind: "exam", approx: true, title: { ru: "Запасная дата SAT, если цель ещё не взята", en: "Backup SAT date if you're not at the target yet", uz: "Maqsadga yetmasang, SAT uchun zaxira sana" } });
  }
  const grouped = new Map<string, Mark & { names: string[] }>();
  for (const d of c.deadlines) {
    const key = `${d.date}:${d.type}`;
    const m = grouped.get(key) ?? { date: d.date, area: "apply" as Area, kind: "deadline" as const, title: { ru: "", en: "", uz: "" }, names: [] };
    m.names.push(shortUni(d.uni));
    const label = `${m.names.join(", ")}${d.type === "early" ? " (Early)" : ""}`;
    m.title = { ru: `Дедлайн: ${label}`, en: `Deadline: ${label}`, uz: `Muddat: ${label}` };
    grouped.set(key, m);
  }
  marks.push(...[...grouped.values()].map(({ names, ...m }) => { void names; return m; }));
  marks.sort((a, b) => a.date.localeCompare(b.date));

  for (const w of weeks) {
    const mid = maxD(date, minD(addDays(w.from, 3), c.end));
    w.stage = (c.stages.find((s) => s.from <= mid && mid <= s.to) ?? c.stages[c.stages.length - 1]).id;
    w.marks = marks.filter((m) => m.date >= w.from && m.date <= w.to);
    // The week in a few words: one result per area, one-off work before routine.
    const seen = new Set<Area>();
    const rank = (x: { unit: Unit; stream: Stream }) => (x.unit.due ? 0 : x.unit.key ? 1 : x.unit.id.includes("~") ? 4 : x.stream.exam ? 2 : 3);
    for (const x of [...rows.get(w.from)!].sort((a, b) => rank(a) - rank(b))) {
      if (w.focus.length >= 3 || seen.has(x.unit.area) || x.unit.area === "review") continue;
      seen.add(x.unit.area);
      w.focus.push(x.unit.title);
    }
  }
  return {
    start: date, end: c.end, apply: c.first, stages: c.stages, weeks, marks,
    balance: [...minutes].map(([area, m]) => ({ area, minutes: m })).sort((a, b) => b.minutes - a.minutes),
    exams: exams.filter((x) => x.date).map((x) => ({ ...x, planned: Math.round((byExam.get(x.test) ?? 0) / 60) })),
    late: exams.filter((x) => !x.date),
  };
}
