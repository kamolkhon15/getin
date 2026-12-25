/**
 * How ready the student is to apply, 0..100, per university and for the whole list.
 *
 * Every part of an application counts, and a part that has not been started counts as zero.
 * Weights follow what universities say they weigh; they are our reading of these sources, not an official formula:
 * - US: Common Data Set, section C7 (Stanford, Princeton, Yale rate course rigor, grades, essays, recommendations,
 *   activities and talent "very important"; MIT puts character first), NACAC survey of admission factors.
 * - Oxford and Cambridge: grades, admissions test, written statement, reference and interview; activities outside
 *   the subject "will never make up for lower academic potential" (Cambridge).
 * - Elsewhere: mostly grades, an accepted school qualification and language.
 * This is never an admission chance.
 */
import { sameCountry } from "./countries";
import { requirementOf } from "./engine";
import { majorOf, shortUni, ukTests } from "./fields";
import { nicheProgress } from "./niche";
import type { Extra } from "./store";
import type { ActivityLevel, Importance, Locale, StudentProfile, TestType, University } from "./types";

type Text = Record<Locale, string>;
const T = (ru: string, en: string, uz: string): Text => ({ ru, en, uz });

export type PartKey = "grades" | "rigor" | "tests" | "english" | "admission" | "essays" | "recs" | "interview" | "activities" | "spike" | "service" | "language";

/** Steps the site cannot see for itself: the student marks how far they are, 0..3. */
export type PrepKind = "rigor" | "recs" | "interview" | "admission" | "language";
export const PREP_LEVELS: Record<PrepKind, Text[]> = {
  rigor: [T("Только школа", "School only", "Faqat maktab"), T("Начал AP, A-level или foundation", "Started AP, A-levels or a foundation year", "AP, A-level yoki foundation boshladim"), T("Сдал часть", "Passed some", "Bir qismini topshirdim"), T("Сдал всё, что нужно", "Passed all I need", "Keraklisini topshirdim")],
  recs: [T("Не просил", "Not asked", "Soʻramaganman"), T("Выбрал учителей", "Chose teachers", "Oʻqituvchilarni tanladim"), T("Согласились", "They agreed", "Rozi boʻlishdi"), T("Письма готовы", "Letters are ready", "Xatlar tayyor")],
  interview: [T("Не готовился", "Not started", "Boshlamadim"), T("Начал готовиться", "Started", "Boshladim"), T("Были пробные", "Did mock interviews", "Sinov suhbatlari boʻldi"), T("Готов", "Ready", "Tayyorman")],
  admission: [T("Не готовлюсь", "Not started", "Boshlamadim"), T("Готовлюсь", "Preparing", "Tayyorlanyapman"), T("Пробник на нужный балл", "Mock at target score", "Sinovda kerakli ball"), T("Сдал", "Passed", "Topshirdim")],
  language: [T("Не учу", "Not learning", "Oʻrganmayapman"), T("Учу", "Learning", "Oʻrganyapman"), T("Почти нужный уровень", "Almost there", "Deyarli kerakli daraja"), T("Есть сертификат", "Have the certificate", "Sertifikat bor")],
};
const PREP_VALUE = [0, 0.25, 0.6, 1];

export interface Part {
  key: PartKey;
  label: Text;
  /** Share of this university's score, 0..1; all parts add up to 1. */
  weight: number;
  /** How much of the part is ready, 0..1. */
  value: number;
  /** Where the student is now, e.g. "95/100 → 96/100". */
  detail?: string;
  tip: Text;
  href: string;
  prep?: { id: string; kind: PrepKind; level: number; name?: string };
  /** Nothing can be submitted without it. */
  blocks: boolean;
}
export interface Assessment { uni: string; value: number; parts: Part[]; blockers: Part[] }
/** What the student has done outside the profile. Everything is optional, so old saved data works. */
export interface Progress { done?: string[]; extra?: Partial<Pick<Extra, "essays" | "niche" | "prep">> }

/** While something mandatory is missing, the result stays below this, however strong the rest is. */
export const BLOCKED_MAX = 60;

const LABEL: Record<PartKey, Text> = {
  grades: T("Оценки", "Grades", "Baholar"),
  rigor: T("Уровень школьной программы", "School programme", "Maktab dasturi darajasi"),
  tests: T("SAT / ACT", "SAT / ACT", "SAT / ACT"),
  english: T("Английский", "English", "Ingliz tili"),
  admission: T("Вступительный тест", "Admissions test", "Kirish testi"),
  essays: T("Эссе", "Essays", "Esselar"),
  recs: T("Рекомендации", "Recommendations", "Tavsiyanomalar"),
  interview: T("Собеседование", "Interview", "Suhbat"),
  activities: T("Активности", "Activities", "Faoliyat"),
  spike: T("Глубина в своей теме", "Depth in your field", "Oʻz sohangda chuqurlik"),
  service: T("Лидерство и помощь другим", "Leadership and service", "Yetakchilik va yordam"),
  language: T("Язык обучения", "Language of teaching", "Taʼlim tili"),
};

type Weights = Partial<Record<PartKey, number>>;
const US: Weights = { grades: 18, rigor: 13, tests: 14, essays: 17, recs: 11, activities: 10, spike: 8, service: 5, english: 4, interview: 3, admission: 10, language: 10 };
const OXBRIDGE: Weights = { grades: 20, rigor: 15, admission: 20, interview: 20, essays: 8, spike: 7, recs: 5, english: 5 };
const UK: Weights = { grades: 32, rigor: 20, admission: 14, interview: 8, essays: 14, recs: 8, english: 12, spike: 4 };
const OTHER: Weights = { grades: 42, rigor: 14, language: 20, admission: 18, english: 14, tests: 10, essays: 10, recs: 8, interview: 6, activities: 8 };

const weightsFor = (u: University): Weights =>
  u.country === "US" ? US : u.country === "UK" ? (requirementOf(u, "interview")?.importance === "required" ? OXBRIDGE : UK) : OTHER;

const IMPORTANCE: Record<Importance, number> = { required: 1, recommended: 0.6, optional: 0.3, not_used: 0 };
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const LEVELS: ActivityLevel[] = ["school", "city", "national", "international"];

/** Below this score a test shows no preparation yet. */
const FLOOR: Partial<Record<TestType, number>> = { SAT: 1000, ACT: 19, IELTS: 4, TOEFL: 35, DUOLINGO: 70 };

/** An 11-year school certificate does not give direct entry to UK degrees (checked for these on Oxford's and Edinburgh's country pages). */
const NO_DIRECT_UK = new Set(["UZ", "KZ", "RU"]);
const EUROPE = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB".split(" "));

/** How far the student's school programme goes on its own; null when the country accepts it and nothing more is asked. */
function programme(p: StudentProfile, u: University): number | null {
  if (sameCountry(p.country, u.country)) return u.country === "US" ? (p.curriculum === "national" ? 0.5 : 1) : null;
  if (p.curriculum === "ib" || p.curriculum === "a_level") return 1;
  if (p.curriculum === "ap") return u.country === "US" ? 1 : 0.8;
  if (u.country === "US") return 0.35;
  if (EUROPE.has(p.country)) return null;
  if (u.country === "UK") return NO_DIRECT_UK.has(p.country) ? 0 : 0.3;
  return ["DE", "AT", "CH", "NL", "BE", "SE", "DK", "FI", "NO", "IE", "AU", "NZ", "CA", "HK", "SG"].includes(u.country) ? 0.3 : null;
}

/** The best score among the accepted tests, 0..1 against the goal. */
function testValue(p: StudentProfile, u: University, kind: "standardized_test" | "english_test") {
  const options = requirementOf(u, kind)?.options ?? [];
  let best: { value: number; detail: string } | null = null;
  for (const o of options) {
    const score = p.tests.find((t) => t.type === o.test && t.score !== null)?.score;
    const goal = o.competitive ?? o.min;
    if (score === undefined || score === null || !goal) continue;
    const floor = FLOOR[o.test] ?? 0;
    // Below a hard minimum the application is not accepted, so the credit is capped.
    const value = score >= goal ? 1 : clamp((score - floor) / (goal - floor)) * (o.min ? 0.7 : 0.9);
    if (!best || value > best.value) best = { value, detail: score >= goal ? `${o.test} ${score}` : `${o.test} ${score} → ${goal}` };
  }
  const o = options[0];
  return best ?? { value: 0, detail: o ? `→ ${o.test} ${o.competitive ?? o.min}` : undefined };
}

function essayValue(u: University, x: Progress) {
  const docs = (x.extra?.essays ?? []).filter((e) => e.text?.trim());
  // Untested text is a draft; the checker's mark says how close it is to final.
  const best = (kinds: string[]) => Math.max(0, ...docs.filter((e) => kinds.includes(e.kind)).map((e) => {
    const size = e.kind === "ucas" ? e.text.length : e.text.trim().split(/\s+/).length;
    const length = clamp(size / ((e.limit || 650) * 0.7));
    return length * (e.review ? 0.2 + 0.7 * clamp(e.review.score / 100) : 0.25);
  }));
  const main = u.system === "ucas" ? best(["ucas"]) : best(["common_app", "other"]);
  const written = u.system === "ucas" ? main : u.system === "common_app" ? main * 0.65 + best(["supplement"]) * 0.35 : Math.max(main, best(["supplement"]));
  const steps = x.done?.includes("essays-final") ? 1 : x.done?.includes("essays-start") ? 0.2 : 0;
  return Math.max(written, steps);
}

const named = (p: StudentProfile) => p.activities.filter((a) => a.title.trim());

function activityValue(p: StudentProfile, u: University) {
  const levels = [...named(p), ...p.awards].map((a) => LEVELS.indexOf(a.level));
  if (!levels.length) return 0;
  const need = LEVELS.indexOf(requirementOf(u, "extracurricular")?.minActivityLevel ?? "national");
  const top = Math.max(...levels);
  const peak = top >= need ? (top > need || top === 3 ? 1 : 0.85) : (0.8 * (top + 1)) / (need + 1);
  return 0.7 * peak + 0.3 * clamp(levels.length / 5);
}

/** Olympiads, research and an own project: what shows a real interest in the subject. */
function spikeValue(p: StudentProfile, x: Progress) {
  const by = [0.15, 0.35, 0.75, 1];
  const deep = [...named(p).filter((a) => a.category === "olympiad" || a.category === "research"), ...p.awards].map((a) => by[LEVELS.indexOf(a.level)] ?? 0);
  const project = x.extra?.niche?.chosen ? 0.7 * (nicheProgress(x.extra.niche) / 100) : 0;
  const steps = (x.done ?? []).filter((id) => id.startsWith("field-") && /-(read|contest|project)$/.test(id)).length * 0.12;
  return clamp(Math.max(0, project, ...deep) + Math.min(0.36, steps));
}

function serviceValue(p: StudentProfile) {
  const own = named(p).filter((a) => a.category === "leadership" || a.category === "volunteering");
  if (!own.length) return 0;
  return clamp(([0.4, 0.6, 0.85, 1][Math.max(...own.map((a) => LEVELS.indexOf(a.level)))] ?? 0.4) + (own.length > 1 ? 0.15 : 0));
}

/** The student's own mark wins; until there is one, finished roadmap steps speak for it. */
const prepLevel = (x: Progress, id: string, fromSteps = 0) => {
  const own = x.extra?.prep?.[id];
  return typeof own === "number" ? Math.max(0, Math.min(3, Math.round(own))) : fromSteps;
};

export function assess(p: StudentProfile, u: University, x: Progress = {}): Assessment {
  const w = weightsFor(u);
  const parts: Part[] = [];
  const isDone = (id: string) => !!x.done?.includes(id);
  const add = (key: PartKey, factor: number, value: number, more: Omit<Part, "key" | "label" | "weight" | "value" | "blocks"> & { blocks?: boolean }) => {
    const weight = (w[key] ?? 0) * factor;
    if (weight > 0) parts.push({ key, label: LABEL[key], weight, value: clamp(value), blocks: false, ...more });
  };
  const need = (kind: Parameters<typeof requirementOf>[1]) => IMPORTANCE[requirementOf(u, kind)?.importance ?? "not_used"];

  const goal = requirementOf(u, "grades")?.competitiveGpa ?? 90;
  add("grades", 1, p.gpa === null ? 0 : p.gpa >= goal ? 1 : 1 - (goal - p.gpa) / 25, {
    detail: p.gpa === null ? `→ ${goal}/100` : p.gpa >= goal ? `${p.gpa}/100` : `${p.gpa}/100 → ${goal}/100`, href: "/onboarding", blocks: p.gpa === null,
    tip: T("Держи средний балл до конца школы, особенно по предметам своей специальности", "Keep your average up until you finish school, above all in subjects for your degree", "Oʻrtacha bahoni maktab oxirigacha ushlab tur, ayniqsa sohang fanlaridan"),
  });

  const base = programme(p, u);
  if (base !== null) {
    const level = prepLevel(x, "rigor");
    const value = Math.max(base, [0, 0.4, 0.7, 1][level]);
    add("rigor", 1, value, {
      href: "/roadmap", prep: base < 1 ? { id: "rigor", kind: "rigor", level } : undefined, blocks: base === 0 && level === 0,
      tip: u.country === "US"
        ? T("Одних школьных отличных оценок мало: вузы смотрят, взял ли ты самые сложные курсы. Подойдут AP, A-level или курсы университета", "Top school marks are not enough: universities check whether you took the hardest courses. AP, A-levels or university courses work", "Faqat maktab bahosi yetmaydi: eng qiyin kurslarni olganing muhim. AP, A-level yoki universitet kurslari mos")
        : base === 0
          ? T("С одним школьным аттестатом в вузы Великобритании напрямую обычно не берут. Нужны A-level, IB, несколько AP или, где его принимают, foundation", "Your school certificate alone usually does not give direct entry to UK universities. You need A-levels, IB, several APs or, where accepted, a foundation year", "Faqat maktab attestati bilan Buyuk Britaniya universitetlariga odatda toʻgʻridan-toʻgʻri olishmaydi. A-level, IB, bir nechta AP yoki qabul qilinsa, foundation kerak")
          : T("Проверь на сайте вуза, хватает ли твоего аттестата. Часто просят A-level, AP или подготовительный год", "Check on the university site whether your certificate is enough. Many ask for A-levels, APs or a foundation year", "Attestating yetarlimi, universitet saytida tekshir. Koʻpincha A-level, AP yoki tayyorlov yili soʻraladi"),
    });
  }

  const sat = testValue(p, u, "standardized_test");
  add("tests", need("standardized_test"), sat.value, {
    detail: sat.detail, href: "/progress", blocks: need("standardized_test") === 1 && sat.value === 0,
    tip: T("Поставь дату экзамена и занимайся по темпу из раздела «Прогресс»", "Set an exam date and follow the pace in Progress", "Imtihon sanasini belgila va «Natijalar»dagi surʼat boʻyicha tayyorlan"),
  });

  const eng = testValue(p, u, "english_test");
  if (!p.nativeEnglish) add("english", need("english_test"), eng.value, {
    detail: eng.detail, href: "/progress", blocks: need("english_test") === 1 && eng.value < 1,
    tip: T("Без минимального балла заявку не примут", "Applications below the minimum score are not accepted", "Minimal ballsiz ariza qabul qilinmaydi"),
  });

  // In the UK the test depends on the course, so the first field decides; without a field we go by the university.
  const field = majorOf(p)?.track ? ukTests({ major: p.major, extraMajors: [] }, [u])[0] : undefined;
  const byCourse = u.system === "ucas" && !!majorOf(p)?.track;
  if (field || (!byCourse && need("admission_test") > 0)) {
    const id = field ? `admission:${field.test}` : u.system === "ucas" ? "admission:uk" : `admission:${u.id}`;
    const level = prepLevel(x, id, isDone(`admtest-${u.system}`) && u.system === "ucas" ? 3 : 0);
    add("admission", field?.recommended ? 0.5 : 1, PREP_VALUE[level], {
      detail: field?.test, href: "/roadmap", prep: { id, kind: "admission", level, name: field?.test }, blocks: !field?.recommended && level === 0,
      tip: T("Возьми официальные примеры и реши один вариант на время", "Take the official samples and do one paper timed", "Rasmiy namunalarni ol va bitta variantni vaqtga yech"),
    });
  }

  const essays = essayValue(u, x);
  add("essays", need("essays"), essays, {
    detail: u.system === "ucas" ? "UCAS personal statement" : undefined, href: "/essay", blocks: need("essays") === 1 && essays === 0,
    tip: T("Напиши черновик в разделе «Эссе» и проверь его: балл проверки идёт в готовность", "Write a draft in Essays and check it: the mark counts towards readiness", "«Esse» boʻlimida qoralama yozib tekshir: ball tayyorlikka qoʻshiladi"),
  });

  const recs = prepLevel(x, "recs", isDone("recs") ? 2 : 0);
  add("recs", need("recommendations"), PREP_VALUE[recs], {
    href: "/roadmap", prep: { id: "recs", kind: "recs", level: recs },
    tip: T("Выбери учителей, которые хорошо тебя знают, и попроси за 2–3 месяца до подачи", "Choose teachers who know you well and ask 2–3 months before you apply", "Seni yaxshi biladigan oʻqituvchilarni tanla va arizadan 2–3 oy oldin soʻra"),
  });

  const talk = prepLevel(x, "interview", isDone("interview") ? 3 : 0);
  add("interview", need("interview"), PREP_VALUE[talk], {
    href: "/roadmap", prep: { id: "interview", kind: "interview", level: talk },
    tip: T("Проведи пробное собеседование на английском и разбери ответы", "Do a mock interview in English and go over your answers", "Ingliz tilida sinov suhbati oʻtkaz va javoblaringni tahlil qil"),
  });

  if (requirementOf(u, "extracurricular") || u.country === "US") add("activities", 1, activityValue(p, u), {
    href: "/onboarding", tip: T("Важнее 2–3 дела с результатом, чем длинный список. Доведи одно до уровня страны", "Two or three things with results beat a long list. Take one to national level", "Uzun roʻyxatdan natijali 2–3 ta ish muhimroq. Bittasini respublika darajasiga yetkaz"),
  });
  add("spike", 1, spikeValue(p, x), {
    href: "/niche", tip: u.country === "UK"
      ? T("Олимпиада, исследование или чтение по предмету: об этом спросят в personal statement и на собеседовании", "An olympiad, research or reading in your subject: the personal statement and interview are about this", "Fan olimpiadasi, tadqiqot yoki mutolaa: personal statement va suhbat aynan shu haqida")
      : T("Олимпиада, исследование или свой проект, который видно со стороны", "An olympiad, research or your own project that others can see", "Olimpiada, tadqiqot yoki boshqalarga koʻrinadigan oʻz loyihang"),
  });
  add("service", 1, serviceValue(p), {
    href: "/onboarding", tip: T("Вузы США оценивают характер. Его видно по тому, что ты ведёшь и кому помогаешь", "US universities rate character. It shows in what you lead and whom you help", "AQSH universitetlari xarakterni baholaydi. U nimani boshqarishing va kimga yordam berishingda koʻrinadi"),
  });

  const lang = requirementOf(u, "language_other");
  if (lang && !sameCountry(p.country, u.country)) {
    const id = `language:${u.country}`;
    const level = prepLevel(x, id, isDone(`lang-${u.id}`) ? 3 : 0);
    add("language", need("language_other"), PREP_VALUE[level], {
      href: "/roadmap", prep: { id, kind: "language", level }, blocks: false,
      tip: T("Большинство программ здесь на местном языке. Выучи его или найди программу на английском", "Most programmes here are in the local language. Learn it or find one taught in English", "Bu yerda dasturlarning koʻpi mahalliy tilda. Uni oʻrgan yoki inglizcha dastur top"),
    });
  }

  const total = parts.reduce((s, x) => s + x.weight, 0) || 1;
  for (const x of parts) x.weight /= total;
  const raw = parts.reduce((s, x) => s + x.weight * x.value, 0) * 100;
  const blockers = parts.filter((x) => x.blocks);
  return { uni: shortUni(u).replace(/ University$/, ""), value: Math.round(blockers.length ? Math.min(BLOCKED_MAX, raw) : raw), parts, blockers };
}

export interface Summary { key: PartKey; label: Text; value: number; /** Points the average gains when the part is finished. */ gain: number; tip: Text; href: string; unis: string[]; blocks: boolean; preps: NonNullable<Part["prep"]>[]; detail?: string }

/** The same parts across the whole list, the biggest gain first. */
export function summarize(list: Assessment[]): Summary[] {
  const by = new Map<PartKey, Part[]>();
  for (const a of list) for (const x of a.parts) by.set(x.key, [...(by.get(x.key) ?? []), x]);
  return [...by.entries()].map(([key, own]) => {
    const weight = own.reduce((s, x) => s + x.weight, 0);
    const worst = [...own].sort((a, b) => a.value - b.value)[0];
    const preps = new Map(own.flatMap((x) => (x.prep ? [[x.prep.id, x.prep] as const] : [])));
    return {
      key, label: worst.label, tip: worst.tip, href: worst.href, detail: worst.detail, unis: list.filter((a) => a.parts.some((x) => x.key === key)).map((a) => a.uni), blocks: own.some((x) => x.blocks), preps: [...preps.values()],
      value: own.reduce((s, x) => s + x.weight * x.value, 0) / weight,
      gain: (own.reduce((s, x) => s + x.weight * (1 - x.value), 0) / list.length) * 100,
    };
  }).sort((a, b) => b.gain - a.gain);
}

/** Readiness counted this way; older history entries used another formula and are not comparable. */
export const READINESS_VERSION = 2;
export const comparable = (h: Extra["history"]) => h.filter((x) => x.v === READINESS_VERSION);

export const READINESS_SOURCES: { label: string; url: string }[] = [
  { label: "Common Data Set (Princeton)", url: "https://ir.princeton.edu/sites/g/files/toruqf2041/files/documents/CDS_2425_Princeton_v2.pdf" },
  { label: "NACAC", url: "https://nacacnet.org/factors-in-the-admission-decision/" },
  { label: "Oxford", url: "https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/decisions/common-framework" },
  { label: "Cambridge", url: "https://www.undergraduate.study.cam.ac.uk/apply/after/admissions-policy" },
];
