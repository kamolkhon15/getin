import { tx, uzOn } from "@/lib/lang";
/**
 * Getin coach: daily tasks, insights, area strength, achievements, stages and mentor answers.
 * Everything here is derived from the student's own profile and progress. No invented numbers.
 */
import { analyse, buildRoadmap, readiness } from "./engine";
import { majorName, majorNames, shortUni, testMajorsOf, trackOf, tracksOf, ukTests, UNDECIDED } from "./fields";
import { bestFor, subjectName, subjectsOf } from "./subjects";
import { homeName, isHomeCode } from "./countries";
import type { Extra } from "./store";
import type { GapItem, Locale, RequirementKind, RoadmapStep, StudentProfile, University } from "./types";

type Text = Record<Locale, string>;
export type Area = "sat" | "english" | "grades" | "activities" | "essays" | "recs" | "interview" | "admission" | "language" | "subject" | "project" | "event" | "custom";

export interface DailyTask {
  id: string;
  title: Text;
  area: Area;
  priority: "high" | "medium" | "low";
  minutes: number;
  custom?: boolean;
  /** Why the coach picked it today (shown under the task). */
  why?: Text;
  href?: string;
}

export const POOLS: Record<Exclude<Area, "custom" | "project" | "event" | "subject">, [Text, number][]> = {
  sat: [
    [{ ru: "SAT Math: 25 задач + разбор ошибок", en: "SAT Math: 25 problems + review mistakes", uz: "SAT Math: 25 ta masala + xatolar tahlili" }, 45],
    [{ ru: "SAT Reading: 2 текста на время", en: "SAT Reading: 2 timed passages", uz: "SAT Reading: vaqtga 2 ta matn" }, 35],
    [{ ru: "SAT: словарь, 30 слов в контексте", en: "SAT: 30 words in context", uz: "SAT: kontekst ichida 30 ta soʻz" }, 20],
    [{ ru: "SAT Writing: правила пунктуации, 20 вопросов", en: "SAT Writing: punctuation rules, 20 questions", uz: "SAT Writing: tinish belgilari qoidalari, 20 ta savol" }, 30],
    [{ ru: "Пробный модуль SAT и разбор", en: "One SAT practice module + review", uz: "SAT sinov moduli va tahlil" }, 60],
  ],
  english: [
    [{ ru: "IELTS Listening: секция 3 и 4", en: "IELTS Listening: sections 3 and 4", uz: "IELTS Listening: 3- va 4-boʻlimlar" }, 30],
    [{ ru: "IELTS Writing Task 2: одно эссе", en: "IELTS Writing Task 2: one essay", uz: "IELTS Writing Task 2: bitta esse" }, 45],
    [{ ru: "IELTS Speaking: 3 темы вслух на запись", en: "IELTS Speaking: record 3 topics", uz: "IELTS Speaking: 3 ta mavzuda gapirib, ovozingni yozib ol" }, 20],
    [{ ru: "IELTS Reading: один тест на время", en: "IELTS Reading: one timed test", uz: "IELTS Reading: vaqtga bitta test" }, 60],
  ],
  grades: [
    [{ ru: "Подтянуть самый слабый предмет: 1 тема", en: "Weakest subject: master one topic", uz: "Eng zaif fan: 1 ta mavzuni oʻzlashtirish" }, 40],
    [{ ru: "Повторить конспект к ближайшей контрольной", en: "Review notes for the next test", uz: "Yaqin nazorat ishi uchun konspektni takrorlash" }, 30],
  ],
  activities: [
    [{ ru: "Найти 2 олимпиады или конкурса уровня страны", en: "Find 2 national-level olympiads or contests", uz: "Respublika darajasidagi 2 ta olimpiada yoki tanlov topish" }, 25],
    [{ ru: "Проект: один ощутимый шаг (код, текст, прототип)", en: "Project: one tangible step (code, text, prototype)", uz: "Loyiha: bitta aniq qadam (kod, matn, prototip)" }, 45],
    [{ ru: "Олимпиада: 3 задачи прошлых лет", en: "Olympiad: 3 past problems", uz: "Olimpiada: oʻtgan yillardan 3 ta masala" }, 50],
    [{ ru: "Написать результат активности в цифрах", en: "Write your activity's impact in numbers", uz: "Faoliyating natijasini raqamlarda yozish" }, 15],
  ],
  essays: [
    [{ ru: "Эссе: 10 минут свободного письма о себе", en: "Essay: 10 minutes of free writing about you", uz: "Esse: oʻzing haqingda 10 daqiqa erkin yozish" }, 15],
    [{ ru: "Эссе: выбрать тему и набросать план", en: "Essay: pick a topic and outline it", uz: "Esse: mavzu tanlash va reja tuzish" }, 30],
    [{ ru: "Прочитать 2 сильных эссе и разобрать, почему они работают", en: "Read 2 strong essays and note why they work", uz: "2 ta kuchli esseni oʻqib, nega ish berishini tahlil qilish" }, 25],
  ],
  recs: [[{ ru: "Составить список учителей для рекомендаций", en: "List teachers who could recommend you", uz: "Tavsiyanoma bera oladigan oʻqituvchilar roʻyxatini tuzish" }, 15]],
  interview: [[{ ru: "Ответить вслух: «Почему этот вуз?»", en: "Answer out loud: “Why this university?”", uz: "Ovoz chiqarib javob ber: «Nega aynan shu universitet?»" }, 15]],
  admission: [[{ ru: "Вступительный тест: один раздел из примера", en: "Admissions test: one sample section", uz: "Kirish testi: namunadan bitta boʻlim" }, 45]],
  language: [[{ ru: "Второй язык: 30 минут грамматики и слов", en: "Second language: 30 minutes of grammar and words", uz: "Ikkinchi til: 30 daqiqa grammatika va soʻzlar" }, 30]],
};

export const AREA_OF: Partial<Record<RequirementKind, Exclude<Area, "custom" | "project" | "event" | "subject">>> = {
  standardized_test: "sat",
  english_test: "english",
  grades: "grades",
  extracurricular: "activities",
  essays: "essays",
  recommendations: "recs",
  interview: "interview",
  admission_test: "admission",
  language_other: "language",
};

/** Tasks for one area, adjusted to the student's field: its olympiads, its tests, its essays. */
export function poolFor(area: keyof typeof POOLS, profile: StudentProfile, unis: University[]): [Text, number][] {
  const track = trackOf(profile);
  if (!track) return POOLS[area];
  const m = (l: Locale) => majorName(profile, l);
  if (area === "activities") {
    const c = track.contest.title;
    return [
      [{ ru: `Шаг к конкурсу. ${c.ru}: узнать дату и условия`, en: `A step towards a contest. ${c.en}: find the date and rules`, uz: `Tanlov sari qadam. ${c.uz}: sana va shartlarni bilish` }, 25],
      [{ ru: `Свой проект (${m("ru")}): один ощутимый шаг`, en: `Your project (${m("en")}): one tangible step`, uz: `Oʻz loyihang (${m("uz")}): bitta aniq qadam` }, 45],
      POOLS.activities[3],
    ];
  }
  if (area === "essays")
    return [
      ...POOLS.essays,
      [{ ru: `Эссе: 5 честных причин, почему «${m("ru")}», и по одному случаю на каждую`, en: `Essay: 5 honest reasons for ${m("en")}, with one real moment for each`, uz: `Esse: nega aynan «${m("uz")}»: 5 ta halol sabab va har biriga bitta voqea` }, 25],
    ];
  if (area === "interview")
    return [...POOLS.interview, [{ ru: `Ответить вслух: «Почему ${m("ru")}?» и записать себя`, en: `Answer out loud: “Why ${m("en")}?” and record yourself`, uz: `Ovoz chiqarib javob ber: «Nega ${m("uz")}?» va oʻzingni yozib ol` }, 15]];
  if (area === "admission") {
    const names = [...new Set(ukTests(profile, unis).map((x) => x.test))].filter((x) => x === x.toUpperCase());
    if (names.length) return names.map((x) => [{ ru: `${x}: один раздел из официального примера на время`, en: `${x}: one section of an official sample, timed`, uz: `${x}: rasmiy namunadan bitta boʻlim, vaqtga` }, 45] as [Text, number]);
  }
  return POOLS[area];
}

const dayNumber = (date: string) => Math.floor(new Date(`${date}T12:00:00`).getTime() / 864e5);

export const allGaps = (profile: StudentProfile, unis: University[]) => unis.flatMap((u) => analyse(profile, u));

/** Today's tasks: from the gaps, rotating daily, fitted to the time the student said they have. */
export function dailyTasks(profile: StudentProfile, unis: University[], date: string, custom: Extra["customTasks"]): DailyTask[] {
  const gaps = allGaps(profile, unis).filter((g) => g.status !== "met" && g.status !== "not_applicable");
  const areas = new Map<Exclude<Area, "custom" | "project" | "event" | "subject">, "high" | "medium">();
  for (const g of gaps) {
    const a = AREA_OF[g.requirement.kind];
    if (!a) continue;
    const p = g.requirement.importance === "required" && g.status !== "todo" ? "high" : "medium";
    if (areas.get(a) !== "high") areas.set(a, p);
  }
  if (!areas.size) (["activities", "essays"] as const).forEach((a) => areas.set(a, "medium"));
  const n = dayNumber(date);
  const budget = Math.max(45, Math.round((profile.hoursPerWeek * 60) / 7));
  const list: DailyTask[] = [];
  const ordered = [...areas.entries()].sort((a, b) => (a[1] === b[1] ? 0 : a[1] === "high" ? -1 : 1));
  let used = 0;
  for (let round = 0; round < 2; round++) {
    for (const [area, prio] of ordered) {
      const pool = poolFor(area, profile, unis);
      const [title, minutes] = pool[(n + round) % pool.length];
      const id = `${date}:${area}:${(n + round) % pool.length}`;
      if (list.some((x) => x.id === id)) continue;
      if (list.length >= 3 && used + minutes > budget) continue;
      list.push({ id, title, area, priority: round === 0 ? prio : "low", minutes });
      used += minutes;
      if (list.length >= 6) break;
    }
  }
  for (const c of custom.filter((c) => c.date === date))
    list.push({ id: c.id, title: { ru: c.title, en: c.title, uz: c.title }, area: "custom", priority: "medium", minutes: c.minutes, custom: true });
  return list;
}

/** Consecutive days with at least one finished task, up to today (today may still be open). */
export function streak(tasksDone: Extra["tasksDone"], date: string) {
  const active = new Set(Object.entries(tasksDone).filter(([, ids]) => ids.length).map(([d]) => d));
  let n = 0;
  const d = new Date(`${date}T12:00:00`);
  if (!active.has(date)) d.setDate(d.getDate() - 1);
  for (;;) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (!active.has(key)) break;
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// ---------- insights ----------

const KIND_LABEL: Record<RequirementKind, Text> = {
  standardized_test: { ru: "SAT/ACT", en: "SAT/ACT", uz: "SAT/ACT" },
  english_test: { ru: "Английский", en: "English", uz: "Ingliz tili" },
  grades: { ru: "Оценки", en: "Grades", uz: "Baholar" },
  essays: { ru: "Эссе", en: "Essays", uz: "Esse" },
  recommendations: { ru: "Рекомендации", en: "Recommendations", uz: "Tavsiyanomalar" },
  interview: { ru: "Собеседование", en: "Interview", uz: "Suhbat" },
  admission_test: { ru: "Вступительный тест", en: "Admissions test", uz: "Kirish testi" },
  extracurricular: { ru: "Активности", en: "Activities", uz: "Faoliyat" },
  language_other: { ru: "Второй язык", en: "Second language", uz: "Ikkinchi til" },
};
export const kindLabel = (k: RequirementKind, l: Locale) => KIND_LABEL[k][l];

export function insights(profile: StudentProfile, unis: University[], open: RoadmapStep[], l: Locale) {
  const gaps = allGaps(profile, unis);
  const byKind = new Map<RequirementKind, GapItem[]>();
  gaps.forEach((g) => byKind.set(g.requirement.kind, [...(byKind.get(g.requirement.kind) ?? []), g]));
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  for (const [kind, items] of byKind) {
    const measurable = items.filter((i) => i.status !== "not_applicable" && i.status !== "todo");
    if (!measurable.length) continue;
    const met = measurable.filter((i) => i.status === "met").length;
    const cur = measurable.find((i) => i.current)?.current;
    const worst = measurable.filter((i) => i.status !== "met").sort((a, b) => (b.target ?? "").localeCompare(a.target ?? ""))[0];
    if (met === measurable.length)
      strengths.push(l === "ru" ? `${kindLabel(kind, l)}${cur ? ` (${cur})` : ""}: хватает для всех ${measurable.length} вузов` : l === "uz" ? `${kindLabel(kind, l)}${cur ? ` (${cur})` : ""}: ${measurable.length} ta universitetning hammasiga yetadi` : `${kindLabel(kind, l)}${cur ? ` (${cur})` : ""}: enough for all ${measurable.length}`);
    else if (met > 0)
      strengths.push(l === "ru" ? `${kindLabel(kind, l)}: хватает для ${met} из ${measurable.length} вузов` : l === "uz" ? `${kindLabel(kind, l)}: ${measurable.length} ta universitetdan ${met} tasiga yetadi` : `${kindLabel(kind, l)}: enough for ${met} of ${measurable.length}`);
    if (worst)
      weaknesses.push(
        l === "ru"
          ? `${kindLabel(kind, l)}: ${worst.current ? `сейчас ${worst.current}, ` : ""}нужно ${worst.target ?? "добрать"}`
          : l === "uz" ? `${kindLabel(kind, l)}: ${worst.current ? `hozir ${worst.current}, ` : ""}kerak ${worst.target ?? "koʻproq"}` : `${kindLabel(kind, l)}: ${worst.current ? `now ${worst.current}, ` : ""}need ${worst.target ?? "more"}`,
      );
  }
  const todo = [...new Set(gaps.filter((g) => g.status === "todo").map((g) => g.requirement.kind))];
  if (todo.length) weaknesses.push(l === "ru" ? `Ещё не начато: ${todo.map((k) => kindLabel(k, l).toLowerCase()).join(", ")}` : l === "uz" ? `Hali boshlanmagan: ${todo.map((k) => kindLabel(k, l).toLowerCase()).join(", ")}` : `Not started yet: ${todo.map((k) => kindLabel(k, l).toLowerCase()).join(", ")}`);
  const recommendations = open.slice(0, 3).map((s) => s.title[l]);
  return { strengths, weaknesses, recommendations };
}

// ---------- strength by area (0..100) ----------

export function areaStrength(profile: StudentProfile, unis: University[], done: string[]) {
  const gaps = allGaps(profile, unis);
  const score = (kinds: RequirementKind[]) => {
    const m = gaps.filter((g) => kinds.includes(g.requirement.kind) && g.status !== "not_applicable" && g.status !== "todo");
    if (!m.length) return null;
    return Math.round((m.reduce((s, g) => s + (g.status === "met" ? 1 : g.status === "partial" ? 0.5 : 0), 0) / m.length) * 100);
  };
  const levels = ["school", "city", "national", "international"];
  const top = Math.max(-1, ...profile.activities.map((a) => levels.indexOf(a.level)), ...profile.awards.map((a) => levels.indexOf(a.level)));
  const leaders = profile.activities.filter((a) => a.category === "leadership" || a.category === "volunteering").length;
  const roadmap = buildRoadmap(profile, unis);
  const ratio = (ids: string[]) => {
    const own = roadmap.filter((s) => ids.some((p) => s.id.startsWith(p)));
    return own.length ? Math.round((own.filter((s) => done.includes(s.id)).length / own.length) * 100) : 0;
  };
  return [
    { key: "academics", value: score(["grades", "standardized_test"]) ?? 0 },
    { key: "english", value: profile.nativeEnglish ? 100 : score(["english_test"]) ?? 0 },
    { key: "activities", value: top < 0 ? 0 : (top + 1) * 25 },
    { key: "leadership", value: Math.min(100, leaders * 35 + (leaders ? 30 : 0)) },
    { key: "essays", value: ratio(["essays"]) },
    { key: "recs", value: ratio(["recs", "interview"]) },
  ] as const;
}

// ---------- achievements ----------

export function achievements(profile: StudentProfile | null, extra: Extra, done: string[], streakDays: number) {
  const tasks = Object.values(extra.tasksDone).reduce((s, l) => s + l.length, 0);
  const ielts = Math.max(0, ...(profile?.tests ?? []).filter((t) => t.type === "IELTS").map((t) => t.score ?? 0), ...extra.scoreLog.filter((s) => s.test === "IELTS").map((s) => s.score));
  const sat = Math.max(0, ...(profile?.tests ?? []).filter((t) => t.type === "SAT").map((t) => t.score ?? 0), ...extra.scoreLog.filter((s) => s.test === "SAT").map((s) => s.score));
  return [
    { id: "profile", icon: "user", unlocked: !!profile && profile.gpa !== null && profile.targets.length > 0, ru: ["Профиль готов", "Оценки и хотя бы один вуз"], en: ["Profile ready", "Grades and at least one university"], uz: ["Profil tayyor", "Baholar va kamida bitta universitet"] },
    { id: "list", icon: "heart", unlocked: (profile?.targets.length ?? 0) >= 3, ru: ["Список мечты", "3 вуза в списке"], en: ["Dream list", "3 universities on your list"], uz: ["Orzular roʻyxati", "Roʻyxatda 3 ta universitet"] },
    { id: "first-task", icon: "check", unlocked: tasks >= 1, ru: ["Первая задача", "Закрыть одну задачу дня"], en: ["First task", "Finish one daily task"], uz: ["Birinchi vazifa", "Bitta kunlik vazifani bajarish"] },
    { id: "ielts7", icon: "languages", unlocked: ielts >= 7, ru: ["Клуб IELTS 7", "IELTS 7.0 или выше"], en: ["IELTS 7 club", "IELTS 7.0 or higher"], uz: ["IELTS 7 klubi", "IELTS 7.0 yoki undan yuqori"] },
    { id: "sat1400", icon: "target", unlocked: sat >= 1400, ru: ["SAT 1400+", "Результат 1400 или выше"], en: ["SAT 1400+", "A score of 1400 or more"], uz: ["SAT 1400+", "1400 yoki undan yuqori natija"] },
    { id: "streak7", icon: "flame", unlocked: streakDays >= 7, ru: ["Неделя подряд", "7 дней с задачами"], en: ["7-day streak", "7 days in a row"], uz: ["Bir hafta ketma-ket", "7 kun ketma-ket vazifa bajarish"] },
    { id: "steps5", icon: "map", unlocked: done.length >= 5, ru: ["Пять шагов", "5 шагов дорожной карты"], en: ["Five steps", "5 roadmap steps done"], uz: ["Besh qadam", "Yoʻl xaritasidan 5 ta qadam"] },
    { id: "streak30", icon: "trophy", unlocked: streakDays >= 30, ru: ["Месяц подряд", "30 дней с задачами"], en: ["30-day streak", "30 days in a row"], uz: ["Bir oy ketma-ket", "30 kun ketma-ket vazifa bajarish"] },
  ] as const;
}

// ---------- school stages ----------

const STAGE_GOALS: Record<number, Text[]> = {
  9: [{ ru: "Режим учёбы и оценки", en: "Study habits and grades", uz: "Oʻqish tartibi va baholar" }, { ru: "2 кружка или клуба", en: "Join 2 clubs", uz: "2 ta toʻgarak yoki klub" }, { ru: "Английский каждый день", en: "Daily English", uz: "Har kuni ingliz tili" }],
  10: [{ ru: "Первый пробный SAT", en: "First practice SAT", uz: "Birinchi sinov SAT testi" }, { ru: "Свой школьный проект", en: "Lead a school project", uz: "Maktabda oʻz loyihang" }, { ru: "IELTS 6.5 на пробнике", en: "IELTS 6.5 in practice", uz: "Sinovda IELTS 6.5" }],
  11: [{ ru: "SAT и IELTS на целевой балл", en: "SAT and IELTS at target", uz: "SAT va IELTSni kerakli ballga topshirish" }, { ru: "Олимпиада или проект уровня страны", en: "National-level olympiad or project", uz: "Respublika darajasidagi olimpiada yoki loyiha" }, { ru: "Черновики эссе", en: "Essay drafts", uz: "Esse qoralamalari" }],
  12: [{ ru: "Финальные эссе и рекомендации", en: "Final essays and recommendations", uz: "Yakuniy esselar va tavsiyanomalar" }, { ru: "Подать все заявки", en: "Submit every application", uz: "Barcha arizalarni topshirish" }, { ru: "Собеседования", en: "Interviews", uz: "Suhbatlar" }],
};

export function stages(profile: StudentProfile, steps: RoadmapStep[], done: string[], now = new Date()) {
  // School year Sep..Aug. The year the student finishes = graduationYear.
  const schoolYearStart = (grade: number) => profile.graduationYear - 1 - (12 - grade);
  const curYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return [9, 10, 11, 12].map((g) => {
    const y = schoolYearStart(g);
    const from = `${y}-09`;
    const to = `${y + 1}-08`;
    const own = steps.filter((s) => s.dueMonth >= from && s.dueMonth <= to);
    const past = y < curYear;
    const current = y === curYear;
    const pct = past ? 100 : own.length ? Math.round((own.filter((s) => done.includes(s.id)).length / own.length) * 100) : 0;
    return { grade: g, from, to, goals: STAGE_GOALS[g], steps: own, past, current, pct };
  });
}

// ---------- mentor (works without AI; the page upgrades to Claude when available) ----------

export const quickPrompts = (unis: University[], l: Locale, profile?: StudentProfile | null) => {
  const own = trackOf(profile)?.ask[l];
  const first = unis[0]?.name.replace(/ \(.*\)/, "") ?? (l === "ru" ? "моего вуза" : l === "uz" ? "mening universitetim" : "my university");
  const list = l === "ru"
    ? [`Что тормозит мой профиль для ${first}?`, "План подготовки к SAT на 30 дней", "5 тем для эссе из моей жизни", "Какие летние программы посмотреть?", "Какие дедлайны ближе всего?"]
    : l === "uz" ? [`${first} uchun profilimni nima orqaga tortyapti?`, "SATga 30 kunlik tayyorgarlik rejasi", "Hayotimdan esse uchun 5 ta mavzu", "Qaysi yozgi dasturlarni koʻrib chiqay?", "Qaysi muddatlar eng yaqin?"]
    : [`What's holding my profile back for ${first}?`, "A 30-day SAT plan", "5 essay topics from my life", "Which summer programs should I look at?", "Which deadlines are closest?"];
  return own ? [own, ...list] : list;
};

/** "What should I do for my field?" in three languages. */
const ABOUT_FIELD = /направлен|специальност|професси|сфер[аеуы]|факультет|моей стран|my (major|field|subject|country)|for my degree|yoʻnalish|yo'nalish|yonalish|mutaxassislig|soham|mamlakatim/i;

/** Advice for the chosen field and home country without AI. */
export function fieldReply(profile: StudentProfile, unis: University[], l: Locale): string {
  const track = trackOf(profile);
  const L = (ru: string, en: string, uz: string) => (l === "ru" ? ru : l === "uz" ? uz : en);
  const tried = testMajorsOf(profile).map((m) => m.label[l]).join(", ");
  if (!track && tried)
    return L(`Ты ещё не решил, но по тесту тебе подходят: ${tried}. Дай каждому 2 недели: короткий курс, одна книга, разговор с человеком из профессии. Где теряешь счёт времени, то и выбирай в анкете, а я перестрою план.`, `You haven't decided yet, but the test suggests: ${tried}. Give each 2 weeks: a short course, one book, a talk with someone in the job. Pick the one where you lose track of time, update your profile and I'll rebuild the plan.`, `Hali qaror qilmagansan, lekin test boʻyicha senga mos: ${tried}. Har biriga 2 hafta ber: qisqa kurs, bitta kitob, shu kasbdagi odam bilan suhbat. Qaysi birida vaqtni unutsang, anketada oʻshani tanla, rejani qayta tuzaman.`);
  if (!track)
    return profile.major && profile.major !== UNDECIDED
      ? L(`У тебя указано «${profile.major}». Выбери направление из списка в анкете, и я подстрою под него план и задачи.`, `You wrote “${profile.major}”. Pick your field from the list in your profile and I'll shape the plan and tasks around it.`, `Sen «${profile.major}» deb yozgansan. Anketadagi roʻyxatdan yoʻnalish tanla, rejani unga moslayman.`)
      : L("Направление ещё не выбрано, и это нормально. Возьми 3 сферы, каждой дай 2 недели: короткий курс, одна книга, разговор с человеком из профессии. Смотри, где ты теряешь счёт времени. Потом обнови анкету, и я перестрою план.", "You haven't chosen a field yet, and that's fine. Take 3 areas and give each 2 weeks: a short course, one book, a talk with someone in the job. Notice where you lose track of time. Then update your profile and I'll rebuild the plan.", "Hali yoʻnalish tanlamagansan, bu normal. 3 ta sohani olib, har biriga 2 hafta ber: qisqa kurs, bitta kitob, shu kasbdagi odam bilan suhbat. Qayerda vaqtni unutayotganingni kuzat. Keyin anketani yangila, rejani qayta tuzaman.");
  const tests = ukTests(profile, unis);
  const more = tracksOf(profile).slice(1);
  const subjects = subjectsOf(profile);
  return [
    `${majorNames(profile, l)}. ${L("Что ценят", "What readers value", "Nima qadrlanadi")}: ${track.signal[l][0].toLowerCase()}${track.signal[l].slice(1)}.`,
    [`• ${track.project[l]}`, `• ${track.contest.title[l]}`, `• ${track.read[l]}`].join("\n"),
    ...more.map((x) => `${x.major.label[l]}: ${x.track.signal[l][0].toLowerCase()}${x.track.signal[l].slice(1)}. ${x.track.contest.title[l]}.`),
    subjects.length ? `${L("Сильнейшие по QS 2026", "Strongest in QS 2026", "QS 2026 boʻyicha eng kuchlilar")} (${subjects.map((s) => subjectName(s, l)).join(" + ")}): ${bestFor(profile, 5).map(shortUni).join(", ")}.` : "",
    tests.length ? `${L("Тесты в твоих вузах", "Tests at your universities", "Universitetlaringdagi testlar")}: ${tests.map((x) => `${shortUni(x.uni)}: ${x.test}`).join(", ")}.` : "",
    isHomeCode(profile.country) ? L(`Документы, стипендии и визу (${homeName(profile.country, "ru")}) я уже поставил в дорожную карту.`, `Documents, scholarships and visa steps (${homeName(profile.country, "en")}) are already in your roadmap.`, `Hujjatlar, stipendiya va viza qadamlari (${homeName(profile.country, "uz")}) allaqachon yoʻl xaritangda.`) : "",
    `${L("Начни сегодня с этого", "Start today with this", "Bugun shundan boshla")}: ${track.tasks[0][0][l]} (${track.tasks[0][1]} ${L("мин", "min", "daq")}).`,
  ].filter(Boolean).join("\n\n");
}

export function mentorReply(q: string, profile: StudentProfile, unis: University[], l: Locale, open: RoadmapStep[]): string {
  const s = q.toLowerCase();
  const ru = l === "ru";
  if (ABOUT_FIELD.test(s)) return fieldReply(profile, unis, l);
  const uni = unis.find((u) => s.includes(u.name.toLowerCase().split(" ")[0]) || s.includes(u.id)) ?? unis[0];
  if (/тормоз|не хватает|holding|missing|gap|шанс|chance/.test(s) && uni) {
    const items = analyse(profile, uni).filter((i) => i.status !== "met" && i.status !== "not_applicable");
    const r = readiness(analyse(profile, uni));
    if (!items.length) return ru ? `По ${uni.name} все проверяемые требования закрыты (${r}%). Дальше решают эссе, рекомендации и активности.` : uzOn() ? `${uni.name} uchun tekshirsa boʻladigan barcha talablar bajarilgan (${r}%). Qolganini esselar, tavsiyanomalar va faoliyat hal qiladi.` : `For ${uni.name} every checkable requirement is met (${r}%). Essays, recommendations and activities decide the rest.`;
    return (ru ? `${uni.name}: закрыто ${r}%. Что тормозит:\n` : uzOn() ? `${uni.name}: talablarning ${r}% i bajarilgan. Nima toʻxtatib turibdi:\n` : `${uni.name}: ${r}% covered. What's holding you back:\n`) +
      items.map((i) => `• ${kindLabel(i.requirement.kind, l)}${i.current ? `: ${i.current}` : ""}${i.target ? ` → ${i.target}` : ""}`).join("\n") +
      (open[0] ? (ru ? `\n\nНачни с: ${open[0].title.ru}` : uzOn() ? `\n\nShundan boshla: ${tx(open[0].title, "uz")}` : `\n\nStart with: ${open[0].title.en}`) : "");
  }
  if (/sat|сат/.test(s)) {
    const cur = profile.tests.find((t) => t.type === "SAT")?.score;
    const target = Math.max(1450, ...allGaps(profile, unis).filter((g) => g.requirement.kind === "standardized_test" && g.target?.startsWith("SAT")).map((g) => Number(g.target!.split(" ")[1])));
    return ru
      ? `Цель SAT ${target}${cur ? `, сейчас ${cur}` : ""}. 30 дней:\n• Неделя 1: диагностика, разбор ошибок по темам\n• Неделя 2: математика 45 мин в день, алгебра и функции\n• Неделя 3: Reading & Writing, 2 текста в день на время\n• Неделя 4: два полных пробника, разбор каждой ошибки\nКаждый день: 20 слов в контексте.`
      : uzOn() ? `SAT maqsadi ${target}${cur ? `, hozir ${cur}` : ""}. 30 kun:\n• 1-hafta: diagnostik test, xatolarni mavzular boʻyicha ajrat\n• 2-hafta: kuniga 45 daqiqa matematika, algebra va funksiyalar\n• 3-hafta: Reading & Writing, kuniga vaqtga 2 ta matn\n• 4-hafta: ikkita toʻliq sinov testi, har bir xatoni tahlil qil\nHar kuni: kontekst ichida 20 ta soʻz.` : `SAT target ${target}${cur ? `, now ${cur}` : ""}. 30 days:\n• Week 1: diagnostic test, sort mistakes by topic\n• Week 2: 45 min of math a day, algebra and functions\n• Week 3: Reading & Writing, 2 timed passages a day\n• Week 4: two full practice tests, review every mistake\nDaily: 20 words in context.`;
  }
  if (/эссе|essay|тем/.test(s)) {
    const acts = profile.activities.map((a) => a.title).filter(Boolean);
    const base = ru
      ? [`Момент, когда ты выбрал ${majorName(profile, "ru").toLowerCase() || "свою специальность"}`, "Ошибка, которая чему-то научила", "Место или человек из твоего города", "Проблема, которую ты решил сам", "Что ты делаешь, когда никто не видит"]
      : uzOn() ? [`${majorName(profile, "uz").toLowerCase() || "mutaxassisliging"}ni tanlagan lahza`, "Senga nimanidir oʻrgatgan xato", "Shahringdagi joy yoki inson", "Oʻzing hal qilgan muammo", "Hech kim koʻrmayotganda nima qilasan"]
      : [`The moment you chose ${majorName(profile, "en") || "your field"}`, "A mistake that taught you something", "A place or person from your town", "A problem you solved on your own", "What you do when nobody's watching"];
    if (acts[0]) base[3] = ru ? `Что изменилось благодаря «${acts[0]}»` : uzOn() ? `“${acts[0]}” tufayli nima oʻzgardi` : `What changed because of “${acts[0]}”`;
    return (ru ? "5 тем для эссе:\n" : uzOn() ? "Esse uchun 5 ta mavzu:\n" : "5 essay topics:\n") + base.map((x, i) => `${i + 1}. ${x}`).join("\n") + (ru ? "\n\nВыбери ту, где есть конкретная сцена и твой выбор." : uzOn() ? "\n\nAniq sahna va sen qilgan tanlov bor mavzuni tanla." : "\n\nPick the one with a concrete scene and a choice you made.");
  }
  if (/летн|summer|программ/.test(s)) {
    return ru
      ? "Куда смотреть:\n• Исследовательские школы при университетах (например, RSI в MIT, PROMYS, Ross по математике)\n• Онлайн-исследования с ментором\n• Олимпиадные сборы своей страны\n• Летние школы топ-вузов по твоей специальности\nСроки и условия меняются: проверь на официальных сайтах, подача обычно зимой."
      : uzOn() ? "Qayerdan qidirish kerak:\n• Universitetlardagi tadqiqot maktablari (masalan, MITdagi RSI, PROMYS, matematika uchun Ross)\n• Mentor bilan onlayn tadqiqot\n• Mamlakatingdagi olimpiada yigʻinlari\n• Oʻz sohangdagi top universitetlarning yozgi maktablari\nSanalar oʻzgaradi: rasmiy saytlarni tekshir, arizalar odatda qishda yopiladi." : "Where to look:\n• Research schools at universities (e.g. RSI at MIT, PROMYS, Ross for math)\n• Online research with a mentor\n• Your country's olympiad camps\n• Summer schools at top universities in your field\nDates change: check official sites, applications usually close in winter.";
  }
  if (/дедлайн|deadline|срок/.test(s)) {
    const steps = open.filter((x) => x.kind === "application").slice(0, 4);
    if (!steps.length) return ru ? "Добавь вузы в список, и я покажу их дедлайны." : uzOn() ? "Universitetlarni roʻyxatingga qoʻsh, men ularning muddatlarini koʻrsataman." : "Add universities to your list and I'll show their deadlines.";
    return (ru ? "Ближайшие подачи:\n" : uzOn() ? "Eng yaqin ariza muddatlari:\n" : "Closest applications:\n") + steps.map((x) => `• ${x.title[l]}`).join("\n");
  }
  if (/ielts|toefl|англ|english/.test(s)) {
    const cur = profile.tests.find((t) => t.type === "IELTS")?.score;
    return ru
      ? `IELTS${cur ? ` сейчас ${cur}` : ""}. Самый быстрый рост даёт Writing: одно эссе Task 2 через день с проверкой по критериям. Listening и Reading: по тесту на время 3 раза в неделю.`
      : uzOn() ? `IELTS${cur ? ` hozir ${cur}` : ""}. Writing eng tez oʻsadi: kunora bitta Task 2 essesi, mezonlar boʻyicha tekshirilgan holda. Listening va Reading: haftasiga 3 marta vaqtga bitta test.` : `IELTS${cur ? ` now ${cur}` : ""}. Writing grows fastest: one Task 2 essay every other day, checked against the criteria. Listening and Reading: one timed test 3 times a week.`;
  }
  const top = open.slice(0, 3).map((x) => `• ${x.title[l]}`).join("\n");
  return ru
    ? `Я вижу твой профиль и список вузов. Сейчас главное:\n${top || "• Заполни профиль и выбери вузы"}\n\nСпроси про конкретный вуз, SAT, IELTS, эссе или дедлайны.`
    : uzOn() ? `Profiling va roʻyxatingni koʻryapman. Hozir ustuvor vazifalar:\n${top || "• Profilni toʻldir va universitetlarni tanla"}\n\nUniversitet, SAT, IELTS, esselar yoki muddatlar haqida soʻra.` : `I can see your profile and list. Right now the priorities are:\n${top || "• Fill in your profile and pick universities"}\n\nAsk about a university, SAT, IELTS, essays or deadlines.`;
}

/** Prompt for Claude when the page can ask it (artifact viewer). */
export function mentorPrompt(profile: StudentProfile, unis: University[], open: RoadmapStep[], l: Locale) {
  const gaps = unis.map((u) => ({
    university: u.name,
    readiness: readiness(analyse(profile, u)),
    gaps: analyse(profile, u).filter((g) => g.status !== "met" && g.status !== "not_applicable").map((g) => `${g.requirement.kind}: ${g.current ?? "-"} -> ${g.target ?? g.requirement.note.en}`),
  }));
  return [
    `You are Getin's admissions mentor for a school student. Answer in ${l === "ru" ? "Russian, addressing the student informally (ты)" : l === "uz" ? "Uzbek (Latin script), addressing the student informally (sen)" : "English"}.`,
    "Be concrete, warm and short: at most 120 words, plain text, use • for lists. Never promise admission or give admission chances in percent.",
    "If you mention programs, dates or numbers that may change, tell the student to check the official site.",
    `Student: grade ${profile.grade}, graduates ${profile.graduationYear}, GPA ${profile.gpa ?? "unknown"}/100, tests ${profile.tests.map((t) => `${t.type} ${t.score}`).join(", ") || "none"}, major ${majorNames(profile, "en") || "undecided"}, activities ${profile.activities.map((a) => `${a.title} (${a.level})`).join("; ") || "none"}, needs aid: ${profile.needsFinancialAid}.`,
    `Universities and gaps: ${JSON.stringify(gaps)}`,
    `Next roadmap steps: ${open.slice(0, 5).map((s) => `${s.title.en} (due ${s.dueMonth})`).join("; ")}`,
  ].join("\n");
}
