import { gradeFacts } from "./schoolYears";
import { tx, uzOn } from "@/lib/lang";
/**
 * Getin coach: daily tasks, insights, area strength, achievements, stages and mentor answers.
 * Everything here is derived from the student's own profile and progress. No invented numbers.
 */
import { analyse } from "./engine";
import { assess, summarize, type Assessment, type PartKey, type Progress } from "./readiness";
import { majorName, majorNames, shortUni, testMajorsOf, trackOf, tracksOf, ukTests, UNDECIDED } from "./fields";
import { bestFor, subjectName, subjectsOf } from "./subjects";
import { homeName, isHomeCode } from "./countries";
import type { Extra } from "./store";
import type { GapItem, Locale, RequirementKind, RoadmapStep, StudentProfile, University } from "./types";

type Text = Record<Locale, string>;
export type Area = "sat" | "english" | "grades" | "activities" | "essays" | "recs" | "interview" | "admission" | "language" | "subject" | "project" | "event" | "custom" | "unis" | "docs" | "apply" | "review";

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
  /** Tied to a date: never shortened. */
  fixed?: boolean;
}

export const allGaps = (profile: StudentProfile, unis: University[]) => unis.flatMap((u) => analyse(profile, u));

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

export function areaStrength(profile: StudentProfile, unis: University[], ready: Assessment[]) {
  const rows = summarize(ready);
  const value = (...keys: PartKey[]) => {
    const own = rows.filter((x) => keys.includes(x.key));
    return own.length ? Math.round((own.reduce((s, x) => s + x.value, 0) / own.length) * 100) : 0;
  };
  const levels = ["school", "city", "national", "international"];
  const top = Math.max(-1, ...profile.activities.map((a) => levels.indexOf(a.level)), ...profile.awards.map((a) => levels.indexOf(a.level)));
  const leaders = profile.activities.filter((a) => a.category === "leadership" || a.category === "volunteering").length;
  return [
    { key: "academics", value: value("grades", "rigor", "tests") },
    { key: "english", value: profile.nativeEnglish ? 100 : value("english") },
    { key: "activities", value: top < 0 ? 0 : (top + 1) * 25 },
    { key: "leadership", value: Math.min(100, leaders * 35 + (leaders ? 30 : 0)) },
    { key: "essays", value: value("essays") },
    { key: "recs", value: value("recs", "interview") },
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

export function mentorReply(q: string, profile: StudentProfile, unis: University[], l: Locale, open: RoadmapStep[], progress: Progress = {}): string {
  const s = q.toLowerCase();
  const ru = l === "ru";
  if (ABOUT_FIELD.test(s)) return fieldReply(profile, unis, l);
  const uni = unis.find((u) => s.includes(u.name.toLowerCase().split(" ")[0]) || s.includes(u.id)) ?? unis[0];
  if (/тормоз|не хватает|holding|missing|gap|шанс|chance/.test(s) && uni) {
    const a = assess(profile, uni, progress);
    const gaps = summarize([a]).filter((x) => x.gain >= 1).slice(0, 6);
    const r = a.value;
    if (!gaps.length) return ru ? `${uni.name}: заявка готова на ${r}%. Осталось перечитать всё и подать вовремя.` : uzOn() ? `${uni.name}: ariza ${r}% tayyor. Hammasini qayta oʻqib, vaqtida topshirish qoldi.` : `${uni.name}: your application is ${r}% ready. Reread everything and submit on time.`;
    return (ru ? `${uni.name}: готовность ${r}%. Что поднимет её сильнее всего:\n` : uzOn() ? `${uni.name}: tayyorlik ${r}%. Uni eng koʻp nima oshiradi:\n` : `${uni.name}: ${r}% ready. What raises it most:\n`) +
      gaps.map((x) => `• ${x.label[l]}${x.detail ? ` (${x.detail})` : ""}: +${Math.round(x.gain)}%`).join("\n") +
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
    readiness: assess(profile, u).value,
    gaps: analyse(profile, u).filter((g) => g.status !== "met" && g.status !== "not_applicable").map((g) => `${g.requirement.kind}: ${g.current ?? "-"} -> ${g.target ?? g.requirement.note.en}`),
  }));
  return [
    `You are Getin's admissions mentor for a school student. Answer in ${l === "ru" ? "Russian, addressing the student informally (ты)" : l === "uz" ? "Uzbek (Latin script), addressing the student informally (sen)" : "English"}.`,
    "Be concrete, warm and short: at most 120 words, plain text, use • for lists. Never promise admission or give admission chances in percent.",
    "If you mention programs, dates or numbers that may change, tell the student to check the official site.",
    `Student: ${gradeFacts(profile)}, GPA ${profile.gpa ?? "unknown"}/100, tests ${profile.tests.map((t) => `${t.type} ${t.score}`).join(", ") || "none"}, major ${majorNames(profile, "en") || "undecided"}, activities ${profile.activities.map((a) => `${a.title} (${a.level})`).join("; ") || "none"}, needs aid: ${profile.needsFinancialAid}.`,
    `Universities and gaps: ${JSON.stringify(gaps)}`,
    `Next roadmap steps: ${open.slice(0, 5).map((s) => `${s.title.en} (due ${s.dueMonth})`).join("; ")}`,
  ].join("\n");
}
