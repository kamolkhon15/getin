import { inFinalGrade } from "./schoolYears";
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
import type { Area, DailyTask } from "./coach";
import { activeMilestone, currentWeek, nicheProgress, studentFields } from "./niche";
import { buildPlan, dayTasks } from "./plan";
import { addDays } from "./plan/dates";
import { examPlans } from "./plan/exams";
import { EVENTS, daysUntil, eventCity, eventFit, eventOpen, evTitle, type Opportunity } from "@/data/events";
import { seasonDeadlines } from "./engine";
import type { Extra } from "./store";
import type { Locale, RoadmapStep, StudentProfile, University } from "./types";

type Text = Record<Locale, string>;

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

/** Project steps closed from the daily list since the current project started. */
export const projectStepsDone = (extra: Extra) =>
  Object.entries(extra.tasksDone).filter(([d]) => !extra.niche?.startedAt || d >= extra.niche.startedAt).flatMap(([, ids]) => ids).filter((x) => x.includes(":project:")).map((x) => x.split(":project:")[1]);

// ---------- today's tasks ----------

/** Today's page of the plan (lib/plan) plus saved events and the student's own tasks. */
export function smartTasks(profile: StudentProfile, unis: University[], extra: Extra, date: string, done: string[]): DailyTask[] {
  const stats = adherence(extra, date);
  const list: DailyTask[] = dayTasks(profile, unis, extra, done, date).map((t) => {
    const r = stats.find((s) => s.area === t.area);
    // An area the student keeps skipping comes back in small pieces instead of piling up.
    if (!r || r.offered < 3 || r.rate >= 0.34 || t.minutes <= 20 || t.fixed) return t;
    return {
      ...t, minutes: 20,
      why: { ru: `За 2 недели сделано ${r.done} из ${r.offered}. Начни с 20 минут, остальное перенеси на следующий раз.`, en: `${r.done} of ${r.offered} done in 2 weeks. Start with 20 minutes and leave the rest for next time.`, uz: `2 haftada ${r.offered} tadan ${r.done} tasi bajarildi. 20 daqiqadan boshla, qolganini keyingi safarga qoldir.` },
    };
  });

  const soon = [...EVENTS, ...(extra.savedFeed ?? [])].filter((e) => e.date && e.kind !== "exam" && extra.savedEvents?.includes(e.id) && (() => { const d = daysUntil(e.deadline ?? e.date!, date); return d >= 0 && d <= 14; })())[0];
  if (soon) list.push({ id: `${date}:event:${soon.id}`, area: "event", priority: "medium", minutes: 20, href: "/events", title: { ru: `Подать заявку: ${soon.title}`, en: `Apply: ${evTitle(soon, "en")}`, uz: `Ariza topshirish: ${evTitle(soon, "uz")}` }, why: { ru: "Ты сохранил это событие, до него меньше двух недель.", en: "You saved this event and it's under two weeks away.", uz: "Bu tadbirni saqlagansan, unga ikki haftadan kam qoldi." } });

  // The student's own tasks don't vanish at midnight: an unfinished one moves on with them for a week.
  const weekAgo = addDays(date, -7);
  const doneBefore = new Set(Object.entries(extra.tasksDone).filter(([d]) => d !== date).flatMap(([, ids]) => ids));
  for (const c of extra.customTasks.filter((c) => c.date === date || (c.date < date && c.date >= weekAgo && !doneBefore.has(c.id))))
    list.push({ id: c.id, title: { ru: c.title, en: c.title, uz: c.title }, area: "custom", priority: "medium", minutes: c.minutes, custom: true });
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
          ? `${ex.current !== null ? `С ${ex.current} до ${ex.target}` : `Цель ${ex.target}`} ≈ ${ex.hoursNeeded} ч подготовки. Занятия стоят в плане 3–4 раза в неделю, между ними проект, учёба и заявка.${ex.onTrack === false ? " Часов из анкеты на этот балл мало: добавь время или выбери дату позже." : ""}${ex.dateIsSuggested ? " Дату я выбрал сам, поменяй в «Прогрессе»." : ""}`
          : uzOn() ? `${ex.current !== null ? `${ex.current} dan ${ex.target} gacha` : `Maqsad ${ex.target}`} ≈ ${ex.hoursNeeded} soat tayyorgarlik. Mashgʻulotlar rejada haftasiga 3–4 marta, orasida loyiha, oʻqish va ariza.${ex.onTrack === false ? " Bu ball uchun anketadagi soatlar kam: vaqt qoʻsh yoki kechroq sanani tanla." : ""}${ex.dateIsSuggested ? " Sanani men tanladim; uni Natijalar boʻlimida oʻzgartir." : ""}` : `${ex.current !== null ? `From ${ex.current} to ${ex.target}` : `Target ${ex.target}`} ≈ ${ex.hoursNeeded} h of prep. Your plan has sessions 3–4 times a week, with your project, school and application in between.${ex.onTrack === false ? " The hours in your profile are too few for this score: add time or pick a later date." : ""}${ex.dateIsSuggested ? " I picked the date; change it in Progress." : ""}`,
        action: { label: ru ? "Открыть план" : uzOn() ? "Rejani ochish" : "Open the plan", href: "/roadmap" } });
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
      text: ru ? "SAT и IELTS есть у всех, кто подаётся в топ. Выделяет проект, которым ты живёшь. 8 вопросов, и я предложу 3 идеи под тебя и твои вузы." : uzOn() ? "Top universitetlarga topshirayotganlarning hammasida SAT va IELTS bor. Seni ajratib turadigan narsa – butun qalbing bilan qilayotgan loyiha. 8 ta savolga javob ber, men senga va universitetlaringga mos 3 ta gʻoya taklif qilaman." : "Everyone applying to top schools has SAT and IELTS. A project you live for sets you apart. 8 questions and I'll suggest 3 ideas for you and your universities.",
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
  if (!essays.length && (inFinalGrade(profile) || (firstDeadline !== undefined && firstDeadline < 330)))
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
  unis: { ru: "Вузы", en: "Universities", uz: "Universitetlar" }, docs: { ru: "Документы", en: "Documents", uz: "Hujjatlar" }, apply: { ru: "Заявки", en: "Applications", uz: "Arizalar" }, review: { ru: "Итоги недели", en: "Weekly review", uz: "Hafta yakuni" },
  language: { ru: "Второй язык", en: "Second language", uz: "Ikkinchi til" }, project: { ru: "Проект", en: "Project", uz: "Loyiha" },
};

/** Compact summary of everything the brain knows, for the AI mentor's prompt. */
export function brainSummary(profile: StudentProfile, unis: University[], extra: Extra, date: string, open: RoadmapStep[], done: string[] = []) {
  const ex = examPlans(profile, unis, extra, date);
  const st = adherence(extra, date);
  const n = extra.niche;
  const plan = buildPlan(profile, unis, extra, done, date);
  return {
    today: date,
    plan: {
      stage: plan.weeks[0]?.stage, firstDeadline: plan.apply, planEnds: plan.end,
      today: plan.weeks[0]?.days[0]?.tasks.map((t) => `${t.title.en} (${t.minutes} min)`),
      nextWeeks: plan.weeks.slice(0, 5).map((w) => ({ from: w.from, focus: w.focus.map((f) => f.en) })),
      milestones: plan.marks.slice(0, 10).map((m) => `${m.date}: ${m.title.en}${m.approx ? " (approx.)" : ""}`),
    },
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
