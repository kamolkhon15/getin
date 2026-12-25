/**
 * Niche engine: a consultation that follows the student's own answers -> 3 project ideas -> a week-by-week plan.
 * This file is the light part every page needs; the consultation, the idea bank and the prompts are in nicheIdeas.ts.
 * Signed-in students get ideas from /api/niche (src/server/niche.ts): the AI builds them from their words, and ideas already
 * given to others are left out. Without AI the ideas come from niche-bank: 99 questions, one per field and thing close by.
 */
import { majorNames, trackOf, tracksOf } from "./fields";
import type { Locale, Milestone, NicheIdea, NicheState, ProjectType, StudentProfile } from "./types";

type T2 = [string, string, string?]; // [ru, en, uz]
const tx = (t: T2, l: Locale) => (l === "ru" ? t[0] : l === "uz" ? t[2] ?? t[1] : t[1]);
/** Pick the UI language from a [ru, en, uz] tuple (Uzbek falls back to English). */
export const nt = tx;


export const FIELDS: { id: string; label: T2; majors: RegExp }[] = [
  { id: "cs", label: ["IT и искусственный интеллект", "Computer science & AI", "IT va sunʼiy intellekt"], majors: /comput|cs|software|data|ai|информ|программ|it\b/i },
  { id: "eng", label: ["Инженерия и робототехника", "Engineering & robotics", "Muhandislik va robototexnika"], majors: /engin|robot|mechan|electr|инженер|робот/i },
  { id: "bio", label: ["Медицина и биология", "Medicine & biology", "Tibbiyot va biologiya"], majors: /med|bio|health|neuro|chem|медиц|биол|хим/i },
  { id: "econ", label: ["Экономика и бизнес", "Economics & business", "Iqtisodiyot va biznes"], majors: /econ|business|financ|manag|эконом|бизнес|финанс/i },
  { id: "eco", label: ["Экология и климат", "Environment & climate", "Ekologiya va iqlim"], majors: /environ|climate|sustain|geo|эколог|климат/i },
  { id: "law", label: ["Право, политика, международка", "Law, policy & IR", "Huquq, siyosat, xalqaro munosabatlar"], majors: /law|polit|international|relations|право|полит|междунар/i },
  { id: "psy", label: ["Психология и образование", "Psychology & education", "Psixologiya va taʼlim"], majors: /psych|educat|cogn|психол|педаг|образов/i },
  { id: "art", label: ["Дизайн, медиа, искусство", "Design, media & arts", "Dizayn, media, sanʼat"], majors: /art|design|film|media|architect|music|дизайн|искусств|архит|медиа/i },
  { id: "math", label: ["Математика и физика", "Math & physics", "Matematika va fizika"], majors: /math|physic|statist|матем|физик/i },
];
export const SKILLS: { id: string; label: T2 }[] = [
  { id: "code", label: ["Программирую", "I code", "Kod yozaman"] },
  { id: "data", label: ["Считаю, анализирую данные", "Data & numbers", "Maʼlumotlar va raqamlar"] },
  { id: "write", label: ["Пишу тексты", "Writing", "Yozish"] },
  { id: "speak", label: ["Выступаю, организую людей", "Speaking & organising", "Nutq va tashkilotchilik"] },
  { id: "design", label: ["Рисую, дизайн, видео", "Design & video", "Dizayn va video"] },
  { id: "build", label: ["Собираю руками, паяю", "Building hardware", "Qurilma yasash"] },
  { id: "research", label: ["Читаю научные статьи", "Reading research", "Ilmiy maqolalar oʻqish"] },
  { id: "langs", label: ["Знаю несколько языков", "Several languages", "Bir nechta til"] },
];

export const TYPES: { id: ProjectType; label: T2; desc: T2 }[] = [
  { id: "research", label: ["Исследование", "Research", "Tadqiqot"], desc: ["Вопрос, данные, статья", "Question, data, paper", "Savol, maʼlumotlar, maqola"] },
  { id: "product", label: ["Свой продукт", "Build a product", "Mahsulot yaratish"], desc: ["Приложение, бот, устройство", "App, bot, device", "Ilova, bot, qurilma"] },
  { id: "social", label: ["Социальный проект", "Social initiative", "Ijtimoiy tashabbus"], desc: ["Помогаю людям вокруг", "Helping people around you", "Atrofdagilarga yordam"] },
  { id: "creative", label: ["Креатив", "Creative", "Ijod"], desc: ["Медиа, подкаст, искусство", "Media, podcast, art", "Media, podkast, sanʼat"] },
  { id: "startup", label: ["Стартап", "Startup", "Startap"], desc: ["Клиенты и выручка", "Customers and revenue", "Mijozlar va daromad"] },
];

const asArr = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

export function guessField(profile: StudentProfile | null) {
  const track = trackOf(profile);
  if (track) return track.niche;
  const m = profile?.major ?? "";
  return FIELDS.find((f) => f.majors.test(m))?.id;
}

/** Every field that interests the student: chosen in the consultation plus the intended major. */
export function studentFields(profile: StudentProfile | null, niche: NicheState | null | undefined) {
  const f = asArr(niche?.answers.field);
  const own = tracksOf(profile).map((x) => x.track.niche);
  const g = guessField(profile);
  return [...new Set([...f, ...own, ...(g ? [g] : [])])];
}

// ---------- plan ----------

const PLAN: Record<ProjectType, [T2, [T2, number][]][]> = {
  research: [
    [["Вопрос и обзор литературы", "Question & literature review", "Savol va adabiyotlar sharhi"], [[["Прочитать 3 статьи и выписать, чего в них не хватает", "Read 3 papers and note what's missing", "3 ta maqola oʻqib, nima yetishmasligini yozib qoʻyish"], 60], [["Сформулировать вопрос в одном предложении", "Write the question in one sentence", "Savolni bitta gapda yozish"], 20]]],
    [["Гипотеза и метод", "Hypothesis & method", "Gipoteza va usul"], [[["Записать гипотезу и как её проверить", "Write the hypothesis and how to test it", "Gipotezani va uni qanday tekshirishni yozish"], 30], [["Найти наставника: написать 5 преподавателям", "Find a mentor: email 5 lecturers", "Mentor topish: 5 ta oʻqituvchiga xat yozish"], 40]]],
    [["Сбор данных, часть 1", "Data collection, part 1", "Maʼlumot yigʻish, 1-qism"], [[["Собрать первую половину данных", "Collect the first half of the data", "Maʼlumotlarning birinchi yarmini yigʻish"], 60], [["Проверить данные на ошибки и пропуски", "Check the data for errors and gaps", "Maʼlumotlarni xato va boʻshliqlarga tekshirish"], 30]]],
    [["Сбор данных, часть 2", "Data collection, part 2", "Maʼlumot yigʻish, 2-qism"], [[["Добрать данные до нужного объёма", "Finish data collection", "Maʼlumot yigʻishni tugatish"], 60], [["Сделать первые 3 графика", "Make the first 3 charts", "Birinchi 3 ta grafikni chizish"], 40]]],
    [["Анализ", "Analysis", "Tahlil"], [[["Посчитать основную метрику и сравнить с базой", "Compute the main metric vs a baseline", "Asosiy koʻrsatkichni bazaviy model bilan solishtirib hisoblash"], 60], [["Записать 3 вывода и 3 ограничения", "Write 3 findings and 3 limitations", "3 ta xulosa va 3 ta cheklovni yozish"], 30]]],
    [["Черновик статьи", "Paper draft", "Maqola qoralamasi"], [[["Написать введение и метод", "Write intro and method", "Kirish va usulni yozish"], 60], [["Написать результаты и обсуждение", "Write results and discussion", "Natijalar va muhokamani yozish"], 60]]],
    [["Обратная связь", "Feedback", "Fikr-mulohaza"], [[["Отправить черновик наставнику и учителю", "Send the draft to your mentor and teacher", "Qoralamani mentor va oʻqituvchiga yuborish"], 15], [["Внести правки", "Apply the edits", "Tuzatishlarni kiritish"], 60]]],
    [["Публикация и доклад", "Publish & present", "Chop etish va taqdimot"], [[["Подать в журнал школьных исследований или на конкурс", "Submit to a student journal or contest", "Talabalar jurnali yoki tanlovga yuborish"], 45], [["Сделать постер и 5-минутный доклад", "Make a poster and a 5-minute talk", "Poster va 5 daqiqalik chiqish tayyorlash"], 60]]],
  ],
  product: [
    [["Проблема в цифрах", "The problem in numbers", "Muammo raqamlarda"], [[["Интервью с 5 будущими пользователями", "Interview 5 future users", "5 ta boʻlajak foydalanuvchi bilan suhbat"], 60], [["Записать 3 главные боли дословно", "Write down the top 3 pains verbatim", "Eng katta 3 ta muammoni foydalanuvchining oʻz soʻzlari bilan yozib olish"], 20]]],
    [["Решение на бумаге", "Solution on paper", "Qogʻozdagi yechim"], [[["Нарисовать 3 экрана или схему устройства", "Sketch 3 screens or the device", "3 ta ekran yoki qurilma eskizini chizish"], 40], [["Показать 3 людям и собрать реакцию", "Show 3 people and collect reactions", "3 kishiga koʻrsatib, munosabatini yigʻish"], 30]]],
    [["MVP, часть 1", "MVP, part 1", "MVP, 1-qism"], [[["Собрать главную функцию, без красоты", "Build the core feature, ugly is fine", "Asosiy funksiyani yasash, xunuk boʻlsa ham mayli"], 90]]],
    [["MVP, часть 2", "MVP, part 2", "MVP, 2-qism"], [[["Довести до состояния «можно дать другу»", "Get it to 'can hand to a friend'", "«Doʻstga bersa boʻladigan» holatga keltirish"], 90], [["Подключить простую аналитику", "Add simple analytics", "Oddiy analitika qoʻshish"], 20]]],
    [["Первые 10 пользователей", "First 10 users", "Birinchi 10 ta foydalanuvchi"], [[["Лично дать продукт 10 людям", "Personally give it to 10 people", "Shaxsan 10 kishiga berish"], 45], [["Собрать отзывы и баги", "Collect feedback and bugs", "Fikr-mulohaza va xatolarni yigʻish"], 30]]],
    [["Итерация", "Iterate", "Takomillashtirish"], [[["Исправить 3 главные проблемы", "Fix the top 3 issues", "Eng muhim 3 ta muammoni tuzatish"], 90]]],
    [["Рост до 50+", "Grow to 50+", "50+ gacha oʻsish"], [[["Договориться с 2 школами/сообществами", "Partner with 2 schools/communities", "2 ta maktab/jamoa bilan hamkorlik"], 40], [["Пост в Telegram-каналах", "Post in Telegram channels", "Telegram kanallarda post"], 20]]],
    [["Итог в цифрах", "Results in numbers", "Natijalar raqamlarda"], [[["Посчитать пользователей и эффект", "Count users and impact", "Foydalanuvchilar va taʼsirni hisoblash"], 30], [["Подать на хакатон или конкурс", "Enter a hackathon or contest", "Xakaton yoki tanlovda qatnashish"], 45]]],
  ],
  social: [
    [["Понять людей", "Understand people", "Odamlarni tushunish"], [[["Опрос или 5 интервью с теми, кому помогаешь", "A survey or 5 interviews with the people you help", "Yordam beradigan odamlaring orasida soʻrovnoma yoki 5 ta suhbat"], 60]]],
    [["Команда и партнёр", "Team & partner", "Jamoa va hamkor"], [[["Позвать 3–5 человек в команду", "Recruit 3–5 teammates", "3–5 ta jamoadosh yigʻish"], 30], [["Договориться с партнёром (школа, махалля, НКО)", "Agree with a partner (school, mahalla, NGO)", "Hamkor bilan kelishish (maktab, mahalla, NNT)"], 45]]],
    [["Программа", "Program", "Dastur"], [[["Расписать программу и роли", "Write the program and roles", "Dastur va rollarni yozish"], 45], [["Сделать входной тест/опрос", "Make an entry test/survey", "Kirish testi/soʻrovnomasini tayyorlash"], 30]]],
    [["Пилот", "Pilot", "Sinov"], [[["Провести первую встречу", "Run the first session", "Birinchi mashgʻulotni oʻtkazish"], 90], [["Собрать отзывы", "Collect feedback", "Fikr-mulohaza yigʻish"], 20]]],
    [["Регулярность", "Routine", "Muntazamlik"], [[["Провести встречи 2–4", "Run sessions 2–4", "2–4-mashgʻulotlarni oʻtkazish"], 90]]],
    [["Медиа", "Media", "Media"], [[["Пост с фото и цифрами", "A post with photos and numbers", "Suratlar va raqamlar bilan post"], 30], [["Видео-история одного участника", "A video story of one participant", "Bitta ishtirokchining video hikoyasi"], 45]]],
    [["Измерить эффект", "Measure impact", "Taʼsirni oʻlchash"], [[["Выходной тест/опрос и сравнение", "Exit test/survey and comparison", "Chiqish testi/soʻrovnomasi va solishtirish"], 45]]],
    [["Передать и масштабировать", "Hand over & scale", "Topshirish va kengaytirish"], [[["Инструкция, чтобы другие школы могли повторить", "A guide so other schools can copy it", "Boshqa maktablar takrorlay olishi uchun qoʻllanma"], 60]]],
  ],
  creative: [
    [["Концепция", "Concept", "Konsepsiya"], [[["Описать идею, аудиторию и формат", "Define idea, audience and format", "Gʻoya, auditoriya va formatni aniqlash"], 40], [["Собрать 10 референсов", "Collect 10 references", "10 ta namuna yigʻish"], 30]]],
    [["Пилот", "Pilot", "Sinov"], [[["Сделать первую работу/выпуск", "Make the first piece/episode", "Birinchi ish/epizodni tayyorlash"], 90]]],
    [["Канал", "Channel", "Kanal"], [[["Завести страницу и опубликовать пилот", "Set up a page and publish the pilot", "Sahifa ochib, sinov ishini chop etish"], 30]]],
    [["Ритм", "Rhythm", "Ritm"], [[["Вторая и третья работа", "Pieces 2 and 3", "2 va 3-ishlar"], 120]]],
    [["Обратная связь", "Feedback", "Fikr-mulohaza"], [[["Показать 5 людям из сферы", "Show 5 people in the field", "Sohadagi 5 kishiga koʻrsatish"], 30]]],
    [["Коллаборация", "Collaboration", "Hamkorlik"], [[["Сделать работу вместе с кем-то известным в городе", "Make a piece with someone known locally", "Mahalliy taniqli inson bilan birga ish qilish"], 90]]],
    [["Аудитория", "Audience", "Auditoriya"], [[["Посчитать охваты и сохранить лучшие отзывы", "Count reach and save the best feedback", "Qamrovni hisoblash va eng yaxshi fikrlarni saqlash"], 20]]],
    [["Выставка/релиз", "Show / release", "Namoyish / chiqarish"], [[["Публичный показ или релиз", "Public show or release", "Ochiq namoyish yoki chiqarish"], 90]]],
  ],
  startup: [
    [["Клиенты", "Customers", "Mijozlar"], [[["10 интервью с потенциальными клиентами", "10 customer interviews", "10 ta mijoz bilan suhbat"], 90]]],
    [["Предложение", "Offer", "Taklif"], [[["Одна страница: что продаём, кому, за сколько", "One page: what, for whom, what price", "Bir sahifa: nima, kim uchun, qancha turadi"], 40]]],
    [["Предпродажа", "Pre-sale", "Oldindan sotuv"], [[["Получить 3 предоплаты или заявки", "Get 3 pre-payments or sign-ups", "3 ta oldindan toʻlov yoki roʻyxatdan oʻtish olish"], 60]]],
    [["MVP", "MVP", "MVP"], [[["Минимальная версия, которую можно продать", "A minimal version you can sell", "Sotsa boʻladigan minimal versiya"], 120]]],
    [["Первые продажи", "First sales", "Birinchi sotuvlar"], [[["10 продаж, учёт в таблице", "10 sales, tracked in a sheet", "10 ta sotuv, jadvalda hisob"], 60]]],
    [["Экономика", "Unit economics", "Unit-iqtisodiyot"], [[["Посчитать себестоимость и маржу", "Compute cost and margin", "Tannarx va marjani hisoblash"], 40]]],
    [["Рост", "Growth", "Oʻsish"], [[["Один канал привлечения довести до системы", "Make one acquisition channel repeatable", "Bitta mijoz jalb qilish kanalini takrorlanadigan qilish"], 60]]],
    [["Питч", "Pitch", "Pitch"], [[["Питч-дек на 8 слайдов, подать на Startup Weekend/акселератор", "8-slide deck, apply to Startup Weekend/an accelerator", "8 slaydli taqdimot, Startup Weekend yoki akseleratorga ariza"], 90]]],
  ],
};

export function buildMilestones(idea: NicheIdea, l: Locale): Milestone[] {
  const plan = PLAN[idea.type] ?? PLAN.product;
  const step = Math.max(1, Math.round(idea.weeks / plan.length));
  const ms = plan.map(([title, tasks], i) => ({
    id: `m${i + 1}`,
    week: 1 + i * step,
    title: tx(title, l),
    tasks: tasks.map(([t, min], j) => ({ id: `m${i + 1}t${j + 1}`, title: tx(t, l), minutes: min })),
  }));
  // The idea's own steps lead the stages they belong to, so the plan is about this project and not projects in general.
  idea.firstSteps.slice(0, 3).forEach((t, j) => { const i = [0, 2, 4][j]; ms[i].tasks.unshift({ id: `m${i + 1}s1`, title: t, minutes: [45, 60, 60][j] }); });
  return ms;
}

export const currentWeek = (n: NicheState, date: string) => {
  if (!n.startedAt) return 1;
  return Math.max(1, Math.floor((new Date(`${date}T12:00:00`).getTime() - new Date(`${n.startedAt}T12:00:00`).getTime()) / (7 * 864e5)) + 1);
};

/** The milestone to work on: the first one with open tasks. */
export function activeMilestone(n: NicheState) {
  return n.milestones.find((m) => m.tasks.some((t) => !n.doneTasks.includes(t.id))) ?? null;
}

export function nicheProgress(n: NicheState) {
  const all = n.milestones.flatMap((m) => m.tasks);
  return all.length ? Math.round((all.filter((t) => n.doneTasks.includes(t.id)).length / all.length) * 100) : 0;
}

/** For Common App activities list: 150 characters. */
export const activityLine = (n: NicheState, l: Locale) =>
  n.chosen ? (l === "ru" ? `Основатель: ${n.chosen.title}. ${n.chosen.outcome}` : l === "uz" ? `Asoschi: ${n.chosen.title}. ${n.chosen.outcome}` : `Founder: ${n.chosen.title}. ${n.chosen.outcome}`).slice(0, 150) : "";

// ---------- AI ----------

export const NICHE_LANG: Record<Locale, string> = { ru: "Russian, informal «ты», plain words, no gendered past-tense verbs about the student", en: "plain English", uz: "Uzbek in Latin script (oʻ, gʻ, ʼ), informal «sen», plain words" };

export function planPrompt(idea: NicheIdea, profile: StudentProfile | null, l: Locale, hours: number) {
  return `Make a week-by-week plan for a high-school student's project. They have about ${hours} hours a week alongside school.
Project: ${JSON.stringify({ title: idea.title, type: idea.type, question: idea.hook, grewFrom: idea.why, outcome: idea.outcome, firstSteps: idea.firstSteps })}
Student major: ${majorNames(profile, "en") || "undecided"}.
Every task must be about THIS project and name its objects, people or numbers; no filler such as "do research" or "make a presentation". Include one week for checking whether the idea is wrong. Do not name organisations, competitions or journals.
Reply in ${NICHE_LANG[l]} with ONLY a JSON array of 6-8 milestones: {"week": number, "title": string (max 40 chars), "tasks": [{"title": string (concrete action, max 90 chars), "minutes": number 15-120}] (2-3 tasks)}. Week numbers increase up to ${idea.weeks}.`;
}

export function sanitizeIdeas(raw: unknown): NicheIdea[] {
  if (!Array.isArray(raw)) return [];
  const types: ProjectType[] = ["research", "product", "social", "creative", "startup"];
  return raw.slice(0, 5).map((x, i) => {
    const o = (x ?? {}) as Record<string, unknown>;
    const arr = (v: unknown) => (Array.isArray(v) ? v.map(String).filter(Boolean) : []);
    return {
      id: `ai-${Date.now().toString(36)}-${i}`,
      title: String(o.title ?? "").slice(0, 90),
      type: types.includes(o.type as ProjectType) ? (o.type as ProjectType) : "product",
      hook: String(o.hook ?? ""),
      why: String(o.why ?? ""),
      ...(o.edge ? { edge: String(o.edge) } : {}),
      uniFit: String(o.uniFit ?? ""),
      firstSteps: arr(o.firstSteps).slice(0, 4),
      outcome: String(o.outcome ?? ""),
      difficulty: ([1, 2, 3].includes(Number(o.difficulty)) ? Number(o.difficulty) : 2) as 1 | 2 | 3,
      weeks: Math.min(16, Math.max(6, Number(o.weeks) || 10)),
      skills: arr(o.skills).slice(0, 4),
    };
  }).filter((x) => x.title && x.hook);
}

export function sanitizePlan(raw: unknown): Milestone[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 10).map((x, i) => {
    const o = (x ?? {}) as Record<string, unknown>;
    const tasks = Array.isArray(o.tasks) ? o.tasks : [];
    return {
      id: `m${i + 1}`,
      week: Math.max(1, Number(o.week) || i + 1),
      title: String(o.title ?? "").slice(0, 60),
      tasks: tasks.slice(0, 4).map((t, j) => {
        const tt = (t ?? {}) as Record<string, unknown>;
        return { id: `m${i + 1}t${j + 1}`, title: String(tt.title ?? "").slice(0, 120), minutes: Math.min(180, Math.max(10, Number(tt.minutes) || 45)) };
      }).filter((t) => t.title),
    };
  }).filter((m) => m.title && m.tasks.length);
}
