/**
 * Opportunities near the student. Tashkent first.
 * Collected from public sources in December 2026. `approx: true` = date estimated from the last edition:
 * the UI says "check the date" and links to the source.
 */
import type { Txt } from "@/lib/lang";

export type EventKind = "exam" | "olympiad" | "hackathon" | "mun" | "talk" | "volunteer" | "program" | "competition";

export interface Opportunity {
  id: string;
  city: string; // "tashkent" | "online" | "world" (abroad or anywhere: shown in every city) | ...
  kind: EventKind;
  title: string;
  org: Txt;
  desc: Txt;
  /** YYYY-MM-DD of the next edition (or start of the window). null = all year round. */
  date: string | null;
  /** Registration deadline if known. */
  deadline?: string;
  approx?: boolean;
  ages: Txt;
  cost: "free" | "paid" | "unknown";
  fields: string[]; // niche field ids it suits; empty = everyone
  url: string;
  /** What it gives an application. */
  gives: Txt;
  /** Uzbek title where the original title is Russian. */
  titleUz?: string;
  titleEn?: string;
}

const g = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`;

export const EVENTS: Opportunity[] = [
  {
    id: "sat-mar", city: "tashkent", kind: "exam", title: "SAT · 6 марта 2027", org: { ru: "College Board", en: "College Board" },
    desc: { ru: "Ближайший SAT весной. Центры сдачи есть в Ташкенте, места заканчиваются заранее.", en: "The next spring SAT. Tashkent has test centres; seats fill up early." },
    date: "2027-03-06", deadline: "2027-02-19", ages: { ru: "Старшеклассники", en: "High school" }, cost: "paid", fields: [],
    url: "https://satsuite.collegeboard.org/sat/dates-deadlines", gives: { ru: "Балл SAT для США и Азии", en: "SAT score for the US and Asia" },
  },
  {
    id: "sat-may", city: "tashkent", kind: "exam", title: "SAT · 1 мая 2027", org: { ru: "College Board", en: "College Board" },
    desc: { ru: "Запасная дата, если в марте не дотянешь до цели.", en: "Backup date if March falls short." },
    date: "2027-05-01", deadline: "2027-04-16", ages: { ru: "Старшеклассники", en: "High school" }, cost: "paid", fields: [],
    url: "https://satsuite.collegeboard.org/sat/dates-deadlines", gives: { ru: "Пересдача SAT", en: "SAT retake" },
  },
  {
    id: "sat-jun", city: "tashkent", kind: "exam", title: "SAT · 5 июня 2027", org: { ru: "College Board", en: "College Board" },
    desc: { ru: "Последняя дата учебного года.", en: "Last date of the school year." },
    date: "2027-06-05", deadline: "2027-05-21", ages: { ru: "Старшеклассники", en: "High school" }, cost: "paid", fields: [],
    url: "https://satsuite.collegeboard.org/sat/dates-deadlines", gives: { ru: "SAT до лета", en: "SAT before summer" },
  },
  {
    id: "ielts", city: "tashkent", kind: "exam", title: "IELTS в Ташкенте", org: { ru: "British Council / IDP", en: "British Council / IDP" },
    desc: { ru: "Компьютерный IELTS сдаётся почти каждую неделю, результат через 3–5 дней.", en: "Computer-delivered IELTS runs almost weekly, results in 3–5 days." },
    date: null, ages: { ru: "16+", en: "16+" }, cost: "paid", fields: [],
    url: g("IELTS test dates Tashkent British Council IDP"), gives: { ru: "Английский для всех стран", en: "English for every country" },
  },
  {
    id: "tedx-bmu", city: "tashkent", kind: "talk", title: "TEDxBMU Tashkent", org: { ru: "Независимое TEDx-событие", en: "Independently organised TEDx" },
    desc: { ru: "Выступления и нетворкинг. Отличный повод познакомиться с людьми из своей сферы и попроситься волонтёром.", en: "Talks and networking. Meet people in your field and volunteer at the event." },
    date: "2027-02-18", ages: { ru: "Все", en: "All ages" }, cost: "paid", fields: [],
    url: "https://oazis.app/en/event/tedxbmu-tashkent", gives: { ru: "Нетворкинг, волонтёрство", en: "Networking, volunteering" },
  },
  {
    id: "technovation", city: "tashkent", kind: "competition", title: "Technovation Girls Uzbekistan", org: { ru: "Министерство цифровых технологий + Technovation", en: "Ministry of Digital Technologies + Technovation" },
    desc: { ru: "Девушки 8–18 лет за сезон делают мобильное приложение или ИИ-проект, решающий проблему сообщества. В 2026 году 12 команд из Узбекистана вышли в полуфинал мира.", en: "Girls 8–18 build an app or AI project for a community problem. In 2026, 12 Uzbek teams reached the global semi-finals." },
    date: "2027-02-15", approx: true, ages: { ru: "Девушки 8–18", en: "Girls 8–18" }, cost: "free", fields: ["cs", "econ", "eco", "psy"],
    url: "https://gov.uz/en/digital/news/view/130321", gives: { ru: "Международный конкурс, готовый проект для ниши", en: "International competition, a ready niche project" },
  },
  {
    id: "timun", city: "tashkent", kind: "mun", title: "TIMUN · Tashkent International Model UN", org: { ru: "Молодёжная инициатива при поддержке WIUT и Агентства по делам молодёжи", en: "Youth-led, supported by WIUT and the Youth Affairs Agency" },
    desc: { ru: "Крупнейшая Модель ООН в Центральной Азии: 400+ делегатов, 9 комитетов, 3 дня.", en: "Central Asia's largest Model UN: 400+ delegates, 9 committees, 3 days." },
    date: "2027-05-01", approx: true, ages: { ru: "Школьники и студенты", en: "Students" }, cost: "paid", fields: ["law", "econ", "eco"],
    url: "https://wiut.uz/timun-youth-diplomacy-in-action", gives: { ru: "Награды делегатов, публичные выступления", en: "Delegate awards, public speaking" },
  },
  {
    id: "yqmun", city: "tashkent", kind: "mun", title: "YQMUN · Yashil Qollar Model UN", org: { ru: "Yashil Qollar", en: "Yashil Qollar" },
    desc: { ru: "Летняя Модель ООН в Ташкенте с экологическим уклоном.", en: "A summer Model UN in Tashkent with an environmental focus." },
    date: "2027-07-10", approx: true, ages: { ru: "Школьники", en: "School students" }, cost: "paid", fields: ["law", "eco"],
    url: "https://mymun.com/conferences/yqmun-2026", gives: { ru: "MUN-опыт, экология", en: "MUN experience, environment" },
  },
  {
    id: "hack-tashkent", city: "tashkent", kind: "hackathon", title: "Hack Tashkent", org: { ru: "При поддержке Агентства по делам молодёжи и IT Park", en: "Backed by the Youth Affairs Agency and IT Park" },
    desc: { ru: "Бесплатный хакатон на один день: 30 команд по 4 человека, треки AI, EdTech, GovTech, Fintech. Несовершеннолетним нужно согласие родителей.", en: "Free one-day hackathon: 30 teams of 4, tracks in AI, EdTech, GovTech, Fintech. Minors need parental consent." },
    date: "2027-08-22", approx: true, ages: { ru: "Подростки и студенты", en: "Teens and students" }, cost: "free", fields: ["cs", "econ", "eng"],
    url: "https://www.hacktashkent.uz/en/", gives: { ru: "MVP за день, жюри, команда", en: "An MVP in a day, a jury, a team" },
  },
  {
    id: "startup-weekend", city: "tashkent", kind: "hackathon", title: "Techstars Startup Weekend", org: { ru: "IT Park Uzbekistan + Techstars", en: "IT Park Uzbekistan + Techstars" },
    desc: { ru: "54 часа: от идеи до питча. Проходит в Ташкенте и регионах несколько раз в год.", en: "54 hours from idea to pitch. Runs in Tashkent and the regions several times a year." },
    date: null, ages: { ru: "16+", en: "16+" }, cost: "paid", fields: ["econ", "cs"],
    url: "https://www.it-park.uz/en/itpark/news/startup-weekend-cultivates-startup-ecosystem-across-uzbekistan", gives: { ru: "Стартап-опыт и питч", en: "Startup experience and a pitch" },
  },
  {
    id: "ai-hackathon", city: "tashkent", kind: "hackathon", title: "Национальный ИИ-хакатон", org: { ru: "IT Park Uzbekistan", en: "IT Park Uzbekistan" },
    desc: { ru: "Хакатон по ИИ, проходит по регионам страны (Бухара, Самарканд). Следи за анонсами IT Park.", en: "AI hackathon held across the regions (Bukhara, Samarkand). Watch IT Park announcements." },
    date: null, ages: { ru: "Школьники и студенты", en: "Students" }, cost: "free", fields: ["cs", "math"],
    url: "https://outsource.gov.uz/en/media/the-second-national-ai-hackathon-will-take-place-in-samarkand", gives: { ru: "ИИ-проект, награды", en: "AI project, awards" },
  },
  {
    id: "olymp-republic", city: "tashkent", kind: "olympiad", title: "Республиканская олимпиада по предметам", org: { ru: "Министерство дошкольного и школьного образования", en: "Ministry of Preschool and School Education" },
    desc: { ru: "Школьный, районный, областной и заключительный этапы с осени до весны. Призёры попадают на международные олимпиады.", en: "School, district, regional and final stages from autumn to spring. Winners go to international olympiads." },
    date: "2027-01-15", approx: true, ages: { ru: "5–11 классы", en: "Grades 5–11" }, cost: "free", fields: ["math", "cs", "bio", "eng", "eco"],
    url: g("Respublika fan olimpiadasi 2027 bosqichlari"), gives: { ru: "Награда уровня страны", en: "A national-level award" },
  },
  {
    id: "tasimo", city: "tashkent", kind: "olympiad", title: "TASIMO · международная олимпиада по математике", org: { ru: "TASIMO", en: "TASIMO" },
    desc: { ru: "Три этапа: онлайн, офлайн по стране и международный финал под Ташкентом. В 2026 году первый этап был 29 марта.", en: "Three stages: online, national offline, and an international final near Tashkent. Stage 1 was on 29 March in 2026." },
    date: "2027-03-28", approx: true, ages: { ru: "Младшие и средние классы", en: "Primary and middle school" }, cost: "paid", fields: ["math"],
    url: "https://tasimo.uz/en/competition/tasimo-2026", gives: { ru: "Международная награда", en: "International award" },
  },
  {
    id: "coders", city: "online", kind: "program", title: "One Million Uzbek Coders", org: { ru: "IT Park / Минцифры", en: "IT Park / Ministry of Digital Technologies" },
    desc: { ru: "Бесплатные онлайн-курсы по программированию, данным и дизайну с сертификатами.", en: "Free online courses in coding, data and design with certificates." },
    date: null, ages: { ru: "Все", en: "All ages" }, cost: "free", fields: ["cs", "math", "art"],
    url: g("One Million Uzbek Coders"), gives: { ru: "Навык для проекта + сертификат", en: "A skill for your project + certificate" },
  },
  {
    id: "yashil-makon", city: "tashkent", kind: "volunteer", title: "Yashil Makon: высадка деревьев", org: { ru: "Общенациональный проект", en: "National project" },
    desc: { ru: "Весенние и осенние акции по озеленению. Можно собрать класс и вести учёт посаженных деревьев.", en: "Spring and autumn greening campaigns. Bring your class and track the trees planted." },
    date: "2027-03-15", approx: true, ages: { ru: "Все", en: "All ages" }, cost: "free", fields: ["eco"],
    url: g("Yashil Makon loyihasi daraxt ekish 2027"), gives: { ru: "Волонтёрские часы, экология", en: "Volunteer hours, environment" },
  },
  {
    id: "red-crescent", city: "tashkent", kind: "volunteer", title: "Молодёжные волонтёры Красного Полумесяца", org: { ru: "Общество Красного Полумесяца Узбекистана", en: "Red Crescent Society of Uzbekistan" },
    desc: { ru: "Первая помощь, помощь пожилым, акции по здоровью. Набор волонтёров круглый год.", en: "First aid, elderly care, health campaigns. Volunteers recruited all year." },
    date: null, ages: { ru: "14+", en: "14+" }, cost: "free", fields: ["bio", "psy"],
    url: g("Red Crescent Society of Uzbekistan youth volunteers"), gives: { ru: "Регулярное волонтёрство, сертификат первой помощи", en: "Regular volunteering, first-aid certificate" },
  },
  {
    id: "u-report", city: "online", kind: "volunteer", title: "U-Report Uzbekistan", org: { ru: "UNICEF", en: "UNICEF" },
    desc: { ru: "Цифровая платформа, через которую молодёжь влияет на решения: опросы, кампании, амбассадоры.", en: "A digital platform for young people to shape decisions: polls, campaigns, ambassadors." },
    date: null, ages: { ru: "14–30", en: "14–30" }, cost: "free", fields: ["law", "psy"],
    url: "https://www.unicef.org/uzbekistan/en/stories/u-report-new-digital-platform-youth", gives: { ru: "Гражданская активность, амбассадорство", en: "Civic engagement, ambassador roles" },
  },
  {
    id: "yoshlar", city: "tashkent", kind: "program", title: "Конкурсы и гранты Агентства по делам молодёжи", org: { ru: "Агентство по делам молодёжи", en: "Youth Affairs Agency" },
    desc: { ru: "Гранты на молодёжные проекты, форумы и конкурсы. Хороший источник денег для твоего проекта.", en: "Grants for youth projects, forums and contests. A good source of funding for your project." },
    date: null, ages: { ru: "Молодёжь", en: "Young people" }, cost: "free", fields: [],
    url: "https://gov.uz/en/yoshlar", gives: { ru: "Финансирование проекта", en: "Project funding" },
  },
  {
    id: "tedx-tis", city: "tashkent", kind: "talk", title: "TEDxTIS Youth", org: { ru: "Tashkent International School", en: "Tashkent International School" },
    desc: { ru: "Молодёжный TEDx: здесь выступают школьники. Подай заявку спикером со своим проектом.", en: "A youth TEDx where students speak. Apply as a speaker with your project." },
    date: "2027-04-10", approx: true, ages: { ru: "Школьники", en: "School students" }, cost: "free", fields: [],
    url: "https://www.ted.com/tedx/events/71226", gives: { ru: "Выступление на TEDx в резюме", en: "A TEDx talk on your record" },
  },
];

/** English titles for curated events whose original title is in Russian. */
const TITLE_EN: Record<string, string | undefined> = {
  "sat-mar": "SAT · March 6, 2027", "sat-may": "SAT · May 1, 2027", "sat-jun": "SAT · June 5, 2027", ielts: "IELTS in Tashkent",
  "ai-hackathon": "National AI Hackathon", "olymp-republic": "National subject olympiad", tasimo: "TASIMO · International Mathematics Olympiad",
  "yashil-makon": "Yashil Makon: tree planting", "red-crescent": "Red Crescent youth volunteers", yoshlar: "Youth Affairs Agency contests and grants",
};

/** Uzbek (Latin) texts for the curated list, kept apart so the Russian/English entries above stay readable. */
const UZ: Record<string, { title?: string; org?: string; desc: string; ages: string; gives: string }> = {
  "sat-mar": { title: "SAT · 2027-yil 6-mart", desc: "Bahordagi eng yaqin SAT. Toshkentda test markazlari bor; joylar erta tugaydi.", ages: "Yuqori sinflar", gives: "AQSH va Osiyo uchun SAT bali" },
  "sat-may": { title: "SAT · 2027-yil 1-may", desc: "Martda yetmasa, zaxira sana.", ages: "Yuqori sinflar", gives: "SATni qayta topshirish" },
  "sat-jun": { title: "SAT · 2027-yil 5-iyun", desc: "Oʻquv yilining oxirgi sanasi.", ages: "Yuqori sinflar", gives: "Yozgacha SAT" },
  ielts: { title: "Toshkentda IELTS", desc: "Kompyuterda IELTS deyarli har hafta oʻtkaziladi, natijalar 3–5 kunda.", ages: "16+", gives: "Har qanday mamlakat uchun ingliz tili" },
  "tedx-bmu": { org: "Mustaqil TEDx tadbiri", desc: "Chiqishlar va tanishuvlar. Oʻz sohangdagi odamlar bilan tanish va tadbirda volontyor boʻl.", ages: "Barcha yoshdagilar", gives: "Tanishuvlar, volontyorlik" },
  technovation: { org: "Raqamli texnologiyalar vazirligi + Technovation", desc: "8–18 yoshli qizlar jamiyat muammosi uchun ilova yoki AI loyiha yaratadi. 2026-yilda 12 ta oʻzbek jamoasi global yarim finalga chiqdi.", ages: "8–18 yoshli qizlar", gives: "Xalqaro tanlov, tayyor nisha loyihasi" },
  timun: { org: "Yoshlar tashabbusi, WIUT va Yoshlar ishlari agentligi koʻmagida", desc: "Markaziy Osiyodagi eng katta Model UN: 400+ delegat, 9 ta qoʻmita, 3 kun.", ages: "Oʻquvchilar va talabalar", gives: "Delegat mukofotlari, notiqlik" },
  yqmun: { desc: "Toshkentda ekologiyaga yoʻnaltirilgan yozgi Model UN.", ages: "Maktab oʻquvchilari", gives: "MUN tajribasi, ekologiya" },
  "hack-tashkent": { org: "Yoshlar ishlari agentligi va IT Park koʻmagida", desc: "Bepul bir kunlik xakaton: 4 kishidan 30 ta jamoa, AI, EdTech, GovTech, Fintech yoʻnalishlari. Voyaga yetmaganlarga ota-ona roziligi kerak.", ages: "Oʻsmirlar va talabalar", gives: "Bir kunda MVP, hakamlar, jamoa" },
  "startup-weekend": { desc: "Gʻoyadan pitchgacha 54 soat. Toshkentda va viloyatlarda yiliga bir necha marta oʻtadi.", ages: "16+", gives: "Startap tajribasi va pitch" },
  "ai-hackathon": { title: "Milliy AI-xakaton", desc: "Viloyatlarda (Buxoro, Samarqand) oʻtadigan AI xakaton. IT Park eʼlonlarini kuzatib bor.", ages: "Oʻquvchilar va talabalar", gives: "AI loyiha, mukofotlar" },
  "olymp-republic": { title: "Fan olimpiadalari (respublika)", org: "Maktabgacha va maktab taʼlimi vazirligi", desc: "Maktab, tuman, viloyat va final bosqichlari kuzdan bahorgacha. Gʻoliblar xalqaro olimpiadalarga boradi.", ages: "5–11-sinflar", gives: "Respublika darajasidagi mukofot" },
  tasimo: { title: "TASIMO · xalqaro matematika olimpiadasi", desc: "Uch bosqich: onlayn, respublika boʻyicha oflayn va Toshkent yaqinidagi xalqaro final. 2026-yilda birinchi bosqich 29-martda boʻlgan.", ages: "Boshlangʻich va oʻrta sinflar", gives: "Xalqaro mukofot" },
  coders: { org: "IT Park / Raqamli texnologiyalar vazirligi", desc: "Dasturlash, maʼlumotlar va dizayn boʻyicha sertifikatli bepul onlayn kurslar.", ages: "Barcha yoshdagilar", gives: "Loyihang uchun koʻnikma + sertifikat" },
  "yashil-makon": { title: "Yashil Makon: daraxt ekish", org: "Umummilliy loyiha", desc: "Bahor va kuzgi koʻkalamzorlashtirish aksiyalari. Sinfingni olib kel va ekilgan daraxtlarni hisobla.", ages: "Barcha yoshdagilar", gives: "Volontyorlik soatlari, ekologiya" },
  "red-crescent": { title: "Qizil Yarim Oy yoshlar volontyorlari", org: "Oʻzbekiston Qizil Yarim Oy jamiyati", desc: "Birinchi yordam, keksalarga gʻamxoʻrlik, salomatlik aksiyalari. Volontyorlar yil boʻyi qabul qilinadi.", ages: "14+", gives: "Muntazam volontyorlik, birinchi yordam sertifikati" },
  "u-report": { desc: "Yoshlar qarorlarga taʼsir qiladigan raqamli platforma: soʻrovnomalar, kampaniyalar, elchilar.", ages: "14–30", gives: "Fuqarolik faolligi, elchi roli" },
  yoshlar: { title: "Yoshlar ishlari agentligi tanlovlari va grantlari", org: "Yoshlar ishlari agentligi", desc: "Yoshlar loyihalari uchun grantlar, forumlar va tanlovlar. Loyihangni moliyalashtirish uchun yaxshi manba.", ages: "Yoshlar", gives: "Loyihani moliyalashtirish" },
  "tedx-tis": { desc: "Oʻquvchilar chiqish qiladigan yoshlar TEDx tadbiri. Loyihang bilan spiker sifatida ariza topshir.", ages: "Maktab oʻquvchilari", gives: "Rezyumengda TEDx chiqishi" },
};
for (const e of EVENTS) {
  e.titleEn = TITLE_EN[e.id];
  const u = UZ[e.id];
  if (!u) continue;
  if (u.title) e.titleUz = u.title;
  e.org = { ...e.org, uz: u.org ?? e.org.uz };
  e.desc = { ...e.desc, uz: u.desc };
  e.ages = { ...e.ages, uz: u.ages };
  e.gives = { ...e.gives, uz: u.gives };
}

/** Event title in the UI language (Uzbek where a translation exists). */
export const evTitle = (e: Opportunity, l: string) => (l === "uz" ? e.titleUz : l === "en" ? e.titleEn : undefined) || e.title;

export const CITIES = [
  { id: "tashkent", ru: "Ташкент", en: "Tashkent", uz: "Toshkent", ready: true },
  { id: "samarkand", ru: "Самарканд", en: "Samarkand", uz: "Samarqand", ready: false },
  { id: "bukhara", ru: "Бухара", en: "Bukhara", uz: "Buxoro", ready: false },
  { id: "fergana", ru: "Фергана", en: "Fergana", uz: "Fargʻona", ready: false },
  { id: "almaty", ru: "Алматы", en: "Almaty", uz: "Olmaota", ready: false },
  { id: "other", ru: "Другой город", en: "Another city", uz: "Boshqa shahar", ready: false },
];

const UZ_CITIES = ["tashkent", "samarkand", "bukhara", "fergana"];
/** Online programmes open only to people in Uzbekistan. */
const UZ_ONLY = ["coders", "u-report"];
const fromUz = (home?: string) => !home || home === "UZ";
/** The student's city for events. The app starts with Tashkent, which makes no sense for a student from another country. */
export const eventCity = (city: string | undefined, home?: string) =>
  fromUz(home) ? city ?? "tashkent" : city && !UZ_CITIES.includes(city) ? city : home === "KZ" ? "almaty" : "other";
export const citiesFor = (home?: string) => CITIES.filter((c) => fromUz(home) || !UZ_CITIES.includes(c.id));
/** Is this event open to the student: in their city, online or worldwide. */
export const eventOpen = (e: Pick<Opportunity, "id" | "city">, city: string, home?: string) =>
  (e.city === city || e.city === "online" || e.city === "world") && (fromUz(home) || !UZ_ONLY.includes(e.id));

export const KIND_LABEL: Record<EventKind, Txt> = {
  exam: { ru: "Экзамены", en: "Exams", uz: "Imtihonlar" },
  olympiad: { ru: "Олимпиады", en: "Olympiads", uz: "Olimpiadalar" },
  hackathon: { ru: "Хакатоны", en: "Hackathons", uz: "Xakatonlar" },
  mun: { ru: "MUN и дебаты", en: "MUN & debate", uz: "MUN va debatlar" },
  talk: { ru: "TEDx и встречи", en: "TEDx & talks", uz: "TEDx va uchrashuvlar" },
  volunteer: { ru: "Волонтёрство", en: "Volunteering", uz: "Volontyorlik" },
  program: { ru: "Программы и гранты", en: "Programs & grants", uz: "Dasturlar va grantlar" },
  competition: { ru: "Конкурсы", en: "Competitions", uz: "Tanlovlar" },
};

export const daysUntil = (date: string, today: string) =>
  Math.round((new Date(`${date}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 864e5);

/** How well an event fits the student: niche field, major, exams they still need. */
export function eventFit(e: Opportunity, fields: string[], needsSat: boolean, needsIelts: boolean) {
  let s = 0;
  if (e.fields.some((f) => fields.includes(f))) s += 3;
  if (e.id.startsWith("sat") && needsSat) s += 3;
  if (e.id === "ielts" && needsIelts) s += 3;
  if (!e.fields.length && e.kind !== "exam") s += 1;
  if (e.cost === "free") s += 0.5;
  return s;
}
