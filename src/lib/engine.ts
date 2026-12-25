import { countryName, freeToStudy, homeName, isHomeCode, sameCountry } from "./countries";
import { majorNames, majorOf, shortUni, testMajorsOf, tracksOf, ukTests, UNDECIDED } from "./fields";
import type {
  ActivityLevel,
  GapItem,
  Locale,
  Requirement,
  RoadmapStep,
  StudentProfile,
  University,
} from "./types";

const LEVELS: ActivityLevel[] = ["school", "city", "national", "international"];
const levelRank = (l: ActivityLevel) => LEVELS.indexOf(l);

const IMPORTANCE_WEIGHT = { required: 3, recommended: 2, optional: 1, not_used: 0 } as const;

/** Compare one requirement with the profile. */
export function checkRequirement(profile: StudentProfile, uni: University, req: Requirement): GapItem {
  const base = { universityId: uni.id, requirement: req, weight: IMPORTANCE_WEIGHT[req.importance] };

  if (req.importance === "not_used") return { ...base, status: "not_applicable" };

  switch (req.kind) {
    case "standardized_test":
    case "english_test": {
      if (req.kind === "english_test" && profile.nativeEnglish) return { ...base, status: "not_applicable" };
      const options = req.options ?? [];
      let best: GapItem | null = null;
      for (const opt of options) {
        const taken = profile.tests.find((t) => t.type === opt.test && t.score !== null);
        const goal = opt.competitive ?? opt.min ?? 0;
        if (!taken) continue;
        const score = taken.score as number;
        const status = score >= goal ? "met" : opt.min !== undefined && score < opt.min ? "missing" : "partial";
        const item: GapItem = { ...base, status, current: `${opt.test} ${score}`, target: `${opt.test} ${goal}` };
        if (!best || rankStatus(item.status) > rankStatus(best.status)) best = item;
      }
      if (best) return best;
      const first = options[0];
      return {
        ...base,
        status: "missing",
        target: first ? `${first.test} ${first.competitive ?? first.min}` : undefined,
      };
    }
    case "grades": {
      if (profile.gpa === null) return { ...base, status: "missing", target: `${req.competitiveGpa}/100` };
      const goal = req.competitiveGpa ?? 90;
      const status = profile.gpa >= goal ? "met" : profile.gpa >= goal - 7 ? "partial" : "missing";
      return { ...base, status, current: `${profile.gpa}/100`, target: `${goal}/100` };
    }
    case "extracurricular": {
      const all = [...profile.activities.map((a) => a.level), ...profile.awards.map((a) => a.level)];
      const top = all.length ? Math.max(...all.map(levelRank)) : -1;
      const need = levelRank(req.minActivityLevel ?? "national");
      const status = top >= need ? "met" : top >= 0 ? "partial" : "missing";
      return { ...base, status, current: top >= 0 ? LEVELS[top] : undefined, target: LEVELS[need] };
    }
    default:
      // Essays, recommendations, interviews, admission tests, other languages: steps to do.
      return { ...base, status: "todo" };
  }
}

function rankStatus(s: GapItem["status"]) {
  return { missing: 0, todo: 1, partial: 2, met: 3, not_applicable: 4 }[s];
}

export function analyse(profile: StudentProfile, uni: University): GapItem[] {
  return uni.requirements.map((r) => checkRequirement(profile, uni, r));
}

/** How well the given scores fit (partial = half), 0..100. Only for picking universities: readiness to apply is in readiness.ts. */
export function scoreFit(items: GapItem[]): number {
  const measurable = items.filter((i) => i.status !== "not_applicable" && i.status !== "todo" && i.weight > 0);
  if (!measurable.length) return 0;
  const total = measurable.reduce((s, i) => s + i.weight, 0);
  const got = measurable.reduce((s, i) => s + i.weight * (i.status === "met" ? 1 : i.status === "partial" ? 0.5 : 0), 0);
  return Math.round((got / total) * 100);
}

// ---------- roadmap ----------

const ym = (y: number, m: number) => `${y}-${String(m).padStart(2, "0")}`;
const addMonths = (s: string, n: number) => {
  const [y, m] = s.split("-").map(Number);
  const t = y * 12 + (m - 1) + n;
  return ym(Math.floor(t / 12), (t % 12) + 1);
};
export const phaseOf = (s: string) => {
  const [y, m] = s.split("-").map(Number);
  return `${y}-${m <= 6 ? "H1" : "H2"}`;
};

/** Application season: deadlines from August of (graduationYear - 1) to July of graduationYear. */
export function deadlineMonth(gradYear: number, month: number, day: number) {
  const year = month >= 8 ? gradYear - 1 : gradYear;
  return { ym: ym(year, month), label: `${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}.${year}` };
}

type Text = Record<Locale, string>;

export function buildRoadmap(profile: StudentProfile, unis: University[], now = new Date()): RoadmapStep[] {
  const nowYm = ym(now.getFullYear(), now.getMonth() + 1);
  const g = profile.graduationYear;
  const steps = new Map<string, RoadmapStep>();
  const clamp = (s: string) => (s < nowYm ? nowYm : s);

  const add = (id: string, title: Text, due: string, kind: RoadmapStep["kind"], priority: RoadmapStep["priority"], uniId: string) => {
    const existing = steps.get(id);
    if (existing) {
      if (!existing.sources.includes(uniId)) existing.sources.push(uniId);
      if (due < existing.dueMonth) existing.dueMonth = clamp(due);
      existing.phase = phaseOf(existing.dueMonth);
      return;
    }
    const dueMonth = clamp(due);
    steps.set(id, { id, title, dueMonth, phase: phaseOf(dueMonth), kind, priority, sources: [uniId] });
  };

  const tests = ukTests(profile, unis);
  for (const uni of unis) {
    const earliest = uni.deadlines
      .map((dl) => deadlineMonth(g, dl.month, dl.day).ym)
      .sort()[0];
    for (const item of analyse(profile, uni)) {
      const r = item.requirement;
      if (item.status === "met" || item.status === "not_applicable") continue;
      const prio = r.importance === "required" ? "high" : "medium";
      switch (r.kind) {
        case "standardized_test": {
          const target = item.target ?? "SAT";
          add(`prep-${target.split(" ")[0]}`, { ru: `Подготовка к экзамену: цель ${target}`, en: `Prepare for the test: target ${target}`, uz: `Tayyorgarlik: maqsad ${target}` }, addMonths(ym(g - 1, 6), -3), r.kind, prio, uni.id);
          add(`take-${target.split(" ")[0]}`, { ru: `Сдать ${target.split(" ")[0]} (с запасом времени на пересдачу)`, en: `Sit the ${target.split(" ")[0]} (leave room for a retake)`, uz: `${target.split(" ")[0]} topshirish (qayta topshirishga vaqt qoldirib)` }, ym(g - 1, 6), r.kind, prio, uni.id);
          break;
        }
        case "english_test":
          add("english", { ru: `Сдать тест по английскому: ${item.target ?? "IELTS"}`, en: `Take an English test: ${item.target ?? "IELTS"}`, uz: `Ingliz tili testini topshirish: ${item.target ?? "IELTS"}` }, ym(g - 1, 9), r.kind, prio, uni.id);
          break;
        case "grades":
          add("grades", { ru: `Поднять средний балл до ${item.target}`, en: `Raise grades to ${item.target}`, uz: `Oʻrtacha bahoni ${item.target} gacha koʻtarish` }, ym(g - 1, 6), r.kind, "high", uni.id);
          break;
        case "extracurricular":
          add("activities", { ru: "Довести одну активность до национального или международного уровня (олимпиада, исследование, проект)", en: "Take one activity to national or international level (olympiad, research, project)", uz: "Bitta faoliyatni respublika yoki xalqaro darajaga olib chiqish (olimpiada, tadqiqot, loyiha)" }, ym(g - 1, 5), r.kind, prio, uni.id);
          break;
        case "language_other":
          add(`lang-${uni.id}`, { ru: `Языковой сертификат для ${uni.name}: ${r.note.ru}`, en: `Language certificate for ${uni.name}: ${r.note.en}`, uz: `${uni.name} uchun til sertifikati: ${r.note.uz ?? r.note.en}` }, addMonths(earliest, -3), r.kind, "high", uni.id);
          break;
        case "admission_test":
          // For UK universities the test depends on the subject, so it is one step for all of them, added below.
          if (uni.system === "ucas" && majorOf(profile)?.track) break;
          add(`admtest-${uni.system}`, { ru: uni.system === "ucas" ? "Зарегистрироваться и сдать вступительный тест (Великобритания)" : `Вступительный экзамен: ${uni.name}`, en: uni.system === "ucas" ? "Register for and sit the UK admissions test" : `Entrance exam: ${uni.name}`, uz: uni.system === "ucas" ? "Buyuk Britaniya kirish testiga roʻyxatdan oʻtish va topshirish" : `Kirish imtihoni: ${uni.name}` }, uni.system === "ucas" ? ym(g - 1, 10) : addMonths(earliest, -1), r.kind, "high", uni.id);
          break;
        case "essays":
          add("essays-start", { ru: "Начать эссе / personal statement: темы и первый черновик", en: "Start essays / personal statement: topics and first draft", uz: "Esse / personal statementni boshlash: mavzular va birinchi qoralama" }, ym(g - 1, 7), r.kind, "high", uni.id);
          add("essays-final", { ru: "Финальные версии всех эссе", en: "Final versions of all essays", uz: "Barcha esselarning yakuniy variantlari" }, addMonths(earliest, -1), r.kind, "high", uni.id);
          break;
        case "recommendations":
          add("recs", { ru: "Попросить учителей о рекомендациях", en: "Ask teachers for recommendations", uz: "Oʻqituvchilardan tavsiyanoma soʻrash" }, ym(g - 1, 9), r.kind, "high", uni.id);
          break;
        case "interview":
          add("interview", { ru: "Подготовка к собеседованиям", en: "Prepare for interviews", uz: "Suhbatlarga tayyorgarlik" }, ym(g - 1, 11), r.kind, prio, uni.id);
          break;
      }
    }
    for (const dl of uni.deadlines) {
      const dm = deadlineMonth(g, dl.month, dl.day);
      const label = dl.type === "early" ? "Early" : dl.type === "ucas" ? "UCAS" : "Regular";
      add(`apply-${uni.id}-${dl.type}`, { ru: `Подать заявку: ${uni.name} (${label}, до ${dm.label})`, en: `Submit application: ${uni.name} (${label}, by ${dm.label})`, uz: `Ariza topshirish: ${uni.name} (${label}, ${dm.label} gacha)` }, dm.ym, "application", dl.type === "regular" || dl.type === "ucas" ? "high" : "medium", uni.id);
    }
  }

  if (unis.length) personalSteps(profile, unis, tests, nowYm, add);

  return [...steps.values()].sort((a, b) => (a.dueMonth === b.dueMonth ? priorityRank(a) - priorityRank(b) : a.dueMonth.localeCompare(b.dueMonth)));
}

type AddStep = (id: string, title: Text, due: string, kind: RoadmapStep["kind"], priority: RoadmapStep["priority"], uniId: string) => void;

/** Steps that exist only because of the student's field of study and home country. */
function personalSteps(profile: StudentProfile, unis: University[], tests: ReturnType<typeof ukTests>, nowYm: string, add: AddStep) {
  const g = profile.graduationYear;
  const forAll = (list: University[], id: string, title: Text, due: string, kind: RoadmapStep["kind"], priority: RoadmapStep["priority"]) => list.forEach((u) => add(id, title, due, kind, priority, u.id));
  /** The ideal month, or a few months from now when it has already passed. */
  const soft = (ideal: string, months: number) => (ideal < nowYm ? addMonths(nowYm, months) : ideal);
  const short = shortUni;

  const [main, ...more] = tracksOf(profile);
  if (main) {
    const { track } = main;
    const name = (l: Locale) => majorNames(profile, l);
    const under = (n: Text, x: Text): Text => ({ ru: `${n.ru} · ${x.ru}`, en: `${n.en} · ${x.en}`, uz: `${n.uz} · ${x.uz}` });
    const step = (x: Text) => under(main.major.label, x);
    forAll(unis, `field-${track.id}-read`, step(track.read), soft(ym(g - 2, 12), 1), "extracurricular", "medium");
    forAll(unis, `field-${track.id}-contest`, step(track.contest.title), soft(ym(g - 1, 4), 2), "extracurricular", "medium");
    forAll(unis, `field-${track.id}-project`, step(track.project), soft(ym(g - 1, 6), 3), "extracurricular", "high");
    // Extra fields add one step each: enough to test the interest without a second full plan.
    for (const x of more) forAll(unis, `field-${x.track.id}-contest`, under(x.major.label, x.track.contest.title), soft(ym(g - 1, 5), 2), "extracurricular", "medium");

    const uk = unis.filter((u) => u.system === "ucas");
    if (tests.length) {
      const list = (l: Locale) => tests.map((x) => `${short(x.uni)}: ${x.test}${x.recommended ? (l === "ru" ? " (желательно)" : l === "uz" ? " (tavsiya etiladi)" : " (recommended)") : ""}`).join(", ");
      forAll(tests.map((x) => x.uni), "admtest-ucas", {
        ru: `Вступительные тесты на «${name("ru")}»: ${list("ru")}. Проверь дату записи на сайте вуза`,
        en: `Admissions tests for ${name("en")}: ${list("en")}. Check the booking dates on the university site`,
        uz: `«${name("uz")}» uchun kirish testlari: ${list("uz")}. Roʻyxatdan oʻtish sanasini universitet saytida tekshir`,
      }, ym(g - 1, 9), "admission_test", "high");
    }
    const unsure = uk.filter((u) => !tests.some((x) => x.uni.id === u.id));
    if (unsure.length)
      forAll(unsure, "admtest-ucas-check", {
        ru: `Проверить, нужен ли вступительный тест на «${name("ru")}» в ${unsure.map(short).join(", ")}`,
        en: `Check whether ${name("en")} needs an admissions test at ${unsure.map(short).join(", ")}`,
        uz: `${unsure.map(short).join(", ")}da «${name("uz")}» uchun kirish testi kerakmi, tekshirish`,
      }, ym(g - 1, 6), "admission_test", "medium");
  } else if (profile.major === UNDECIDED) {
    const tried = testMajorsOf(profile);
    const names = (l: Locale) => tried.map((m) => m.label[l]).join(", ");
    forAll(unis, "field-choose", {
      ru: `Выбрать направление: попробовать ${tried.length ? names("ru") : "3 сферы"} по 2 недели (курс, книга, разговор с человеком из профессии) и обновить анкету`,
      en: `Choose a field: try ${tried.length ? names("en") : "3 areas"} for 2 weeks each (a course, a book, a talk with someone in the job) and update your profile`,
      uz: `Yoʻnalish tanlash: ${tried.length ? `quyidagilarni (${names("uz")})` : "3 ta sohani"} 2 haftadan sinab koʻrish (kurs, kitob, shu kasbdagi odam bilan suhbat) va anketani yangilash`,
    }, addMonths(nowYm, 1), "extracurricular", "high");
  }

  const home = profile.country;
  if (!isHomeCode(home)) return;
  const H = (l: Locale) => homeName(home, l);
  const abroad = unis.filter((u) => !sameCountry(home, u.country));
  if (!abroad.length) return;
  if (profile.curriculum === "national") {
    // US universities accept a national school certificate; elsewhere it often needs A-levels, APs or a foundation year on top.
    const strict = abroad.filter((u) => u.country !== "US");
    if (strict.length)
      forAll(strict, "country-recognition", {
        ru: `Узнать на сайтах ${strict.slice(0, 3).map(short).join(", ")}, принимают ли школьный аттестат (${H("ru")}) или нужны A-level, AP либо подготовительный год`,
        en: `Check with ${strict.slice(0, 3).map(short).join(", ")} whether your school certificate (${H("en")}) is accepted or you need A-levels, APs or a foundation year`,
        uz: `${strict.slice(0, 3).map(short).join(", ")} saytlarida maktab attestating (${H("uz")}) qabul qilinadimi yoki A-level, AP yoxud tayyorlov yili kerakmi, aniqlash`,
      }, soft(ym(g - 2, 10), 1), "grades", "high");
  }
  forAll(abroad, "country-docs", {
    ru: `Документы (${H("ru")}): загранпаспорт, табели и аттестат, с заверенным переводом, если они не на английском`,
    en: `Documents (${H("en")}): passport, transcripts and certificate, with a certified translation if they are not in English`,
    uz: `Hujjatlar (${H("uz")}): xorijga chiqish pasporti, tabel va attestat, ingliz tilida boʻlmasa, tasdiqlangan tarjimasi bilan`,
  }, ym(g - 1, 9), "recommendations", "high");
  if (profile.needsFinancialAid)
    forAll(abroad, "country-aid", home === "UZ"
      ? { ru: "Проверить конкурс фонда «Эл-юрт умиди» на учёбу за рубежом: сроки и условия на el-yurt.uz", en: "Check the El-Yurt Umidi Foundation competition for study abroad: dates and terms on el-yurt.uz", uz: "«El-yurt umidi» jamgʻarmasining xorijda oʻqish tanlovini tekshirish: muddat va shartlar el-yurt.uz saytida" }
      : { ru: `Найти государственные стипендии на учёбу за рубежом (${H("ru")}): условия, сроки и обязательства после учёбы`, en: `Find government scholarships for study abroad (${H("en")}): terms, dates and obligations after you graduate`, uz: `Xorijda oʻqish uchun davlat stipendiyalarini topish (${H("uz")}): shartlar, muddatlar va oʻqishdan keyingi majburiyatlar` },
      soft(ym(g - 1, 5), 2), "recommendations", "high");
  const visa = new Map<string, University[]>();
  for (const u of abroad) if (!freeToStudy(home, u.country)) visa.set(u.country, [...(visa.get(u.country) ?? []), u]);
  for (const [c, list] of visa)
    forAll(list, `visa-${c}`, {
      ru: `После зачисления: студенческая виза (${countryName(c, "ru")}). Проверь требования для своего гражданства`,
      en: `After admission: student visa (${countryName(c, "en")}). Check the rules for your citizenship`,
      uz: `Qabuldan keyin: talaba vizasi (${countryName(c, "uz")}). Fuqaroliging uchun talablarni tekshir`,
    }, ym(g, 5), "recommendations", "medium");
}

const priorityRank = (s: RoadmapStep) => ({ high: 0, medium: 1, low: 2 })[s.priority];

/** Steps due in the next `months` months: the focus for this week. */
export function currentFocus(steps: RoadmapStep[], now = new Date(), months = 3) {
  const nowYm = ym(now.getFullYear(), now.getMonth() + 1);
  const until = addMonths(nowYm, months);
  const open = steps.filter((s) => s.kind !== "application");
  const soon = open.filter((s) => s.dueMonth <= until);
  return (soon.length >= 3 ? soon : open.slice(0, 3)).slice(0, 5);
}

// ---------- catalog helpers ----------

/** Next occurrence of each deadline from `now`, soonest first. */
export function upcomingDeadlines(uni: University, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return uni.deadlines
    .map((dl) => {
      let date = new Date(today.getFullYear(), dl.month - 1, dl.day);
      if (date < today) date = new Date(today.getFullYear() + 1, dl.month - 1, dl.day);
      const days = Math.round((date.getTime() - today.getTime()) / 864e5);
      return { ...dl, date, days };
    })
    .sort((a, b) => a.days - b.days);
}

export const requirementOf = (uni: University, kind: Requirement["kind"]) => uni.requirements.find((r) => r.kind === kind);

export function testPolicy(uni: University): "required" | "not" {
  const r = requirementOf(uni, "standardized_test");
  return r && r.importance === "required" ? "required" : "not";
}

/** Deadlines for a given profile's application season, with days left from now. */
export function seasonDeadlines(uni: University, gradYear: number, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return uni.deadlines.map((dl) => {
    const year = dl.month >= 8 ? gradYear - 1 : gradYear;
    const date = new Date(year, dl.month - 1, dl.day);
    return { ...dl, date, days: Math.round((date.getTime() - today.getTime()) / 864e5) };
  });
}
