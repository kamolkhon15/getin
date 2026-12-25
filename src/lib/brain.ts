import { fmtDateL, tx, uzOn } from "@/lib/lang";
/**
 * Getin Brain: the part that "thinks" about the student every day.
 *
 * Everyone knows you need SAT, IELTS and essays. The brain decides WHAT to do TODAY and adapts:
 * - exam pace: days to the exam date x points to gain -> minutes per day, today's session;
 * - adherence: which areas the student keeps skipping -> smaller tasks there, more push where they're on fire;
 * - niche project: the next concrete step of their passion project goes into today's list;
 * - opportunities: events near them that fit their niche, with registration deadlines;
 * - nudges: short personal notes with one action each, ordered by urgency.
 * No invented numbers: everything comes from the profile, the plan and the student's own history.
 */
import { analyse } from "./engine";
import { assess } from "./readiness";
import { AREA_OF, POOLS, allGaps, poolFor, type Area, type DailyTask } from "./coach";
import { activeMilestone, currentWeek, nicheProgress, studentFields } from "./niche";
import { tracksOf } from "./fields";
import { EVENTS, daysUntil, eventCity, eventFit, eventOpen, evTitle, type Opportunity } from "@/data/events";
import { seasonDeadlines } from "./engine";
import type { Extra } from "./store";
import type { Locale, RoadmapStep, StudentProfile, TestType, University } from "./types";

type Text = Record<Locale, string>;
type PoolArea = keyof typeof POOLS;

export const SAT_DATES = [
  { date: "2027-03-06", reg: "2027-02-19" },
  { date: "2027-05-01", reg: "2027-04-16" },
  { date: "2027-06-05", reg: "2027-05-21" },
  { date: "2027-08-28", reg: "2027-08-13", approx: true },
  { date: "2027-10-02", reg: "2027-09-17", approx: true },
  { date: "2027-11-06", reg: "2027-10-22", approx: true },
  { date: "2027-12-04", reg: "2027-11-19", approx: true },
];

const addDays = (date: string, n: number) => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const dayNum = (date: string) => Math.floor(new Date(`${date}T12:00:00`).getTime() / 864e5);
const fmt = (date: string, l: Locale) => fmtDateL(new Date(`${date}T12:00:00`), l, { day: "numeric", month: "long" });

// ---------- adherence ----------

export interface AreaStat { area: string; offered: number; done: number; rate: number }

/** What the student actually did with the tasks they were given in the last `days` days. */
export function adherence(extra: Extra, date: string, days = 14): AreaStat[] {
  const from = addDays(date, -days);
  const by = new Map<string, { offered: number; done: number }>();
  const areaOf = (id: string) => id.split(":")[1];
  for (const [d, ids] of Object.entries(extra.offered ?? {})) {
    if (d < from || d >= date) continue;
    const doneIds = new Set(extra.tasksDone[d] ?? []);
    for (const id of ids) {
      const a = areaOf(id);
      if (!a) continue;
      const s = by.get(a) ?? { offered: 0, done: 0 };
      s.offered++;
      if (doneIds.has(id)) s.done++;
      by.set(a, s);
    }
  }
  // Done tasks on days we never recorded as offered still count as effort.
  for (const [d, ids] of Object.entries(extra.tasksDone)) {
    if (d < from || d >= date || extra.offered?.[d]) continue;
    for (const id of ids) {
      const a = areaOf(id);
      if (!a) continue;
      const s = by.get(a) ?? { offered: 0, done: 0 };
      s.offered++; s.done++;
      by.set(a, s);
    }
  }
  return [...by.entries()].map(([area, s]) => ({ area, ...s, rate: s.offered ? s.done / s.offered : 0 }));
}

// ---------- exams ----------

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
  onTrack: boolean | null;
}

export function examPlans(profile: StudentProfile, unis: University[], extra: Extra, date: string): ExamPlan[] {
  const gaps = allGaps(profile, unis).filter((g) => (g.requirement.kind === "standardized_test" || g.requirement.kind === "english_test") && g.status !== "met" && g.status !== "not_applicable" && g.requirement.importance !== "not_used" && g.requirement.importance !== "optional");
  const byTest = new Map<TestType, number>();
  for (const g of gaps) {
    const [t, v] = (g.target ?? "").split(" ");
    const test = t as TestType;
    if (!["SAT", "IELTS", "ACT", "TOEFL"].includes(test)) continue;
    byTest.set(test, Math.max(byTest.get(test) ?? 0, Number(v)));
  }
  const out: ExamPlan[] = [];
  for (const [test, target] of byTest) {
    const current = profile.tests.find((x) => x.type === test)?.score ?? null;
    let d = extra.examDates?.[test] ?? null;
    let reg: string | undefined;
    let suggested = false;
    if (test === "SAT") {
      const next = SAT_DATES.find((x) => x.date === d) ?? (!d ? SAT_DATES.find((x) => daysUntil(x.reg, date) >= 7) : undefined);
      if (!d && next) { d = next.date; suggested = true; }
      reg = next?.reg;
    } else if (!d && test === "IELTS") {
      d = addDays(date, 56);
      suggested = true;
    }
    const daysLeft = d ? daysUntil(d, date) : null;
    const gap = current === null ? (test === "SAT" ? Math.max(100, target - 1100) : test === "IELTS" ? Math.max(1, target - 5.5) : 6) : Math.max(0, target - current);
    const hours = test === "SAT" ? Math.round(gap / 1.6) : test === "ACT" ? gap * 8 : test === "IELTS" ? Math.round(gap * 90) : Math.round(gap * 3);
    const perDay = daysLeft && daysLeft > 0 ? Math.min(180, Math.max(20, Math.round(((hours * 60) / daysLeft) / 5) * 5)) : 45;
    const weeklyBudget = profile.hoursPerWeek * 60;
    out.push({ test, current, target, date: d, regDeadline: reg, daysLeft, hoursNeeded: hours, minutesPerDay: perDay, dateIsSuggested: suggested, onTrack: daysLeft === null ? null : perDay * 7 <= weeklyBudget * 0.7 });
  }
  return out.sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999));
}

/** Project steps closed from the daily list since the current project started. */
export const projectStepsDone = (extra: Extra) =>
  Object.entries(extra.tasksDone).filter(([d]) => !extra.niche?.startedAt || d >= extra.niche.startedAt).flatMap(([, ids]) => ids).filter((x) => x.includes(":project:")).map((x) => x.split(":project:")[1]);

// ---------- today's tasks ----------

const SESSION: Record<string, [Text, Text]> = {
  SAT: [{ ru: "SAT Math: блок задач на время + разбор ошибок", en: "SAT Math: timed set + review mistakes", uz: "SAT Math: vaqtga masala yechish + xatolar tahlili" }, { ru: "SAT Reading & Writing: модуль на время + разбор", en: "SAT Reading & Writing: timed module + review", uz: "SAT Reading & Writing: modulni vaqtga ishlash + tahlil" }],
  IELTS: [{ ru: "IELTS Writing Task 2 + проверка по критериям", en: "IELTS Writing Task 2 + check against criteria", uz: "IELTS Writing Task 2 + mezonlar boʻyicha tekshiruv" }, { ru: "IELTS Listening + Reading на время", en: "IELTS Listening + Reading, timed", uz: "IELTS Listening + Reading vaqtga" }],
  ACT: [{ ru: "ACT Math + Science на время", en: "ACT Math + Science, timed", uz: "ACT Math + Science vaqtga" }, { ru: "ACT English + Reading на время", en: "ACT English + Reading, timed", uz: "ACT English + Reading vaqtga" }],
  TOEFL: [{ ru: "TOEFL Reading + Listening", en: "TOEFL Reading + Listening", uz: "TOEFL Reading + Listening" }, { ru: "TOEFL Speaking + Writing", en: "TOEFL Speaking + Writing", uz: "TOEFL Speaking + Writing" }],
};

const AREA_FOR_TEST: Record<string, PoolArea> = { SAT: "sat", ACT: "sat", IELTS: "english", TOEFL: "english" };

export function smartTasks(profile: StudentProfile, unis: University[], extra: Extra, date: string, done: string[]): DailyTask[] {
  const n = dayNum(date);
  const stats = adherence(extra, date);
  const rate = (a: string) => stats.find((s) => s.area === a);
  const exams = examPlans(profile, unis, extra, date);
  const list: DailyTask[] = [];
  let budget = Math.max(45, Math.round((profile.hoursPerWeek * 60) / 7));
  const covered = new Set<string>();

  // 1. Exam session sized by the exam pace.
  for (const ex of exams.slice(0, 2)) {
    if (ex.daysLeft === null || ex.daysLeft < 0 || ex.daysLeft > 150) continue;
    const area = AREA_FOR_TEST[ex.test];
    // The day has to fit the hours the student said they have, even when the exam pace asks for more.
    const minutes = Math.min(ex.minutesPerDay, list.length ? 60 : 150, Math.max(15, Math.round((budget * (list.length ? 0.7 : 0.6)) / 5) * 5));
    const cut = minutes < ex.minutesPerDay;
    const title = SESSION[ex.test][n % 2];
    list.push({
      id: `${date}:${area}:x${n % 2}`, area, priority: "high", minutes,
      title,
      why: {
        ru: `До ${ex.test} ${fmt(ex.date!, "ru")} ${ex.daysLeft} дн. ${ex.current !== null ? `С ${ex.current} до ${ex.target}` : `Цель ${ex.target}`}: нужно ~${ex.hoursNeeded} ч, это ${ex.minutesPerDay} мин в день.${cut ? ` Сегодня ${minutes} мин: столько помещается в твои часы.` : ""}`,
        en: `${ex.daysLeft} days to the ${ex.test} on ${fmt(ex.date!, "en")}. ${ex.current !== null ? `From ${ex.current} to ${ex.target}` : `Target ${ex.target}`}: ~${ex.hoursNeeded} h, ${ex.minutesPerDay} min a day.${cut ? ` ${minutes} min today: that's what fits your hours.` : ""}`, uz: `${ex.test} gacha (${fmt(ex.date!, "uz")}) ${ex.daysLeft} kun. ${ex.current !== null ? `${ex.current} dan ${ex.target} gacha` : `Maqsad ${ex.target}`}: ~${ex.hoursNeeded} soat kerak, bu kuniga ${ex.minutesPerDay} daqiqa.${cut ? ` Bugun ${minutes} daqiqa: vaqtingga shunchasi sigʻadi.` : ""}`,
      },
    });
    budget -= minutes;
    covered.add(area);
  }

  // 2. The next step of the niche project.
  const niche = extra.niche;
  if (niche?.chosen) {
    // Steps ticked in the daily list count too. A step finished today stays in today's list as done.
    const viaTasks = projectStepsDone(extra);
    const doneNow = new Set((extra.tasksDone[date] ?? []).filter((x) => x.includes(":project:")).map((x) => x.split(":project:")[1]));
    const doneTasks = [...new Set([...niche.doneTasks, ...viaTasks])].filter((x) => !doneNow.has(x));
    const ms = activeMilestone({ ...niche, doneTasks });
    const next = ms?.tasks.find((t) => !doneTasks.includes(t.id));
    if (ms && next) {
      const r = rate("project");
      const stalled = !!r && r.offered >= 4 && r.rate < 0.3 && next.minutes > 25;
      const minutes = Math.min(next.minutes, stalled ? 25 : Math.max(20, budget));
      list.push({
        id: `${date}:project:${next.id}`, area: "project", priority: "high", minutes, href: "/niche",
        title: { ru: `${niche.chosen.title.slice(0, 48)}${niche.chosen.title.length > 48 ? "…" : ""}: ${next.title}`, en: `${niche.chosen.title.slice(0, 48)}${niche.chosen.title.length > 48 ? "…" : ""}: ${next.title}`, uz: `${niche.chosen.title.slice(0, 48)}${niche.chosen.title.length > 48 ? "…" : ""}: ${next.title}` },
        why: stalled
          ? { ru: `Проект буксует, поэтому сегодня только ${minutes} мин. Маленький шаг лучше, чем ничего.`, en: `The project has stalled, so only ${minutes} min today. A small step beats none.`, uz: `Loyiha toʻxtab qoldi, shuning uchun bugun atigi ${minutes} daqiqa. Kichik qadam ham hech narsa qilmagandan yaxshi.` }
          : { ru: `Этап «${ms.title}». Ниша отличает тебя от тысяч людей с таким же SAT.`, en: `Stage "${ms.title}". Your niche is what sets you apart from thousands with the same SAT.`, uz: `"${ms.title}" bosqichi. Nisha seni SAT bali bir xil minglab abituriyentdan ajratib turadi.` },
      });
      budget -= minutes;
    }
  }

  // 2b. One step in the student's own field every day. The main field gets at least half of the days, extra ones take turns.
  const tracks = tracksOf(profile);
  const turn = [[0], [0, 1, 0], [0, 1, 0, 2]][tracks.length - 1];
  if (turn) {
    const { track, major } = tracks[turn[n % turn.length]];
    const round = tracks.length > 1 ? n + Math.floor(n / turn.length) : n;
    const r = rate("subject");
    const skipping = !!r && r.offered >= 3 && r.rate < 0.34;
    const idx = skipping ? track.tasks.reduce((best, x, i) => (x[1] < track.tasks[best][1] ? i : best), 0) : round % track.tasks.length;
    const [title, base] = track.tasks[idx];
    const minutes = Math.min(base, skipping ? 15 : Math.max(15, Math.floor(budget / 5) * 5));
    if (list.length < 3 || minutes <= budget) {
      list.push({
        id: `${date}:subject:${track.id}${idx}`, title, area: "subject", priority: "medium", minutes,
        why: { ru: `Твоё направление: ${major.label.ru}. Немного каждый день, и к подаче у тебя будет что показать.`, en: `Your field: ${major.label.en}. A little every day, and you'll have something to show when you apply.`, uz: `Yoʻnalishing: ${major.label.uz}. Har kuni ozgina, ariza vaqtida koʻrsatadigan narsang boʻladi.` },
      });
      budget -= minutes;
    }
  }

  // 3. Gap areas, adapted to what the student actually does.
  const gaps = allGaps(profile, unis).filter((g) => g.status !== "met" && g.status !== "not_applicable");
  const areas = new Map<PoolArea, "high" | "medium">();
  for (const g of gaps) {
    const a = AREA_OF[g.requirement.kind];
    if (!a) continue;
    const p = g.requirement.importance === "required" && g.status !== "todo" ? "high" : "medium";
    if (areas.get(a) !== "high") areas.set(a, p);
  }
  if (!areas.size) (["activities", "essays"] as const).forEach((a) => areas.set(a, "medium"));
  // Essays get pushed up once application season is close.
  const months = unis.flatMap((u) => seasonDeadlines(u, profile.graduationYear)).map((d) => d.days).filter((d) => d >= 0).sort((a, b) => a - b)[0];
  if (months !== undefined && months < 300 && areas.has("essays")) areas.set("essays", "high");
  const ordered = [...areas.entries()].sort((a, b) => (a[1] === b[1] ? 0 : a[1] === "high" ? -1 : 1));
  for (const [area, prio] of ordered) {
    if (list.length >= 6) break;
    if (covered.has(area)) continue;
    const pool = poolFor(area, profile, unis);
    const r = rate(area);
    const skipping = r && r.offered >= 3 && r.rate < 0.34;
    const flying = r && r.offered >= 4 && r.rate >= 0.8;
    let idx = n % pool.length;
    if (skipping) idx = pool.reduce((best, x, i) => (x[1] < pool[best][1] ? i : best), 0); // shortest task in the pool
    if (flying) idx = pool.reduce((best, x, i) => (x[1] > pool[best][1] ? i : best), 0); // the meatiest one
    const [title, base] = pool[idx];
    const minutes = skipping ? Math.min(base, 15) : list.length < 3 ? Math.min(base, Math.max(15, budget)) : base;
    if (list.length >= 3 && minutes > budget) continue;
    list.push({
      id: `${date}:${area}:${idx}`, title, area, priority: prio, minutes,
      why: skipping
        ? { ru: `За 2 недели сделано ${r!.done} из ${r!.offered}. Сократил до ${minutes} мин, чтобы было легко начать.`, en: `${r!.done} of ${r!.offered} done in 2 weeks. Cut to ${minutes} min so it's easy to start.`, uz: `2 haftada ${r!.offered} tadan ${r!.done} tasi bajarildi. Boshlash oson boʻlishi uchun ${minutes} daqiqagacha qisqartirdim.` }
        : flying
          ? { ru: `${r!.done} из ${r!.offered} за 2 недели, отличный темп. Поднимаю сложность.`, en: `${r!.done} of ${r!.offered} in 2 weeks, great pace. Raising the bar.`, uz: `2 haftada ${r!.offered} tadan ${r!.done} tasi, zoʻr surʼat. Qiyinlikni oshiryapman.` }
          : undefined,
    });
    budget -= minutes;
  }

  // 4. An event this week that fits them.
  const soon = [...EVENTS, ...(extra.savedFeed ?? [])].filter((e) => e.date && e.kind !== "exam" && extra.savedEvents?.includes(e.id) && (() => { const d = daysUntil(e.deadline ?? e.date!, date); return d >= 0 && d <= 14; })())[0];
  if (soon && list.length < 7) list.push({ id: `${date}:event:${soon.id}`, area: "event", priority: "medium", minutes: 20, href: "/events", title: { ru: `Подать заявку: ${soon.title}`, en: `Apply: ${evTitle(soon, "en")}`, uz: `Ariza topshirish: ${evTitle(soon, "uz")}` }, why: { ru: "Ты сохранил это событие, до него меньше двух недель.", en: "You saved this event and it's under two weeks away.", uz: "Bu tadbirni saqlagansan, unga ikki haftadan kam qoldi." } });

  // The student's own tasks don't vanish at midnight: an unfinished one moves on with them for a week.
  const weekAgo = addDays(date, -7);
  const doneBefore = new Set(Object.entries(extra.tasksDone).filter(([d]) => d !== date).flatMap(([, ids]) => ids));
  for (const c of extra.customTasks.filter((c) => c.date === date || (c.date < date && c.date >= weekAgo && !doneBefore.has(c.id))))
    list.push({ id: c.id, title: { ru: c.title, en: c.title, uz: c.title }, area: "custom", priority: "medium", minutes: c.minutes, custom: true });
  void done;
  return list;
}

// ---------- nudges ----------

export interface Nudge {
  id: string;
  tone: "urgent" | "warn" | "good" | "idea";
  icon: "calendar" | "flame" | "sparkles" | "pen" | "map" | "trend" | "target" | "alert";
  title: string;
  text: string;
  action?: { label: string; href: string };
}

export function nudges(profile: StudentProfile, unis: University[], extra: Extra, date: string, open: RoadmapStep[], l: Locale): Nudge[] {
  const ru = l === "ru";
  const out: (Nudge & { w: number })[] = [];
  const exams = examPlans(profile, unis, extra, date);
  const stats = adherence(extra, date);

  for (const ex of exams.slice(0, 2)) {
    if (ex.regDeadline) {
      const d = daysUntil(ex.regDeadline, date);
      if (d >= 0 && d <= 45)
        out.push({ w: d <= 14 ? 100 : 70, id: `reg-${ex.test}-${ex.date}`, tone: d <= 14 ? "urgent" : "warn", icon: "calendar",
          title: ru ? `Регистрация на ${ex.test} закрывается ${fmt(ex.regDeadline, l)}` : uzOn() ? `${ex.test} roʻyxatdan oʻtish ${fmt(ex.regDeadline, l)} kuni yopiladi` : `${ex.test} registration closes ${fmt(ex.regDeadline, l)}`,
          text: ru ? `Осталось ${d} дн. Экзамен ${fmt(ex.date!, l)}, ${profile.country === "UZ" ? "в Ташкенте места" : "места"} разбирают заранее.` : uzOn() ? `${d} kun qoldi. Test ${fmt(ex.date!, l)} kuni; joylar erta tugaydi.` : `${d} days left. The test is on ${fmt(ex.date!, l)}; seats go early.`,
          action: { label: ru ? "Сайт College Board" : uzOn() ? "College Board" : "College Board", href: "https://satsuite.collegeboard.org/sat/dates-deadlines" } });
    }
    if (ex.daysLeft !== null && ex.daysLeft >= 0 && ex.daysLeft <= 200)
      out.push({ w: 80, id: `pace-${ex.test}`, tone: ex.onTrack === false ? "warn" : "idea", icon: "target",
        title: ru ? `${ex.test}: ${ex.daysLeft} дн. до экзамена` : uzOn() ? `${ex.test}: ${ex.daysLeft} kun qoldi` : `${ex.test}: ${ex.daysLeft} days to go`,
        text: ru
          ? `${ex.current !== null ? `С ${ex.current} до ${ex.target}` : `Цель ${ex.target}`} ≈ ${ex.hoursNeeded} ч подготовки. Это ${ex.minutesPerDay} мин в день${ex.onTrack === false ? ", больше твоего бюджета: подними часы в настройках или выбери дату позже" : ""}. Сегодняшняя сессия уже в задачах.${ex.dateIsSuggested ? " Дату я выбрал сам, поменяй в «Прогрессе»." : ""}`
          : uzOn() ? `${ex.current !== null ? `${ex.current} dan ${ex.target} gacha` : `Maqsad ${ex.target}`} ≈ ${ex.hoursNeeded} soat tayyorgarlik, kuniga ${ex.minutesPerDay} daqiqa${ex.onTrack === false ? ", bu byudjetingdan koʻp: soatlarni oshir yoki kechroq sanani tanla" : ""}. Bugungi mashgʻulot vazifalaringda.${ex.dateIsSuggested ? " Sanani men tanladim; uni Natijalar boʻlimida oʻzgartir." : ""}` : `${ex.current !== null ? `From ${ex.current} to ${ex.target}` : `Target ${ex.target}`} ≈ ${ex.hoursNeeded} h of prep, ${ex.minutesPerDay} min a day${ex.onTrack === false ? ", more than your budget: raise your hours or pick a later date" : ""}. Today's session is in your tasks.${ex.dateIsSuggested ? " I picked the date; change it in Progress." : ""}`,
        action: { label: ru ? "К задачам" : uzOn() ? "Vazifalarni ochish" : "Open tasks", href: "/tasks" } });
  }

  // adherence
  const skipped = stats.filter((s) => s.offered >= 3 && s.rate < 0.34 && s.area !== "custom").sort((a, b) => a.rate - b.rate)[0];
  if (skipped) {
    const name = AREA_NAME[skipped.area]?.[l] ?? skipped.area;
    out.push({ w: 75, id: `skip-${skipped.area}`, tone: "warn", icon: "alert",
      title: ru ? `Ты избегаешь: ${name.toLowerCase()}` : uzOn() ? `Chetlab oʻtayotgan mavzung: ${name.toLowerCase()}` : `You're avoiding: ${name.toLowerCase()}`,
      text: ru ? `${skipped.done} из ${skipped.offered} задач за 2 недели. Я сделал их короче, начни с 10–15 минут. Обычно сложнее всего первый шаг.` : uzOn() ? `2 haftada ${skipped.offered} ta vazifadan ${skipped.done} tasi. Ularni qisqartirdim: 10–15 daqiqadan boshla. Birinchi qadam eng qiyini.` : `${skipped.done} of ${skipped.offered} tasks in 2 weeks. I made them shorter: start with 10–15 minutes. The first step is the hardest.`,
      action: { label: ru ? "Начать сейчас" : uzOn() ? "Hozir boshlash" : "Start now", href: skipped.area === "essays" ? "/essay" : skipped.area === "project" ? "/niche" : "/tasks" } });
  }
  const best = stats.filter((s) => s.offered >= 4 && s.rate >= 0.8).sort((a, b) => b.done - a.done)[0];
  if (best) {
    const name = AREA_NAME[best.area]?.[l] ?? best.area;
    out.push({ w: 30, id: `best-${best.area}`, tone: "good", icon: "flame",
      title: ru ? `${name}: ${best.done} из ${best.offered}, огонь` : uzOn() ? `${name}: ${best.offered} tadan ${best.done} tasi, zoʻr ketyapsan` : `${name}: ${best.done} of ${best.offered}, on fire`,
      text: ru ? "Ты стабильно закрываешь эти задачи, поэтому я поднял сложность." : uzOn() ? "Bularni muntazam bajaryapsan, shuning uchun qiyinlikni oshirdim." : "You keep closing these, so I raised the difficulty." });
  }

  // niche
  const niche = extra.niche;
  if (!niche?.chosen) {
    out.push({ w: 85, id: "niche-none", tone: "idea", icon: "sparkles",
      title: ru ? "У тебя пока нет ниши" : uzOn() ? "Hali nishang yoʻq" : "You don't have a niche yet",
      text: ru ? "SAT и IELTS есть у всех, кто подаётся в топ. Выделяет проект, которым ты живёшь. 6 вопросов, и я предложу 3 идеи под тебя и твои вузы." : uzOn() ? "Top universitetlarga topshirayotganlarning hammasida SAT va IELTS bor. Seni ajratib turadigan narsa – butun qalbing bilan qilayotgan loyiha. 6 ta savolga javob ber, men senga va universitetlaringga mos 3 ta gʻoya taklif qilaman." : "Everyone applying to top schools has SAT and IELTS. A project you live for sets you apart. 6 questions and I'll suggest 3 ideas for you and your universities.",
      action: { label: ru ? "Найти нишу" : uzOn() ? "Nishamni topish" : "Find my niche", href: "/niche" } });
  } else {
    const ms = activeMilestone(niche);
    const pct = nicheProgress(niche);
    const lastProj = Object.entries(extra.tasksDone).filter(([, ids]) => ids.some((x) => x.includes(":project:"))).map(([d]) => d).sort().pop();
    const idle = lastProj ? daysUntil(date, lastProj) : niche.startedAt ? daysUntil(date, niche.startedAt) : 0;
    if (idle >= 7)
      out.push({ w: 78, id: "niche-idle", tone: "warn", icon: "sparkles",
        title: ru ? `Проект стоит ${idle} дн.` : uzOn() ? `Loyiha ${idle} kundan beri turibdi` : `Project idle for ${idle} days`,
        text: ru ? `«${niche.chosen.title}» на ${pct}%. Сделай один шаг на 20 минут сегодня: ${ms?.tasks[0]?.title ?? "запиши, что мешает"}.` : uzOn() ? `"${niche.chosen.title}" ${pct}% da. Bugun bitta 20 daqiqalik qadam: ${ms?.tasks[0]?.title ?? "seni nima toʻxtatayotganini yozib qoʻy"}.` : `"${niche.chosen.title}" is at ${pct}%. One 20-minute step today: ${ms?.tasks[0]?.title ?? "write down what's blocking you"}.`,
        action: { label: ru ? "Открыть проект" : uzOn() ? "Loyihani ochish" : "Open project", href: "/niche" } });
    else if (ms)
      out.push({ w: 50, id: `niche-${ms.id}`, tone: "idea", icon: "sparkles",
        title: ru ? `Проект: неделя ${currentWeek(niche, date)}, этап «${ms.title}»` : uzOn() ? `Loyiha: ${currentWeek(niche, date)}-hafta, "${ms.title}"` : `Project: week ${currentWeek(niche, date)}, "${ms.title}"`,
        text: ru ? `Готово ${pct}%. Следующий шаг уже в задачах на сегодня.` : uzOn() ? `${pct}% bajarildi. Keyingi qadam bugungi vazifalarda.` : `${pct}% done. The next step is in today's tasks.`,
        action: { label: ru ? "Открыть проект" : uzOn() ? "Loyihani ochish" : "Open project", href: "/niche" } });
  }

  // essays
  const essays = extra.essays ?? [];
  const firstDeadline = unis.flatMap((u) => seasonDeadlines(u, profile.graduationYear)).map((d) => d.days).filter((d) => d >= 0).sort((a, b) => a - b)[0];
  if (!essays.length && (profile.grade >= 11 || (firstDeadline !== undefined && firstDeadline < 330)))
    out.push({ w: 65, id: "essay-none", tone: "idea", icon: "pen",
      title: ru ? "Пора начать главное эссе" : uzOn() ? "Asosiy esseni boshlash vaqti keldi" : "Time to start your main essay",
      text: ru ? `${firstDeadline !== undefined ? `До первого дедлайна ${firstDeadline} дн. ` : ""}Сильные эссе проходят 5–8 черновиков. Напиши первый за 20 минут, я его разберу.` : uzOn() ? `${firstDeadline !== undefined ? `Birinchi muddatgacha ${firstDeadline} kun. ` : ""}Kuchli esse 5–8 ta qoralamani talab qiladi. 20 daqiqada birinchisini yoz, men tekshirib beraman.` : `${firstDeadline !== undefined ? `${firstDeadline} days to your first deadline. ` : ""}Strong essays take 5–8 drafts. Write a 20-minute first one and I'll review it.`,
      action: { label: ru ? "Открыть эссе" : uzOn() ? "Esselarni ochish" : "Open essays", href: "/essay" } });
  const weak = essays.filter((e) => e.review && e.review.score < 70).sort((a, b) => (a.review!.score - b.review!.score))[0];
  if (weak?.review)
    out.push({ w: 55, id: `essay-weak-${weak.id}-${weak.review.score}`, tone: "warn", icon: "pen",
      title: ru ? `Эссе на ${weak.review.score}/100` : uzOn() ? `Esse bahosi: ${weak.review.score}/100` : `Essay at ${weak.review.score}/100`,
      text: ru ? `Главное исправить: ${weak.review.fixes[0]?.issue.toLowerCase() ?? "конкретику"}. ${weak.review.fixes[0]?.how ?? ""}` : uzOn() ? `Avval tuzat: ${weak.review.fixes[0]?.issue.toLowerCase() ?? "aniqlik"}. ${weak.review.fixes[0]?.how ?? ""}` : `Fix first: ${weak.review.fixes[0]?.issue.toLowerCase() ?? "specifics"}. ${weak.review.fixes[0]?.how ?? ""}`,
      action: { label: ru ? "К эссе" : uzOn() ? "Esseni ochish" : "Open essay", href: "/essay" } });

  // events nearby
  const fields = studentFields(profile, niche);
  const needsSat = exams.some((e) => e.test === "SAT");
  const needsIelts = exams.some((e) => e.test === "IELTS");
  const ev = EVENTS.filter((e) => eventOpen(e, eventCity(extra.city, profile.country), profile.country) && e.date && e.kind !== "exam" && daysUntil(e.date, date) >= 0 && daysUntil(e.date, date) <= 75)
    .map((e) => ({ e, s: eventFit(e, fields, needsSat, needsIelts) }))
    .sort((a, b) => b.s - a.s || daysUntil(a.e.date!, date) - daysUntil(b.e.date!, date))[0];
  if (ev)
    out.push({ w: 45, id: `event-${ev.e.id}`, tone: "idea", icon: "map",
      title: ru ? `Рядом: ${evTitle(ev.e, l)} через ${daysUntil(ev.e.date!, date)} дн.` : uzOn() ? `Yaqinda: ${evTitle(ev.e, l)}, ${daysUntil(ev.e.date!, date)} kundan keyin` : `Nearby: ${evTitle(ev.e, l)} in ${daysUntil(ev.e.date!, date)} days`,
      text: `${tx(ev.e.desc, l)} ${ru ? "Что даст:" : uzOn() ? "Nima beradi:" : "Gives you:"} ${tx(ev.e.gives, l).toLowerCase()}.`,
      action: { label: ru ? "Все события" : uzOn() ? "Barcha tadbirlar" : "All events", href: "/events" } });

  // application deadlines
  const dl = unis.flatMap((u) => seasonDeadlines(u, profile.graduationYear).map((d) => ({ ...d, u }))).filter((d) => d.days >= 0 && d.days <= 45).sort((a, b) => a.days - b.days)[0];
  if (dl)
    out.push({ w: 95, id: `deadline-${dl.u.id}-${dl.type}`, tone: "urgent", icon: "calendar",
      title: ru ? `${dl.u.name.replace(/ \(.*\)/, "")}: подача через ${dl.days} дн.` : uzOn() ? `${dl.u.name.replace(/ \(.*\)/, "")}: ${dl.days} kundan keyin muddat` : `${dl.u.name.replace(/ \(.*\)/, "")}: due in ${dl.days} days`,
      text: ru ? "Проверь эссе, рекомендации и баллы. Отправь за 3 дня до дедлайна: порталы под конец тормозят." : uzOn() ? "Esselar, tavsiyanomalar va ballarni tekshir. 3 kun oldin topshir: oxirida portallar sekinlashadi." : "Check essays, recommendations and scores. Submit 3 days early: portals slow down at the end.",
      action: { label: ru ? "План" : uzOn() ? "Reja" : "Plan", href: "/roadmap" } });

  // momentum
  const lastWeek = Array.from({ length: 7 }, (_, i) => extra.tasksDone[addDays(date, -i - 1)]?.length ?? 0).reduce((a, b) => a + b, 0);
  const prevWeek = Array.from({ length: 7 }, (_, i) => extra.tasksDone[addDays(date, -i - 8)]?.length ?? 0).reduce((a, b) => a + b, 0);
  if (lastWeek > prevWeek && lastWeek >= 4)
    out.push({ w: 20, id: "momentum-up", tone: "good", icon: "trend", title: ru ? `+${lastWeek - prevWeek} задач к прошлой неделе` : uzOn() ? `Oʻtgan haftaga nisbatan +${lastWeek - prevWeek} ta vazifa` : `+${lastWeek - prevWeek} tasks vs last week`, text: ru ? `${lastWeek} задач за 7 дней. Держи темп.` : uzOn() ? `7 kunda ${lastWeek} ta vazifa. Shunday davom et.` : `${lastWeek} tasks in 7 days. Keep it up.` });
  else if (prevWeek >= 4 && lastWeek < prevWeek / 2)
    out.push({ w: 60, id: "momentum-down", tone: "warn", icon: "trend", title: ru ? "Темп упал" : uzOn() ? "Surʼat pasaydi" : "Pace dropped", text: ru ? `${lastWeek} задач за неделю против ${prevWeek} раньше. Бывает. Сегодня хватит одной короткой.` : uzOn() ? `Bu hafta ${lastWeek} ta vazifa, oldin ${prevWeek} ta edi. Boʻlib turadi. Bugun bitta qisqa vazifa ham yetarli.` : `${lastWeek} tasks this week vs ${prevWeek} before. It happens. One short task is enough today.`, action: { label: ru ? "Одна задача" : uzOn() ? "Bitta vazifa" : "One task", href: "/tasks" } });

  // a test score went up
  const tests = [...new Set(extra.scoreLog.map((s) => s.test))];
  for (const t of tests) {
    const log = extra.scoreLog.filter((s) => s.test === t).sort((a, b) => a.date.localeCompare(b.date));
    if (log.length >= 2 && log[log.length - 1].score > log[0].score && daysUntil(date, log[log.length - 1].date) <= 45)
      out.push({ w: 15, id: `up-${t}`, tone: "good", icon: "trend", title: ru ? `${t}: +${Math.round((log[log.length - 1].score - log[0].score) * 10) / 10} с первой попытки` : uzOn() ? `${t}: birinchi urinishdan beri +${Math.round((log[log.length - 1].score - log[0].score) * 10) / 10}` : `${t}: +${Math.round((log[log.length - 1].score - log[0].score) * 10) / 10} since your first try`, text: ru ? "Это реальный рост. Подготовка работает." : uzOn() ? "Haqiqiy oʻsish. Tayyorgarlik ish beryapti." : "Real growth. The prep is working." });
  }

  void open;
  const dismissed = extra.dismissed ?? {};
  return out.filter((x) => dismissed[x.id] !== date).sort((a, b) => b.w - a.w).map(({ w, ...x }) => { void w; return x; }).slice(0, 6);
}

const AREA_NAME: Record<string, Text> = {
  sat: { ru: "SAT", en: "SAT", uz: "SAT" }, english: { ru: "Английский", en: "English", uz: "Ingliz tili" }, grades: { ru: "Оценки", en: "Grades", uz: "Baholar" },
  activities: { ru: "Активности", en: "Activities", uz: "Faoliyat" }, essays: { ru: "Эссе", en: "Essays", uz: "Esse" }, recs: { ru: "Рекомендации", en: "Recommendations", uz: "Tavsiyanomalar" },
  subject: { ru: "Своё направление", en: "Your field", uz: "Oʻz yoʻnalishing" }, interview: { ru: "Собеседование", en: "Interview", uz: "Suhbat" }, admission: { ru: "Вступительный тест", en: "Admissions test", uz: "Kirish testi" },
  language: { ru: "Второй язык", en: "Second language", uz: "Ikkinchi til" }, project: { ru: "Проект", en: "Project", uz: "Loyiha" },
};

/** Compact summary of everything the brain knows, for the AI mentor's prompt. */
export function brainSummary(profile: StudentProfile, unis: University[], extra: Extra, date: string, open: RoadmapStep[], done: string[] = []) {
  const ex = examPlans(profile, unis, extra, date);
  const st = adherence(extra, date);
  const n = extra.niche;
  return {
    today: date,
    exams: ex.map((e) => ({ test: e.test, current: e.current, target: e.target, date: e.date, daysLeft: e.daysLeft, minutesPerDay: e.minutesPerDay })),
    adherence14d: st.map((s) => `${s.area}: ${s.done}/${s.offered}`),
    niche: n?.chosen ? { title: n.chosen.title, type: n.chosen.type, hook: n.chosen.hook, progress: `${nicheProgress(n)}%`, currentStage: activeMilestone(n)?.title, log: n.log.slice(-3) } : null,
    essays: (extra.essays ?? []).map((e) => ({ prompt: e.prompt.slice(0, 80), words: e.text.split(/\s+/).filter(Boolean).length, score: e.review?.score ?? null, topFix: e.review?.fixes[0]?.issue })),
    savedEvents: (extra.savedEvents ?? []).map((id) => [...EVENTS, ...(extra.savedFeed ?? [])].find((e) => e.id === id)?.title).filter(Boolean),
    universities: unis.map((u) => ({ name: u.name, readinessPercent: assess(profile, u, { done, extra }).value, gaps: analyse(profile, u).filter((g) => g.status !== "met" && g.status !== "not_applicable").map((g) => g.requirement.kind) })),
    nextSteps: open.slice(0, 5).map((s) => `${s.title.en} (${s.dueMonth})`),
  };
}

export type { Opportunity, Area };
