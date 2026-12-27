/**
 * What the plan is made of: concrete pieces of work with a visible result, grouped into streams (exam, project, essays, ...).
 * lib/plan/index.ts lays them out over the days. Unit ids are saved in the student's history, so never rename or reuse one.
 */
import { countryName, freeToStudy, isHomeCode, sameCountry } from "../countries";
import { shortUni, testMajorsOf, tracksOf, ukTests } from "../fields";
import type { Area } from "../coach";
import type { Extra } from "../store";
import type { Locale, StudentProfile, TestType, University } from "../types";
import type { ExamPlan } from "./exams";

export type Text = Record<Locale, string>;
const T = (ru: string, en: string, uz: string): Text => ({ ru, en, uz });

export interface Unit {
  id: string;
  area: Area;
  title: Text;
  minutes: number;
  /** Not before / not later than this date. */
  from?: string;
  due?: string;
  /** Pointless after `due` (a submission, a registration): dropped instead of carried over. */
  hard?: boolean;
  /** Finishing it is a milestone: its name on the map. */
  key?: Text;
  /** Roadmap step (lib/engine.ts) that covers this unit: ticking the step closes the unit too. */
  step?: string;
  href?: string;
  /** What this work leads to, shown under the task. */
  goal?: Text;
}

type Row = [id: string, minutes: number, ru: string, en: string, uz: string, more?: Partial<Unit>];
const rows = (area: Area, list: Row[], common: Partial<Unit> = {}): Unit[] =>
  list.map(([id, minutes, ru, en, uz, more]) => ({ id, area, minutes, title: T(ru, en, uz), ...common, ...more }));

/** The same piece of work over several sittings: "session 2 of 6". */
const sessions = (id: string, n: number, minutes: number, ru: string, en: string, uz: string, key?: Text): Row[] =>
  Array.from({ length: n }, (_, i): Row => [`${id}-${i + 1}`, minutes, `${ru}: занятие ${i + 1} из ${n}`, `${en}: session ${i + 1} of ${n}`, `${uz}: ${n} dan ${i + 1}-mashgʻulot`, key && i === n - 1 ? { key } : undefined]);

// ---------- exams ----------

type Topic = [id: string, section: string, ru: string, en: string, uz: string];

/** Official content domains of the digital SAT (College Board), Math and Reading & Writing in turns. */
const SAT_TOPICS: Topic[] = [
  ["lin", "Math", "линейные уравнения и системы", "linear equations and systems", "chiziqli tenglamalar va sistemalar"],
  ["words", "Reading & Writing", "слова в контексте", "words in context", "kontekstdagi soʻzlar"],
  ["linf", "Math", "линейные функции и текстовые задачи", "linear functions and word problems", "chiziqli funksiyalar va matnli masalalar"],
  ["bound", "Reading & Writing", "границы предложений и пунктуация", "sentence boundaries and punctuation", "gap chegaralari va tinish belgilari"],
  ["quad", "Math", "квадратные уравнения и параболы", "quadratics and parabolas", "kvadrat tenglamalar va parabolalar"],
  ["main", "Reading & Writing", "главная мысль и детали", "central ideas and details", "asosiy fikr va tafsilotlar"],
  ["ratio", "Math", "проценты, отношения и единицы", "percentages, ratios and units", "foizlar, nisbatlar va birliklar"],
  ["form", "Reading & Writing", "согласование, времена и формы слов", "agreement, tense and word forms", "moslashuv, zamonlar va soʻz shakllari"],
  ["exp", "Math", "показательные и нелинейные функции", "exponential and nonlinear functions", "koʻrsatkichli va nochiziqli funksiyalar"],
  ["evid", "Reading & Writing", "доказательства в тексте и графиках", "evidence in texts and graphs", "matn va grafiklardagi dalillar"],
  ["data", "Math", "данные, вероятность и статистика", "data, probability and statistics", "maʼlumotlar, ehtimollik va statistika"],
  ["trans", "Reading & Writing", "связки между предложениями", "transitions", "gaplarni bogʻlovchi soʻzlar"],
  ["geo", "Math", "площади, объёмы, углы и треугольники", "area, volume, angles and triangles", "yuza, hajm, burchak va uchburchaklar"],
  ["infer", "Reading & Writing", "логические выводы и цель текста", "inferences and text purpose", "mantiqiy xulosalar va matn maqsadi"],
  ["circ", "Math", "окружности и тригонометрия", "circles and trigonometry", "aylanalar va trigonometriya"],
  ["synth", "Reading & Writing", "синтез заметок и пары текстов", "rhetorical synthesis and paired texts", "qaydlar sintezi va juft matnlar"],
];
const IELTS_TOPICS: Topic[] = [
  ["w2", "Writing Task 2", "структура эссе-мнения", "structure of an opinion essay", "fikr bildirish essesi tuzilishi"],
  ["l12", "Listening", "части 1 и 2, цифры и имена", "parts 1 and 2, numbers and names", "1- va 2-qismlar, raqam va ismlar"],
  ["rtf", "Reading", "True / False / Not Given", "True / False / Not Given", "True / False / Not Given"],
  ["s1", "Speaking", "часть 1 и часть 2 с записью", "parts 1 and 2, recorded", "1- va 2-qism, ovoz yozib"],
  ["w1", "Writing Task 1", "описание графика", "describing a chart", "grafikni tasvirlash"],
  ["rhead", "Reading", "заголовки к абзацам", "matching headings", "abzaslarga sarlavha tanlash"],
  ["l34", "Listening", "части 3 и 4, лекция", "parts 3 and 4, the lecture", "3- va 4-qismlar, maʼruza"],
  ["w2b", "Writing Task 2", "проблема и решение", "problem and solution essays", "muammo va yechim essesi"],
  ["s3", "Speaking", "часть 3, развёрнутые ответы", "part 3, developed answers", "3-qism, kengaytirilgan javoblar"],
  ["rsum", "Reading", "пропуски в кратком пересказе", "summary completion", "qisqa bayondagi boʻshliqlar"],
  ["voc", "Writing", "связность и точная лексика", "coherence and precise vocabulary", "bogʻlanish va aniq soʻz boyligi"],
];
const ACT_TOPICS: Topic[] = [
  ["alg", "Math", "алгебра и функции", "algebra and functions", "algebra va funksiyalar"],
  ["punct", "English", "пунктуация и структура предложения", "punctuation and sentence structure", "tinish belgilari va gap tuzilishi"],
  ["geom", "Math", "геометрия и тригонометрия", "geometry and trigonometry", "geometriya va trigonometriya"],
  ["read", "Reading", "главная мысль и детали на скорость", "main idea and details at speed", "asosiy fikr va tafsilotlar tezlikka"],
  ["stat", "Math", "статистика и вероятность", "statistics and probability", "statistika va ehtimollik"],
  ["rhet", "English", "стиль и логика текста", "style and organisation", "uslub va matn mantigʻi"],
];
const TOEFL_TOPICS: Topic[] = [
  ["read", "Reading", "академический текст на время", "a timed academic passage", "vaqtga akademik matn"],
  ["list", "Listening", "лекция с конспектом", "a lecture with notes", "konspekt bilan maʼruza"],
  ["speak", "Speaking", "ответы вслух с записью", "recorded spoken answers", "ovoz yozib javob berish"],
  ["write", "Writing", "письменный ответ и правка по критериям", "a written answer, checked against the criteria", "yozma javob va mezonlar boʻyicha tahrir"],
  ["vocab", "Reading", "академическая лексика", "academic vocabulary", "akademik soʻz boyligi"],
];
const TOPICS: Partial<Record<TestType, Topic[]>> = { SAT: SAT_TOPICS, IELTS: IELTS_TOPICS, ACT: ACT_TOPICS, TOEFL: TOEFL_TOPICS };
const HALVES: Partial<Record<TestType, [string, string]>> = { SAT: ["Reading & Writing", "Math"], IELTS: ["Listening + Reading", "Writing + Speaking"], ACT: ["English + Math", "Reading"], TOEFL: ["Reading + Listening", "Speaking + Writing"] };

export const examArea = (t: TestType): Area => (t === "SAT" || t === "ACT" ? "sat" : "english");

/** Ordered sessions for one exam: a diagnostic, every topic, the same topics against the clock, a mock after every six. */
export function examUnits(ex: ExamPlan): Unit[] {
  const { test } = ex;
  const id = test.toLowerCase();
  const area = examArea(test);
  const topics = TOPICS[test] ?? [];
  const [h1, h2] = HALVES[test] ?? ["1", "2"];
  const where = test === "SAT" ? "Bluebook" : "";
  const src = where ? ` (${where})` : "";
  const out: Unit[] = [];
  const mock = (n: number) => out.push(
    { id: `${id}-mock${n}a`, area, minutes: 65, title: T(`${test}, пробник №${n}${src}: ${h1}`, `${test} practice test ${n}${src}: ${h1}`, `${test}, ${n}-sinov testi${src}: ${h1}`) },
    { id: `${id}-mock${n}b`, area, minutes: 75, title: T(`${test}, пробник №${n}${src}: ${h2} и итоговый балл`, `${test} practice test ${n}${src}: ${h2} and your score`, `${test}, ${n}-sinov testi${src}: ${h2} va yakuniy ball`), key: T(`Пробный ${test} №${n}`, `${test} practice test ${n}`, `${n}-sinov ${test}`) },
    { id: `${id}-mock${n}r`, area, minutes: 45, title: T(`${test}: разобрать ошибки пробника №${n} и выписать 3 слабые темы`, `${test}: review practice test ${n} and note your 3 weakest topics`, `${test}: ${n}-sinov testi xatolarini tahlil qilib, 3 ta zaif mavzuni yozish`) },
  );
  mock(1);
  let n = 1;
  let count = 0;
  // Close to the target the basics are known, so practice starts straight against the clock.
  const near = ex.current !== null && (test === "SAT" ? ex.target - ex.current <= 90 : test === "IELTS" ? ex.target - ex.current <= 0.5 : false);
  for (const round of near ? [2, 3] : [1, 2, 3])
    for (const [tid, sec, ru, en, uz] of topics) {
      out.push({
        id: `${id}-${tid}-${round}`, area, minutes: 45,
        title: round === 1
          ? T(`${test} ${sec}, ${ru}: разобрать правила и решить 15–20 заданий`, `${test} ${sec}, ${en}: learn the rules and do 15–20 questions`, `${test} ${sec}, ${uz}: qoidalarni oʻrganib, 15–20 ta topshiriq`)
          : round === 2
            ? T(`${test} ${sec}, ${ru}: набор на время, каждую ошибку в тетрадь`, `${test} ${sec}, ${en}: a timed set, log every mistake`, `${test} ${sec}, ${uz}: vaqtga topshiriqlar, har xatoni daftarga`)
            : T(`${test} ${sec}, ${ru}: самые трудные задания и повтор ошибок`, `${test} ${sec}, ${en}: the hardest questions and past mistakes`, `${test} ${sec}, ${uz}: eng qiyin topshiriqlar va xatolarni takrorlash`),
      });
      if (++count % 6 === 0) mock(++n);
    }
  if (ex.date) {
    const d = (k: number) => shift(ex.date!, k);
    out.push(
      { id: `${id}-final-a-${ex.date}`, area, minutes: 60, from: d(-9), due: d(-3), hard: true, title: T(`${test}: последний пробник в условиях экзамена`, `${test}: last full practice under exam conditions`, `${test}: imtihon sharoitida oxirgi sinov`) },
      { id: `${id}-final-b-${ex.date}`, area, minutes: 25, from: d(-2), due: d(-1), hard: true, title: T(`${test}: пролистать тетрадь ошибок, собрать документы и лечь пораньше`, `${test}: skim your mistake log, pack your ID and sleep early`, `${test}: xatolar daftarini koʻrib chiqish, hujjatlarni tayyorlash va erta uxlash`) },
    );
  }
  return out;
}
const shift = (date: string, n: number) => {
  const x = new Date(`${date}T12:00:00`);
  x.setDate(x.getDate() + n);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};

/** When all topics are done: practice by the student's own mistake log. */
export const examLoop = (test: TestType): Unit[] => {
  const [h1, h2] = HALVES[test] ?? ["1", "2"];
  return rows(examArea(test), [
    [`${test.toLowerCase()}-x1`, 45, `${test} ${h1}: набор на время по слабой теме из тетради ошибок`, `${test} ${h1}: a timed set on a weak topic from your mistake log`, `${test} ${h1}: xatolar daftaridagi zaif mavzudan vaqtga topshiriqlar`],
    [`${test.toLowerCase()}-x2`, 45, `${test} ${h2}: набор на время по слабой теме из тетради ошибок`, `${test} ${h2}: a timed set on a weak topic from your mistake log`, `${test} ${h2}: xatolar daftaridagi zaif mavzudan vaqtga topshiriqlar`],
  ]);
};

export function examRegistration(ex: ExamPlan): Unit[] {
  const out: Unit[] = [];
  const id = ex.test.toLowerCase();
  if (ex.pastDate) out.push({ id: `${id}-result-${ex.pastDate}`, area: "docs", minutes: 10, href: "/progress", title: T(`Внести результат ${ex.test} в «Прогресс», чтобы план пересчитался`, `Enter your ${ex.test} result in Progress so the plan updates`, `${ex.test} natijasini «Natijalar»ga kiritish, reja qayta hisoblanadi`) });
  if (ex.date) {
    const due = shift(ex.regDeadline ?? shift(ex.date, -21), ex.regDeadline ? -3 : 0);
    out.push({
      id: `${id}-reg-${ex.date}`, area: "docs", minutes: 20, from: shift(due, -45), due, hard: true, href: "/progress",
      title: T(`Записаться на ${ex.test}: место, оплата, срок действия паспорта`, `Register for the ${ex.test}: seat, payment, passport validity`, `${ex.test}ga yozilish: joy, toʻlov, pasport muddati`),
      key: T(`Запись на ${ex.test}`, `${ex.test} registration`, `${ex.test}ga yozilish`),
    });
    out.push({ id: `${id}-day-${ex.date}`, area: "docs", minutes: 10, from: ex.date, due: ex.date, hard: true, title: T(`Сегодня ${ex.test}: документ, зарядка, вода, выйти с запасом. Больше никаких задач`, `${ex.test} today: ID, charger, water, leave early. No other tasks`, `Bugun ${ex.test}: hujjat, quvvatlagich, suv, vaqtliroq chiqish. Boshqa vazifa yoʻq`) });
  }
  return out;
}

// ---------- everyday school work ----------

export const GRADES_LOOP = rows("grades", [
  ["gr1", 40, "Слабый предмет: разобрать одну тему до уровня «могу объяснить другу»", "Weakest subject: learn one topic until you can explain it to a friend", "Zaif fan: bitta mavzuni doʻstingga tushuntira oladigan darajada oʻrganish"],
  ["gr2", 30, "Переделать задания, за которые снизили оценку в этом месяце", "Redo the assignments that lost you marks this month", "Shu oyda ball yoʻqotgan topshiriqlarni qayta ishlash"],
  ["gr3", 15, "Спросить учителя, что поднимет оценку до конца четверти, и записать ответ", "Ask a teacher what would raise your grade this term and write it down", "Oʻqituvchidan chorak bahosini nima koʻtarishini soʻrab, yozib olish"],
  ["gr4", 35, "Решить прошлую контрольную на время по самому важному предмету", "Do a past test against the clock in your most important subject", "Eng muhim fandan oʻtgan nazorat ishini vaqtga yechish"],
  ["gr5", 25, "Конспект недели на одну страницу по профильному предмету", "One-page summary of the week in your key subject", "Asosiy fandan haftalik bir sahifalik konspekt"],
]);

export const ENGLISH_LOOP = rows("english", [
  ["en1", 25, "Прочитать статью на английском по своей теме и выписать 10 слов с примерами", "Read an English article on your topic and note 10 words in sentences", "Oʻz mavzungda inglizcha maqola oʻqib, 10 ta soʻzni misol bilan yozish"],
  ["en2", 20, "Рассказать вслух на английском о своём дне: 3 минуты на запись, послушать себя", "Talk about your day in English for 3 minutes, record and listen back", "Kuningni ingliz tilida 3 daqiqa gapirib, yozib olish va tinglash"],
  ["en3", 30, "Подкаст на английском: 15 минут, потом 5 предложений пересказа", "A 15-minute English podcast, then a 5-sentence summary", "15 daqiqalik inglizcha podkast, keyin 5 gapda bayon qilish"],
  ["en4", 30, "Написать абзац на 120 слов со своим мнением и проверить грамматику", "Write a 120-word paragraph with your opinion and check the grammar", "Oʻz fikring bilan 120 soʻzli abzas yozib, grammatikani tekshirish"],
  ["en5", 25, "Посмотреть лекцию на английском и записать 5 главных мыслей", "Watch a lecture in English and note its 5 main points", "Ingliz tilida maʼruza koʻrib, 5 ta asosiy fikrni yozish"],
]);

export const REVIEW_LOOP = rows("review", [
  ["week", 15, "Итоги недели: что сделано, что мешало, что главное на следующей", "Weekly review: what got done, what got in the way, what matters next week", "Hafta yakuni: nima qilindi, nima xalaqit berdi, keyingi haftada nima muhim"],
]);

// ---------- field of study ----------

export function subjectUnits(profile: StudentProfile): Unit[] {
  const [main] = tracksOf(profile);
  if (main) {
    const { track, major } = main;
    const id = track.id;
    const step = `field-${id}-read`;
    const g = track.read;
    const course = rows("subject", [
      [`${id}-r1`, 20, `Составить план на 12 занятий: ${low(g.ru)}`, `Plan 12 sessions: ${low(g.en)}`, `12 ta mashgʻulot rejasini tuzish: ${low(g.uz)}`],
      ...sessions(`${id}-c`, 12, 40, `${major.label.ru}, углубление`, `${major.label.en} in depth`, `${major.label.uz}, chuqurlashtirish`, T(`Углубление закончено: ${major.label.ru}`, `In-depth work finished: ${major.label.en}`, `Chuqurlashtirish tugadi: ${major.label.uz}`)),
    ], { step, goal: track.read });
    // Practice from the field between the lessons, so the course is used right away.
    return course.flatMap((u, i) => {
      if (!i || i % 3) return [u];
      const [title, minutes] = track.tasks[(i / 3 - 1) % track.tasks.length];
      return [u, { id: `${id}-p${i / 3}`, area: "subject" as const, title, minutes }];
    });
  }
  const tried = testMajorsOf(profile).map((m) => m.label);
  const pick = (i: number) => tried[i] ?? T(`сфера №${i + 1}`, `area ${i + 1}`, `${i + 1}-soha`);
  return rows("subject", [
    ...[0, 1, 2].flatMap((i): Row[] => [
      [`try${i}-a`, 40, `Проба сферы (${pick(i).ru}): первый урок бесплатного курса`, `Trying a field (${pick(i).en}): first lesson of a free course`, `Sohani sinash (${pick(i).uz}): bepul kursning birinchi darsi`],
      [`try${i}-b`, 30, `Проба сферы (${pick(i).ru}): разговор с человеком из профессии, 5 вопросов`, `Trying a field (${pick(i).en}): talk to someone in the job, 5 questions`, `Sohani sinash (${pick(i).uz}): shu kasbdagi odam bilan suhbat, 5 ta savol`],
    ]),
    ["choose", 20, "Сравнить три пробы и выбрать направление в анкете", "Compare the three and pick your field in the profile", "Uchala sinovni solishtirib, anketada yoʻnalish tanlash", { href: "/onboarding?step=field", key: T("Направление выбрано", "Field chosen", "Yoʻnalish tanlandi") }],
  ], { step: "field-choose" });
}
const low = (s: string) => s[0].toLowerCase() + s.slice(1);

export function subjectLoop(profile: StudentProfile): Unit[] {
  const tracks = tracksOf(profile);
  if (!tracks.length) return rows("subject", [
    ["cur1", 25, "Посмотреть одно видео о профессии, которая вызывает любопытство, и записать 3 вопроса", "Watch one video about a job you're curious about and write 3 questions", "Qiziqtirgan kasb haqida bitta video koʻrib, 3 ta savol yozish"],
    ["cur2", 30, "Прочитать главу научно-популярной книги и пересказать её в 5 предложениях", "Read a chapter of a popular science book and retell it in 5 sentences", "Ilmiy-ommabop kitobdan bir bob oʻqib, 5 gapda aytib berish"],
  ]);
  // The main field gets two turns for each turn of the extra ones.
  const [main, ...more] = tracks.map((x) => x.track.tasks.map(([title, minutes], i): Unit => ({ id: `${x.track.id}t${i}`, area: "subject", title, minutes })));
  if (!more.length) return main;
  const extra = more[0].flatMap((_, i) => more.map((m) => m[i]).filter(Boolean));
  return extra.flatMap((u, i) => [main[(i * 2) % main.length], main[(i * 2 + 1) % main.length], u]);
}

// ---------- project ----------

export function projectUnits(profile: StudentProfile, extra: Pick<Extra, "niche">, date: string, doneToday: Set<string>): Unit[] {
  const n = extra.niche;
  const track = tracksOf(profile)[0]?.track;
  if (n?.chosen) {
    const name = n.chosen.title.length > 48 ? `${n.chosen.title.slice(0, 48)}…` : n.chosen.title;
    return n.milestones.flatMap((m) => m.tasks.filter((t) => !n.doneTasks.includes(t.id) || doneToday.has(t.id)).map((t, i, l): Unit => ({
      id: t.id, area: "project", minutes: t.minutes, href: "/niche",
      title: T(`${name}: ${t.title}`, `${name}: ${t.title}`, `${name}: ${t.title}`),
      goal: T(`этап «${m.title}»`, `stage “${m.title}”`, `«${m.title}» bosqichi`),
      ...(i === l.length - 1 ? { key: T(`Проект: ${m.title}`, `Project: ${m.title}`, `Loyiha: ${m.title}`) } : {}),
    })));
  }
  const goal = track?.project;
  return rows("project", [
    ["g-pick", 15, "Найти свою тему: консультация из 8 вопросов и 3 идеи проекта", "Find your topic: a consultation of 8 questions and 3 project ideas", "Oʻz mavzungni topish: 8 ta savollik konsultatsiya va 3 ta loyiha gʻoyasi", { href: "/niche", key: T("Тема проекта выбрана", "Project topic chosen", "Loyiha mavzusi tanlandi") }],
    ["g-talk1", 40, "Проект: поговорить с 3 людьми, которых касается проблема, и записать их слова", "Project: talk to 3 people who have the problem and write down their words", "Loyiha: muammo tegishli boʻlgan 3 kishi bilan gaplashib, soʻzlarini yozish"],
    ["g-talk2", 40, "Проект: найти 3 похожих решения и выписать, чего в них не хватает", "Project: find 3 similar solutions and note what they lack", "Loyiha: 3 ta oʻxshash yechim topib, ularda nima yetishmasligini yozish"],
    ["g-page", 30, "Проект на одной странице: вопрос, для кого, как поймёшь, что получилось", "Project on one page: the question, for whom, how you'll know it worked", "Loyiha bir sahifada: savol, kim uchun, natijani qanday bilasan", { key: T("План проекта готов", "Project plan ready", "Loyiha rejasi tayyor") }],
    ...sessions("g-v1", 8, 45, "Проект, первая версия", "Project, first version", "Loyiha, birinchi versiya", T("Первая версия проекта", "First version of the project", "Loyihaning birinchi versiyasi")),
    ["g-test", 40, "Проект: показать 5 людям и записать, что не сработало", "Project: show it to 5 people and note what didn't work", "Loyiha: 5 kishiga koʻrsatib, nima ishlamaganini yozish"],
    ["g-fix", 25, "Проект: выбрать 3 главные правки по отзывам и расставить их по неделям", "Project: pick the 3 main fixes from feedback and spread them over the weeks", "Loyiha: fikrlar boʻyicha 3 ta asosiy tuzatishni tanlab, haftalarga boʻlish"],
    ...sessions("g-v2", 8, 45, "Проект, вторая версия по отзывам", "Project, second version after feedback", "Loyiha, fikrlardan keyingi ikkinchi versiya"),
    ["g-num", 45, "Проект: собрать цифры (люди, замеры, результат до и после)", "Project: collect numbers (people, measurements, before and after)", "Loyiha: raqamlarni yigʻish (odamlar, oʻlchov, oldingi va keyingi natija)", { key: T("Проект с результатом в цифрах", "Project with results in numbers", "Raqamli natijasi bor loyiha") }],
    ["g-pub", 45, "Проект: выложить результат публично с описанием и цифрами", "Project: publish the result with a description and numbers", "Loyiha: natijani tavsif va raqamlar bilan ommaga chiqarish"],
    ["g-mentor", 30, "Проект: написать 3 специалистам и попросить отзыв", "Project: write to 3 experts and ask for feedback", "Loyiha: 3 ta mutaxassisga yozib, fikr soʻrash", { key: T("Проект опубликован", "Project published", "Loyiha chop etildi") }],
  ], { goal, step: track ? `field-${track.id}-project` : undefined });
}

export const PROJECT_LOOP = rows("project", [
  ["keep1", 45, "Проект: одно улучшение по отзывам людей", "Project: one improvement based on feedback", "Loyiha: odamlar fikri boʻyicha bitta yaxshilash"],
  ["keep2", 20, "Проект: обновить цифры и записать в дневник, что изменилось", "Project: update the numbers and log what changed", "Loyiha: raqamlarni yangilab, nima oʻzgarganini kundalikka yozish"],
  ["keep3", 40, "Проект: привлечь ещё одного человека, класс или партнёра", "Project: bring in one more person, class or partner", "Loyiha: yana bitta odam, sinf yoki hamkorni jalb qilish"],
  ["keep4", 40, "Проект: рассказать о нём там, где его ещё не знают (школа, клуб, канал)", "Project: present it where nobody knows it yet (school, club, channel)", "Loyiha: uni hali bilmaydigan joyda taqdim etish (maktab, klub, kanal)"],
]);

// ---------- activities and contests ----------

export function activityUnits(profile: StudentProfile): Unit[] {
  const tracks = tracksOf(profile);
  const main = tracks[0]?.track;
  const goal = main?.contest.title;
  const step = main ? `field-${main.id}-contest` : undefined;
  return rows("activities", [
    ["ct-find", 25, "Конкурс: найти 2 подходящих, выписать даты, правила и как туда попадают", "Contest: find 2 that fit, note the dates, rules and how to get in", "Tanlov: 2 ta mosini topib, sana, qoida va qatnashish yoʻlini yozish", { key: T("Конкурс выбран", "Contest chosen", "Tanlov tanlandi") }],
    ["ct-reg", 20, "Конкурс: зарегистрироваться и записать дату в свои задачи", "Contest: register and note the date in your own tasks", "Tanlov: roʻyxatdan oʻtib, sanani oʻz vazifalaringga yozish", { key: T("Запись на конкурс", "Signed up for the contest", "Tanlovga yozilish") }],
    ["ct-past", 45, "Конкурс: разобрать задания или работы победителей прошлого года", "Contest: study last year's problems or winning entries", "Tanlov: oʻtgan yilgi topshiriqlar yoki gʻoliblar ishini oʻrganish"],
    ...sessions("ct-prep", 6, 45, "Конкурс, подготовка по заданиям прошлых лет", "Contest, preparing with past material", "Tanlov, oʻtgan yillar topshiriqlari bilan tayyorgarlik"),
    ["ct-gap", 40, "Конкурс: подтянуть самое слабое место", "Contest: work on your weakest spot", "Tanlov: eng zaif joyni kuchaytirish"],
    ["ct-mock", 60, "Конкурс: тренировка в условиях, близких к настоящим", "Contest: a practice run under real conditions", "Tanlov: haqiqiy sharoitga yaqin mashq"],
    ["ct-result", 15, "После конкурса записать результат в анкету: место, уровень, сколько было участников", "After the contest add the result to your profile: place, level, number of participants", "Tanlovdan keyin natijani anketaga yozish: oʻrin, daraja, ishtirokchilar soni", { href: "/onboarding" }],
  ], { goal, step });
}

export const ACTIVITY_LOOP = rows("activities", [
  ["act1", 45, "Помочь другим тем, что умеешь: провести занятие, созвон или встречу", "Help others with what you know: run a lesson, call or meetup", "Bilganing bilan boshqalarga yordam ber: dars, qoʻngʻiroq yoki uchrashuv oʻtkazish"],
  ["act2", 50, "Конкурс: задания следующего уровня сложности", "Contest: problems one level harder", "Tanlov: bir daraja qiyinroq topshiriqlar"],
  ["act3", 20, "Взять на себя одно дело с ответственностью в школе или клубе", "Take charge of one thing at school or in a club", "Maktab yoki klubda bitta ishga masʼul boʻlish"],
  ["act4", 15, "Записать активности цифрами: сколько людей, часов, какой результат", "Put your activities into numbers: people, hours, result", "Faoliyatlarni raqamda yozish: odamlar, soatlar, natija"],
]);

// ---------- universities ----------

export function uniUnits(profile: StudentProfile, unis: University[]): Unit[] {
  const out: Unit[] = [];
  const first = tracksOf(profile)[0]?.major.label;
  for (const u of unis.slice(0, 10)) {
    const s = shortUni(u);
    const href = `/universities/${u.id}`;
    out.push({ id: `u-${u.id}-req`, area: "unis", minutes: 25, href, title: T(`${s}: проверить на официальном сайте требования, дедлайн и список документов`, `${s}: check requirements, deadline and documents on the official site`, `${s}: rasmiy saytda talab, muddat va hujjatlar roʻyxatini tekshirish`) });
    out.push({ id: `u-${u.id}-why`, area: "unis", minutes: 30, href, title: T(`${s}: найти 3 вещи, которых нет в других вузах (курс, лаборатория, профессор)${first ? ` по «${first.ru}»` : ""}`, `${s}: find 3 things other universities don't have (a course, lab, professor)${first ? ` in ${first.en}` : ""}`, `${s}: boshqa universitetlarda yoʻq 3 ta narsani topish (kurs, laboratoriya, professor)${first ? `, «${first.uz}» boʻyicha` : ""}`), goal: T("факты для эссе «Почему этот вуз»", "facts for the “Why this university” essay", "«Nega aynan shu universitet» essesi uchun faktlar") });
  }
  out.push(...rows("unis", [
    ["u-student", 30, "Написать студенту или выпускнику вуза из списка и задать 3 вопроса об учёбе", "Write to a student or graduate of a university on your list and ask 3 questions", "Roʻyxatdagi universitet talabasi yoki bitiruvchisiga yozib, 3 ta savol berish"],
    ["u-cost", 30, "Посчитать полную стоимость года в каждом вузе: учёба, жильё, перелёт", "Work out the full yearly cost at each university: tuition, housing, flights", "Har bir universitetda yillik toʻliq xarajatni hisoblash: oʻqish, turar joy, yoʻl"],
    ["u-list", 25, "Собрать финальный список: 2–3 мечты, 3–4 реальных, 2 надёжных", "Settle the final list: 2–3 dream, 3–4 realistic, 2 safe", "Yakuniy roʻyxat: 2–3 orzu, 3–4 real, 2 ishonchli", { href: "/universities", key: T("Финальный список вузов", "Final university list", "Universitetlarning yakuniy roʻyxati") }],
  ]));
  return out;
}

// ---------- essays ----------

export const ESSAY_DIARY = rows("essays", [
  ["d1", 15, "Дневник для эссе: записать сцену недели, где ты что-то решил или понял", "Essay diary: write down a scene from this week where you decided or realised something", "Esse kundaligi: shu haftada nimadir hal qilgan yoki anglagan lahzangni yozish"],
  ["d2", 15, "Дневник для эссе: о чём ты можешь говорить час без подготовки и почему", "Essay diary: what you could talk about for an hour unprepared, and why", "Esse kundaligi: tayyorgarliksiz bir soat nima haqda gapira olasan va nega"],
  ["d3", 25, "Прочитать одно сильное эссе и отметить, где в нём виден характер", "Read one strong essay and mark where the character shows", "Bitta kuchli esseni oʻqib, xarakter koʻringan joylarni belgilash"],
  ["d4", 15, "Дневник для эссе: ошибка, которая изменила то, как ты действуешь", "Essay diary: a mistake that changed how you act", "Esse kundaligi: harakatlaringni oʻzgartirgan xato"],
]);

export function essayUnits(unis: University[]): Unit[] {
  const need = unis.filter((u) => u.requirements.some((r) => r.kind === "essays" && r.importance !== "not_used"));
  if (!need.length) return [];
  const uk = need.some((u) => u.system === "ucas");
  const other = need.filter((u) => u.system !== "ucas");
  const start: Partial<Unit> = { step: "essays-start", href: "/essay" };
  const fin: Partial<Unit> = { step: "essays-final", href: "/essay" };
  const out: Unit[] = [];
  if (other.length)
    out.push(...rows("essays", [
      ["m-20", 30, "Главное эссе: выписать 20 моментов из жизни, без отбора", "Main essay: list 20 moments from your life, no filtering", "Asosiy esse: hayotingdan 20 ta lahzani saralamay yozish"],
      ["m-pick", 25, "Главное эссе: выбрать 3 момента и проверить, какой мог написать только ты", "Main essay: pick 3 moments and see which one only you could write", "Asosiy esse: 3 ta lahzani tanlab, qaysi birini faqat sen yoza olishingni tekshirish"],
      ["m-plan", 30, "Главное эссе: план из одной сцены, поворота и вывода", "Main essay: outline one scene, a turn and what it means", "Asosiy esse: bitta sahna, burilish va xulosadan iborat reja", { key: T("Тема главного эссе выбрана", "Main essay topic chosen", "Asosiy esse mavzusi tanlandi") }],
      ["m-d1a", 45, "Главное эссе, черновик 1: первая половина, не исправляя", "Main essay, draft 1: first half, no editing", "Asosiy esse, 1-qoralama: birinchi yarmi, tuzatmasdan"],
      ["m-d1b", 45, "Главное эссе, черновик 1: дописать до конца", "Main essay, draft 1: finish it", "Asosiy esse, 1-qoralama: oxirigacha yozish", { key: T("Первый черновик эссе", "First essay draft", "Essening birinchi qoralamasi") }],
    ], start));
  if (uk)
    out.push(...rows("essays", [
      ["ps-1", 40, "Personal statement (UCAS), вопрос 1: почему это направление, с примерами", "Personal statement (UCAS), question 1: why this course, with examples", "Personal statement (UCAS), 1-savol: nega shu yoʻnalish, misollar bilan"],
      ["ps-2", 40, "Personal statement (UCAS), вопрос 2: как учёба подготовила тебя", "Personal statement (UCAS), question 2: how your studies prepared you", "Personal statement (UCAS), 2-savol: oʻqish seni qanday tayyorladi"],
      ["ps-3", 35, "Personal statement (UCAS), вопрос 3: что сделано вне школы и чем это полезно", "Personal statement (UCAS), question 3: what you did outside school and why it helps", "Personal statement (UCAS), 3-savol: maktabdan tashqari ishlar va ularning foydasi", { key: T("Черновик personal statement", "Personal statement draft", "Personal statement qoralamasi") }],
    ], start));
  if (other.length)
    out.push(...rows("essays", [
      ["m-rev", 20, "Главное эссе: проверить черновик в разделе «Эссе» и выписать 3 правки", "Main essay: run the draft through Essays and note 3 fixes", "Asosiy esse: qoralamani «Esse» boʻlimida tekshirib, 3 ta tuzatishni yozish"],
      ["m-d2", 50, "Главное эссе, черновик 2: заменить общие слова сценами и деталями", "Main essay, draft 2: replace general words with scenes and details", "Asosiy esse, 2-qoralama: umumiy soʻzlarni sahna va tafsilotlar bilan almashtirish"],
      ["m-read", 20, "Главное эссе: дать прочитать двум людям и спросить, каким человеком ты им кажешься", "Main essay: give it to two people and ask what kind of person they see", "Asosiy esse: ikki kishiga oʻqitib, seni qanday odam deb koʻrishini soʻrash"],
      ["m-d3", 45, "Главное эссе, черновик 3: убрать всё, что мог бы сказать кто угодно", "Main essay, draft 3: cut everything anyone could have said", "Asosiy esse, 3-qoralama: istalgan odam ayta oladigan gaplarni olib tashlash"],
      ["m-act", 45, "Список активностей для заявки: роль, действие, результат в цифрах", "Activities list for the application: role, action, result in numbers", "Ariza uchun faoliyatlar roʻyxati: rol, ish, raqamli natija"],
      ...other.slice(0, 8).flatMap((u): Row[] => [
        [`s-${u.id}-1`, 45, `${shortUni(u)}: черновик дополнительных эссе, начиная с «Почему этот вуз»`, `${shortUni(u)}: draft the extra essays, starting with “Why this university”`, `${shortUni(u)}: qoʻshimcha esselar qoralamasi, «Nega aynan shu universitet»dan boshlab`],
        [`s-${u.id}-2`, 35, `${shortUni(u)}: переписать дополнительные эссе после проверки`, `${shortUni(u)}: rewrite the extra essays after the check`, `${shortUni(u)}: qoʻshimcha esselarni tekshiruvdan keyin qayta yozish`],
      ]),
    ], fin));
  if (uk) out.push(...rows("essays", [
    ["ps-rev", 30, "Personal statement: сократить до лимита и убрать повторы между ответами", "Personal statement: cut to the limit and remove repeats between answers", "Personal statement: limitgacha qisqartirib, takrorlarni olib tashlash"],
  ], fin));
  out.push(...rows("essays", [
    ["fin", 30, "Все эссе: вычитать вслух, проверить названия вузов и лимиты слов", "All essays: read aloud, check university names and word limits", "Barcha esselar: ovoz chiqarib oʻqish, universitet nomlari va soʻz limitini tekshirish", { key: T("Все эссе готовы", "All essays finished", "Barcha esselar tayyor") }],
  ], fin));
  return out;
}

export const recUnits = () => rows("recs", [
  ["r-list", 15, "Рекомендации: выбрать 2 учителей, которые видели, как ты работаешь", "Recommendations: choose 2 teachers who have seen how you work", "Tavsiyanoma: qanday ishlashingni koʻrgan 2 ta oʻqituvchini tanlash"],
  ["r-sheet", 35, "Рекомендации: написать для учителей страницу о себе с 3 примерами с их уроков", "Recommendations: write a one-pager for your teachers with 3 examples from their classes", "Tavsiyanoma: oʻqituvchilar uchun ularning darslaridan 3 ta misolli bir sahifa yozish"],
  ["r-ask", 20, "Рекомендации: попросить лично и назвать срок", "Recommendations: ask in person and give the deadline", "Tavsiyanoma: shaxsan soʻrab, muddatni aytish", { key: T("Учителя согласились писать", "Teachers agreed to write", "Oʻqituvchilar rozi boʻldi") }],
  ["r-remind", 10, "Рекомендации: напомнить учителям и проверить, что письма отправлены", "Recommendations: remind your teachers and check the letters are in", "Tavsiyanoma: oʻqituvchilarga eslatib, xatlar yuborilganini tekshirish"],
  ["r-thanks", 10, "Поблагодарить учителей, которые писали рекомендации", "Thank the teachers who wrote for you", "Tavsiyanoma yozgan oʻqituvchilarga rahmat aytish"],
], { step: "recs" });

export function docUnits(profile: StudentProfile, unis: University[]): Unit[] {
  const home = profile.country;
  const abroad = isHomeCode(home) ? unis.filter((u) => !sameCountry(home, u.country)) : [];
  const c: Partial<Unit> = { step: "country-docs" };
  const out: Unit[] = [];
  if (abroad.length) out.push(...rows("docs", [
    ["pass", 15, "Загранпаспорт: проверить срок действия, при необходимости подать на новый", "Passport: check the expiry date and apply for a new one if needed", "Xorijga chiqish pasporti: muddatini tekshirish, kerak boʻlsa yangisiga topshirish"],
  ], c));
  out.push(...rows("docs", [
    ["trans", 25, "Взять в школе табели за последние годы с печатью", "Get stamped transcripts for the last years from your school", "Maktabdan soʻnggi yillar tabelini muhr bilan olish"],
    ...(abroad.length ? [["transl", 25, "Отдать табели на заверенный перевод, если они не на английском", "Get a certified translation of your transcripts if they aren't in English", "Tabellar ingliz tilida boʻlmasa, tasdiqlangan tarjimaga berish", { key: T("Документы переведены", "Documents translated", "Hujjatlar tarjima qilindi") }] as Row] : []),
  ], c));
  if (abroad.some((u) => u.country !== "US") && profile.curriculum === "national") out.unshift(...rows("docs", [
    ["recog", 30, "Проверить, где принимают твой аттестат, а где нужен A-level, AP или подготовительный год", "Check where your school certificate is accepted and where you need A-levels, APs or a foundation year", "Attestating qayerda qabul qilinishini, qayerda A-level, AP yoki tayyorlov yili kerakligini tekshirish"],
  ], { step: "country-recognition" }));
  if (profile.needsFinancialAid) out.push(...rows("docs", [
    ["aid-find", 35, "Стипендии: составить таблицу из 5 программ с условиями и сроками", "Scholarships: make a table of 5 programmes with terms and dates", "Stipendiyalar: 5 ta dastur, shart va muddatlar jadvalini tuzish", { step: "country-aid", key: T("Таблица стипендий", "Scholarship table", "Stipendiyalar jadvali") }],
    ["aid-docs", 40, "Финансовая помощь: собрать справки о доходах семьи и проверить, какие формы просит каждый вуз", "Financial aid: collect family income documents and check which forms each university wants", "Moliyaviy yordam: oila daromadi maʼlumotnomalarini yigʻib, har bir universitet qaysi shaklni soʻrashini tekshirish"],
    ["aid-send", 45, "Финансовая помощь: заполнить и отправить формы", "Financial aid: fill in and send the forms", "Moliyaviy yordam: shakllarni toʻldirib yuborish", { key: T("Заявки на финансовую помощь", "Financial aid applications", "Moliyaviy yordam arizalari") }],
  ]));
  return out;
}

export function admissionUnits(profile: StudentProfile, unis: University[]): { uk: Unit[]; other: { uni: University; units: Unit[] }[] } {
  const names = [...new Set(ukTests(profile, unis).map((x) => x.test))];
  const make = (id: string, name: Text, step: string): Unit[] => {
    const n = (l: Locale) => name[l];
    return rows("admission", [
      [`${id}-info`, 20, `${n("ru")}: проверить формат, дату и как записаться`, `${n("en")}: check the format, date and how to register`, `${n("uz")}: format, sana va yozilish tartibini tekshirish`],
      [`${id}-diag`, 60, `${n("ru")}: официальный пример целиком, без подготовки`, `${n("en")}: a full official sample, cold`, `${n("uz")}: rasmiy namunani tayyorgarliksiz toʻliq ishlash`],
      ...[1, 2, 3, 4, 5, 6].map((k): Row => [`${id}-t${k}`, 45, `${n("ru")}: тренировка ${k} из 6, слабая тема и разбор`, `${n("en")}: practice ${k} of 6, a weak topic and review`, `${n("uz")}: 6 dan ${k}-mashq, zaif mavzu va tahlil`]),
      [`${id}-reg`, 20, `${n("ru")}: записаться на тест`, `${n("en")}: register for the test`, `${n("uz")}: testga yozilish`, { key: T(`Запись на ${n("ru")}`, `${n("en")} registration`, `${n("uz")}ga yozilish`) }],
      ...[1, 2, 3].map((k): Row => [`${id}-m${k}`, 60, `${n("ru")}: полный вариант на время, ${k} из 3`, `${n("en")}: full timed paper ${k} of 3`, `${n("uz")}: vaqtga toʻliq variant, 3 dan ${k}`]),
    ], { step });
  };
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    uk: names.flatMap((x) => { const isTest = x === x.toUpperCase(); const label = isTest ? T(x, x, x) : T("Вступительный тест (UK)", "UK admissions test", "Kirish testi (UK)"); return make(slug(x), label, "admtest-ucas"); }),
    other: unis.filter((u) => u.system !== "ucas" && u.requirements.some((r) => r.kind === "admission_test" && r.importance === "required"))
      .map((uni) => ({ uni, units: make(`x-${uni.id}`, T(`Экзамен ${shortUni(uni)}`, `${shortUni(uni)} exam`, `${shortUni(uni)} imtihoni`), `admtest-${uni.system}`) })),
  };
}

export const languageUnits = (u: University): Unit[] => rows("language", [
  [`lg-${u.id}`, 25, `Язык для ${shortUni(u)}: узнать нужный сертификат, уровень и ближайшую дату экзамена`, `Language for ${shortUni(u)}: find the certificate, level and next exam date you need`, `${shortUni(u)} uchun til: kerakli sertifikat, daraja va yaqin imtihon sanasini bilish`],
], { step: `lang-${u.id}` });
export const LANGUAGE_LOOP = rows("language", [
  ["lg1", 30, "Второй язык: новая тема грамматики и 10 предложений с ней", "Second language: a new grammar topic and 10 sentences with it", "Ikkinchi til: yangi grammatika mavzusi va u bilan 10 ta gap"],
  ["lg2", 25, "Второй язык: 20 слов по теме и короткий текст с ними", "Second language: 20 words on a topic and a short text using them", "Ikkinchi til: mavzu boʻyicha 20 ta soʻz va ular bilan qisqa matn"],
  ["lg3", 25, "Второй язык: послушать диалог и пересказать вслух", "Second language: listen to a dialogue and retell it aloud", "Ikkinchi til: dialogni tinglab, ovoz chiqarib aytib berish"],
]);

export const interviewUnits = () => rows("interview", [
  ["i-story", 30, "Собеседование: 5 историй о себе, каждая на минуту", "Interview: 5 stories about yourself, one minute each", "Suhbat: oʻzing haqingda har biri bir daqiqalik 5 ta hikoya"],
  ["i-why", 20, "Собеседование: ответить вслух «Почему это направление и этот вуз» на запись", "Interview: answer “Why this course and this university” aloud, recorded", "Suhbat: «Nega shu yoʻnalish va shu universitet»ga ovoz yozib javob berish"],
  ["i-mock1", 30, "Собеседование: пробное с ментором, 6 вопросов", "Interview: a mock one with the mentor, 6 questions", "Suhbat: mentor bilan sinov, 6 ta savol", { href: "/mentor" }],
  ["i-ask", 15, "Собеседование: придумать 3 вопроса, которые задашь сам", "Interview: prepare 3 questions of your own", "Suhbat: oʻzing beradigan 3 ta savolni tayyorlash"],
  ["i-mock2", 30, "Собеседование: пробное с учителем или другом на английском", "Interview: a mock one in English with a teacher or friend", "Suhbat: oʻqituvchi yoki doʻst bilan ingliz tilida sinov", { key: T("Готовность к собеседованию", "Ready for interviews", "Suhbatga tayyor") }],
], { step: "interview" });

// ---------- applications ----------

export function applyUnits(u: University, type: string, date: string): Unit[] {
  const s = shortUni(u);
  const id = `a-${u.id}-${type}`;
  const label = type === "early" ? " (Early)" : "";
  const step = `apply-${u.id}-${type}`;
  const href = `/universities/${u.id}`;
  return [
    { id: `${id}-form`, area: "apply", minutes: 40, from: shift(date, -60), due: shift(date, -28), step, href, title: T(`${s}${label}: открыть заявку на портале и заполнить анкетную часть`, `${s}${label}: open the application and fill in the personal details`, `${s}${label}: portalda arizani ochib, anketa qismini toʻldirish`) },
    { id: `${id}-check`, area: "apply", minutes: 30, from: shift(date, -21), due: shift(date, -8), step, href, title: T(`${s}${label}: сверить всё по списку: баллы, эссе, рекомендации, документы`, `${s}${label}: check everything off: scores, essays, recommendations, documents`, `${s}${label}: hammasini roʻyxat boʻyicha tekshirish: ballar, esselar, tavsiyanomalar, hujjatlar`) },
    { id: `${id}-send`, area: "apply", minutes: 30, from: shift(date, -4), due: date, hard: true, step, href, title: T(`${s}${label}: отправить заявку и сохранить подтверждение`, `${s}${label}: submit the application and save the confirmation`, `${s}${label}: arizani yuborib, tasdiqni saqlab qoʻyish`) },
  ];
}

/** From the last submission to the first day at university. `g` is the graduation year. */
export function afterUnits(profile: StudentProfile, unis: University[], g: number, sent: string): Unit[] {
  const home = profile.country;
  const visa = [...new Set(unis.filter((u) => isHomeCode(home) && !sameCountry(home, u.country) && !freeToStudy(home, u.country)).map((u) => u.country))];
  const c = (l: Locale) => visa.map((x) => countryName(x, l)).join(", ");
  return rows("apply", [
    ["p-portal", 15, "Зайти на порталы всех вузов: всё ли получено, нет ли запросов", "Check every university portal: is everything received, any requests?", "Barcha universitet portallarini tekshirish: hammasi yetib borganmi, soʻrov bormi", { from: shift(sent, 7), due: shift(sent, 21) }],
    ["p-mid", 25, "Отправить вузам свежие оценки и новости проекта, если они это принимают", "Send universities your latest grades and project news if they accept updates", "Universitetlar qabul qilsa, yangi baholar va loyiha yangiliklarini yuborish", { from: shift(sent, 20) }],
    ["p-more", 40, "Найти 3 стипендии или вуза, где приём ещё открыт", "Find 3 scholarships or universities that are still open", "Qabuli hali ochiq 3 ta stipendiya yoki universitet topish", { from: shift(sent, 25) }],
    ["p-compare", 40, "Сравнить предложения вузов: программа, деньги, город, жильё", "Compare your offers: course, money, city, housing", "Universitet takliflarini solishtirish: dastur, pul, shahar, turar joy", { from: `${g}-03-25`, due: `${g}-04-20` }],
    ["p-accept", 25, "Подтвердить выбранный вуз и внести депозит до срока из письма", "Accept your chosen university and pay the deposit by the date in the letter", "Tanlangan universitetni tasdiqlab, xatdagi muddatgacha depozit toʻlash", { from: `${g}-04-10`, due: `${g}-04-28`, key: T("Вуз выбран", "University chosen", "Universitet tanlandi") }],
    ["p-home", 40, "Подать заявку на общежитие", "Apply for student housing", "Yotoqxonaga ariza topshirish", { from: `${g}-05-01`, due: `${g}-05-31` }],
    ...(visa.length ? [
      ["p-visa1", 40, `Виза: собрать документы по списку посольства (${c("ru")}, смотря какой вуз выбран)`, `Visa: collect the documents on the embassy's list (${c("en")}, depending on your choice)`, `Viza: elchixona roʻyxati boʻyicha hujjatlar (${c("uz")}, tanlangan universitetga qarab)`, { from: `${g}-05-05`, due: `${g}-06-10` }],
      ["p-visa2", 30, "Виза: записаться и подать документы", "Visa: book the appointment and apply", "Viza: yozilish va hujjat topshirish", { from: `${g}-06-01`, due: `${g}-06-30`, key: T("Документы на визу поданы", "Visa application sent", "Viza hujjatlari topshirildi") }],
    ] as Row[] : []),
    ["p-final", 20, "Отправить в вуз итоговый аттестат", "Send your final school certificate to the university", "Universitetga yakuniy attestatni yuborish", { from: `${g}-06-15`, due: `${g}-07-15` }],
    ["p-fly", 30, "Билеты, страховка и первые деньги: составить план переезда", "Tickets, insurance and first money: make a moving plan", "Chipta, sugʻurta va dastlabki pul: koʻchish rejasini tuzish", { from: `${g}-07-01`, due: `${g}-08-05` }],
    ["p-meet", 20, "Найти чат первокурсников и познакомиться с тремя людьми", "Find the freshers' chat and meet three people", "Birinchi kurs chatini topib, uch kishi bilan tanishish", { from: `${g}-07-05` }],
    ["p-prep", 45, "Посмотреть программу первого курса и освежить самую важную тему", "Look at the first-year syllabus and refresh the key topic", "Birinchi kurs dasturini koʻrib, eng muhim mavzuni takrorlash", { from: `${g}-07-10`, key: T("Всё готово к отъезду", "Ready to go", "Joʻnashga hammasi tayyor") }],
  ]);
}
