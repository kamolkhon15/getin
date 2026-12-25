/**
 * Niche engine: a short consultation -> 3 personal project ideas -> a week-by-week plan.
 * Works fully offline (idea bank + scoring). In the artifact viewer the page asks Claude instead,
 * with the same answers and the same output shape, and falls back here if Claude is unavailable.
 */
import { homeName } from "./countries";
import { majorNames, trackOf, tracksOf } from "./fields";
import type { Locale, Milestone, NicheIdea, NicheState, ProjectType, StudentProfile, University } from "./types";

type T2 = [string, string, string?]; // [ru, en, uz]
const tx = (t: T2, l: Locale) => (l === "ru" ? t[0] : l === "uz" ? t[2] ?? t[1] : t[1]);
/** Pick the UI language from a [ru, en, uz] tuple (Uzbek falls back to English). */
export const nt = tx;

export interface Question {
  id: string;
  q: T2;
  hint?: T2;
  multi?: boolean;
  free?: boolean; // free text allowed / required
  options?: { id: string; label: T2 }[];
}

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

export const PROBLEMS: { id: string; label: T2; short: T2 }[] = [
  { id: "traffic", label: ["Пробки и транспорт", "Traffic & transport", "Tirbandlik va transport"], short: ["пробки и общественный транспорт", "traffic and public transport", "tirbandlik va jamoat transporti"] },
  { id: "air", label: ["Грязный воздух", "Air pollution", "Ifloslangan havo"], short: ["качество воздуха", "air quality", "havo sifati"] },
  { id: "edu", label: ["Неравный доступ к образованию", "Unequal access to education", "Taʼlimdagi tengsizlik"], short: ["доступ к качественному образованию в регионах", "access to good education outside the capital", "viloyatlarda sifatli taʼlim olish imkoniyati"] },
  { id: "mental", label: ["Стресс и ментальное здоровье подростков", "Teen stress & mental health", "Oʻsmirlar stressi va ruhiy salomatligi"], short: ["стресс и выгорание у школьников", "stress and burnout among students", "maktab oʻquvchilaridagi stress va charchoq"] },
  { id: "english", label: ["Языковой барьер", "Language barrier", "Til toʻsigʻi"], short: ["слабый английский у школьников", "weak English among students", "oʻquvchilarning ingliz tili sustligi"] },
  { id: "waste", label: ["Мусор и переработка", "Waste & recycling", "Chiqindi va qayta ishlash"], short: ["мусор и низкая переработка", "waste and low recycling", "chiqindi va qayta ishlashning pastligi"] },
  { id: "water", label: ["Вода и Арал", "Water & the Aral Sea", "Suv va Orol"], short: ["нехватка воды и последствия Арала", "water scarcity and the Aral Sea legacy", "suv tanqisligi va Orol oqibatlari"] },
  { id: "finlit", label: ["Финансовая грамотность", "Financial literacy", "Moliyaviy savodxonlik"], short: ["финансовую безграмотность молодёжи", "low financial literacy among young people", "yoshlarning moliyaviy savodsizligi"] },
  { id: "health", label: ["Здоровье и питание", "Health & nutrition", "Salomatlik va ovqatlanish"], short: ["питание и здоровье подростков", "teen nutrition and health", "oʻsmirlarning ovqatlanishi va salomatligi"] },
  { id: "access", label: ["Доступность города для людей с инвалидностью", "Accessibility for people with disabilities", "Nogironligi bor odamlar uchun qulaylik"], short: ["недоступную городскую среду", "an inaccessible city", "qulay boʻlmagan shahar"] },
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

export const QUESTIONS: Question[] = [
  { id: "field", q: ["Какая сфера тебе ближе всего?", "Which field pulls you most?", "Seni qaysi soha koʻproq tortadi?"], hint: ["Можно выбрать две", "Pick up to two", "Ikkitagacha tanla"], multi: true, options: FIELDS.map((f) => ({ id: f.id, label: f.label })) },
  { id: "problem", q: ["Что тебя реально цепляет или бесит вокруг?", "What around you bugs you or hooks you?", "Atrofingdagi nima seni bezovta qiladi yoki qiziqtiradi?"], hint: ["Ниша рождается из проблемы, которую ты видишь каждый день", "A niche starts from a problem you see daily", "Nisha har kuni koʻradigan muammodan boshlanadi"], multi: true, options: PROBLEMS.map((p) => ({ id: p.id, label: p.label })) },
  { id: "skills", q: ["Что ты уже умеешь?", "What can you already do?", "Hozir nima qila olasan?"], multi: true, options: SKILLS.map((p) => ({ id: p.id, label: p.label })) },
  { id: "type", q: ["Какой формат тебе по душе?", "Which format suits you?", "Qaysi format senga mos?"], options: TYPES.map((p) => ({ id: p.id, label: p.label })) },
  { id: "hours", q: ["Сколько часов в неделю готов вкладывать?", "Hours per week you can invest?", "Haftasiga necha soat sarflay olasan?"], options: [{ id: "3", label: ["2–3 часа", "2–3 hours", "2–3 soat"] }, { id: "6", label: ["4–6 часов", "4–6 hours", "4–6 soat"] }, { id: "10", label: ["7–10 часов", "7–10 hours", "7–10 soat"] }] },
  { id: "story", q: ["Чем ты занимаешься, когда никто не заставляет?", "What do you do when nobody makes you?", "Hech kim majburlamaganda nima qilasan?"], hint: ["Одна-две фразы. Это самое важное для идеи", "One or two sentences. This matters most", "Bir-ikki gap. Bu eng muhimi"], free: true },
];

// ---------- idea bank ----------

interface Tpl {
  id: string;
  fields: string[];
  type: ProjectType;
  problems?: string[];
  skills: string[];
  title: T2;
  hook: T2;
  steps: [T2, T2, T2];
  outcome: T2;
  difficulty: 1 | 2 | 3;
  weeks: number;
}

const BANK: Tpl[] = [
  { id: "traffic-ml", fields: ["cs", "math"], type: "research", problems: ["traffic"], skills: ["code", "data"],
    title: ["Модель пробок {city} на открытых данных", "Modelling {city} traffic with open data", "Ochiq maʼlumotlar bilan {city} tirbandligini modellashtirish"],
    hook: ["Школьник, который предсказывает пробки своего города лучше навигатора в часы пик", "The student who predicted their city's rush hour better than the map app", "Shahrining tigʻiz soatlarini xarita ilovasidan yaxshiroq bashorat qilgan oʻquvchi"],
    steps: [["Собери 4 недели данных о времени в пути по 10 маршрутам (API карт или ручные замеры)", "Collect 4 weeks of travel times on 10 routes (maps API or manual)", "10 ta yoʻnalish boʻyicha 4 hafta yoʻl vaqtini yigʻish (xarita API yoki qoʻlda)"], ["Сравни простую модель (среднее по часу) с градиентным бустингом", "Compare a baseline (hourly mean) with gradient boosting", "Bazaviy modelni (soatlik oʻrtacha) gradient boosting bilan solishtirish"], ["Оформи результат в статью на 6 страниц и отправь в школьный журнал исследований", "Write a 6-page paper and submit it to a high-school research journal", "6 betlik maqola yozib, maktab oʻquvchilarining ilmiy jurnaliga yuborish"]],
    outcome: ["Открытый датасет + статья + доклад на школьной конференции", "Open dataset + paper + talk at a student conference", "Ochiq dataset + maqola + talabalar konferensiyasida chiqish"], difficulty: 3, weeks: 12 },
  { id: "edu-bot", fields: ["cs", "psy"], type: "product", problems: ["edu", "english"], skills: ["code"],
    title: ["Telegram-бот подготовки к SAT/IELTS для школ регионов", "Telegram SAT/IELTS prep bot for regional schools", "Viloyat maktablari uchun SAT/IELTSga tayyorlovchi Telegram-bot"],
    hook: ["Бесплатный бот, которым пользуются сотни школьников из регионов, где нет репетиторов", "A free bot used by hundreds of students in regions without tutors", "Repetitori yoʻq viloyatlardagi yuzlab oʻquvchilar foydalanadigan bepul bot"],
    steps: [["Опроси 15 школьников из регионов: что мешает готовиться", "Interview 15 students from the regions about what blocks them", "Viloyatlardan 15 ta oʻquvchi bilan ularga nima xalaqit berishi haqida suhbat"], ["Сделай MVP: 1 задача в день + разбор, на Python за 2 выходных", "Build an MVP: one problem a day + explanation, in Python over two weekends", "MVP yasash: kuniga bitta masala + tushuntirish, ikki dam olish kunida Pythonda"], ["Запусти в 3 школах через учителей и считай активных пользователей", "Launch in 3 schools via teachers and track active users", "Oʻqituvchilar orqali 3 ta maktabda ishga tushirish va faol foydalanuvchilarni kuzatish"]],
    outcome: ["300+ пользователей и данные: насколько выросли их результаты", "300+ users and data on how their scores improved", "300+ foydalanuvchi va ballari qanchalik oshgani haqida maʼlumot"], difficulty: 2, weeks: 10 },
  { id: "air-sensors", fields: ["eng", "eco", "cs"], type: "product", problems: ["air"], skills: ["build", "code", "data"],
    title: ["Сеть дешёвых датчиков воздуха у школ {city}", "Low-cost air sensors at {city} schools", "{city} maktablarida arzon havo sensorlari"],
    hook: ["Сделал карту PM2.5 у школ своего района, которой не было ни у кого", "Built the first PM2.5 map around schools in their district", "Oʻz tumanidagi maktablar atrofida birinchi PM2.5 xaritasini tuzdi"],
    steps: [["Собери датчик на PMS5003 + ESP32 (около $25) и откалибруй по открытой станции", "Build a PMS5003 + ESP32 sensor (~$25) and calibrate against a public station", "PMS5003 + ESP32 sensorini (~25 $) yigʻish va davlat stansiyasi boʻyicha kalibrlash"], ["Поставь 3–5 датчиков у школ, данные пиши в Google Sheets", "Install 3–5 sensors near schools, log to Google Sheets", "Maktablar yonida 3–5 ta sensor oʻrnatish, Google Sheetsga yozib borish"], ["Опубликуй карту и отчёт: в какие часы детям опасно на улице", "Publish a map and a report: which hours are unsafe for kids outdoors", "Xarita va hisobot chop etish: qaysi soatlarda bolalarga koʻchada boʻlish xavfli"]],
    outcome: ["Карта качества воздуха + письмо в хокимият/СМИ с цифрами", "An air-quality map + a data-backed letter to the city/media", "Havo sifati xaritasi + shahar/OAVga maʼlumotlarga asoslangan xat"], difficulty: 3, weeks: 12 },
  { id: "aral-research", fields: ["eco", "bio", "math"], type: "research", problems: ["water"], skills: ["research", "data"],
    title: ["Исследование: как высыхание Арала влияет на здоровье в Каракалпакстане", "Research: Aral Sea drying and health in Karakalpakstan", "Tadqiqot: Orolning qurishi va Qoraqalpogʻistonda salomatlik"],
    hook: ["Связал спутниковые данные и открытую статистику здоровья в одной работе", "Linked satellite data and open health statistics in one study", "Sunʼiy yoʻldosh maʼlumotlari va ochiq tibbiy statistikani bitta tadqiqotda bogʻladi"],
    steps: [["Прочитай 8 статей и сформулируй один узкий вопрос", "Read 8 papers and narrow down to one question", "8 ta maqola oʻqib, bitta aniq savolni tanlash"], ["Собери данные: Google Earth Engine (площадь воды) + открытая статистика", "Gather data: Google Earth Engine (water area) + open statistics", "Maʼlumot yigʻish: Google Earth Engine (suv maydoni) + ochiq statistika"], ["Регрессия, графики, честный раздел ограничений, подача в журнал", "Regression, charts, an honest limitations section, journal submission", "Regressiya, grafiklar, cheklovlar haqida halol boʻlim, jurnalga yuborish"]],
    outcome: ["Научная статья + постер на олимпиаде проектов", "A paper + a poster at a project fair", "Maqola + loyihalar yarmarkasida poster"], difficulty: 3, weeks: 14 },
  { id: "mental-peer", fields: ["psy", "bio"], type: "social", problems: ["mental"], skills: ["speak", "write"],
    title: ["Программа «равный-равному» против выгорания перед экзаменами", "Peer-support program against exam burnout", "Imtihon charchogʻiga qarshi tengdoshlar yordami dasturi"],
    hook: ["Запустил в школе систему поддержки, через которую прошло 100+ учеников", "Started a peer-support system that reached 100+ students", "100+ oʻquvchini qamrab olgan tengdoshlar yordami tizimini boshladi"],
    steps: [["Анонимный опрос 100 учеников по шкале стресса PSS-10", "Anonymous survey of 100 students with the PSS-10 stress scale", "PSS-10 stress shkalasi boʻyicha 100 ta oʻquvchi orasida anonim soʻrovnoma"], ["Обучи 6 волонтёров по открытым гайдам ВОЗ, договорись со школьным психологом", "Train 6 volunteers with open WHO guides, partner with the school counselor", "JSSTning ochiq qoʻllanmalari asosida 6 ta volontyorni oʻqitish, maktab psixologi bilan hamkorlik"], ["6 недель встреч, повторный опрос, отчёт с цифрами", "6 weeks of sessions, repeat survey, report with numbers", "6 hafta mashgʻulot, takroriy soʻrovnoma, raqamlar bilan hisobot"]],
    outcome: ["Снижение стресса в цифрах до/после + программа, которую можно передать другим школам", "Measured before/after stress drop + a program other schools can copy", "Oldin/keyin oʻlchangan stress pasayishi + boshqa maktablar takrorlay oladigan dastur"], difficulty: 2, weeks: 10 },
  { id: "english-club", fields: ["psy", "law", "art"], type: "social", problems: ["english", "edu"], skills: ["speak", "langs"],
    title: ["Бесплатный английский клуб для детей из махалли", "Free English club for kids in your mahalla", "Mahallangdagi bolalar uchun bepul ingliz tili klubi"],
    hook: ["Научил говорить по-английски 40 детей, у которых не было денег на курсы", "Taught 40 kids to speak English who couldn't afford courses", "Kursga puli yetmaydigan 40 ta bolani inglizcha gapirishga oʻrgatdi"],
    steps: [["Договорись о помещении (махалля, библиотека, школа) и набери первую группу", "Get a room (mahalla, library, school) and recruit the first group", "Xona topish (mahalla, kutubxona, maktab) va birinchi guruhni yigʻish"], ["Программа на 8 недель: игры, разговоры, мини-проекты", "An 8-week program: games, conversation, mini-projects", "8 haftalik dastur: oʻyinlar, suhbat, mini-loyihalar"], ["Входной и выходной тест, видео-истории учеников", "Entry and exit tests, student video stories", "Kirish va chiqish testlari, oʻquvchilarning video hikoyalari"]],
    outcome: ["2 группы, рост результатов теста, команда волонтёров на следующий сезон", "2 cohorts, measured test gains, a volunteer team for next season", "2 ta guruh, oʻlchangan test natijalari, keyingi mavsum uchun volontyorlar jamoasi"], difficulty: 1, weeks: 8 },
  { id: "finlit-course", fields: ["econ", "math"], type: "social", problems: ["finlit"], skills: ["speak", "write", "data"],
    title: ["Курс финграмотности для подростков на узбекском и русском", "Financial literacy course for teens in Uzbek and Russian", "Oʻsmirlar uchun oʻzbek va rus tillarida moliyaviy savodxonlik kursi"],
    hook: ["Первый понятный курс про деньги для подростков на родном языке", "The first clear money course for teens in their own language", "Oʻsmirlar uchun ona tilida birinchi tushunarli pul kursi"],
    steps: [["Опрос 50 сверстников: 10 вопросов о деньгах, кредитах, рассрочке", "Survey 50 peers: 10 questions on money, loans, installments", "50 ta tengdosh orasida soʻrovnoma: pul, kredit, muddatli toʻlov haqida 10 ta savol"], ["6 коротких уроков (видео + задачи) по самым частым ошибкам", "6 short lessons (video + exercises) on the most common mistakes", "Eng koʻp uchraydigan xatolar boʻyicha 6 ta qisqa dars (video + mashqlar)"], ["Проведи в 2 школах, сравни тест до и после", "Run it in 2 schools, compare pre/post tests", "2 ta maktabda oʻtkazish, oldin/keyingi testlarni solishtirish"]],
    outcome: ["Курс, 150+ учеников, измеренный рост знаний", "A course, 150+ students, measured knowledge gain", "Kurs, 150+ oʻquvchi, bilimning oʻlchangan oʻsishi"], difficulty: 1, weeks: 8 },
  { id: "bnpl-research", fields: ["econ", "math"], type: "research", problems: ["finlit"], skills: ["data", "research"],
    title: ["Исследование: как рассрочка меняет траты молодёжи в Узбекистане", "Research: how buy-now-pay-later changes youth spending in Uzbekistan", "Tadqiqot: «hozir ol, keyin toʻla» Oʻzbekistonda yoshlar xarajatlarini qanday oʻzgartiradi"],
    hook: ["Посчитал на реальных данных то, о чём все только спорят", "Measured with real data what everyone only argues about", "Hamma faqat bahslashadigan narsani real maʼlumotlar bilan oʻlchadi"],
    steps: [["Обзор литературы по BNPL и поведенческой экономике", "Literature review on BNPL and behavioural economics", "BNPL va xulq-atvor iqtisodiyoti boʻyicha adabiyotlar sharhi"], ["Опрос 200 респондентов 16–25 лет + анализ", "Survey 200 people aged 16–25 + analysis", "16–25 yoshli 200 kishi orasida soʻrovnoma + tahlil"], ["Статья и подача на студенческую экономическую конференцию", "Paper and submission to a student economics conference", "Maqola va talabalar iqtisodiy konferensiyasiga ariza"]],
    outcome: ["Работа уровня университетского курса + рекомендация в финтех", "University-level paper + a recommendation for fintechs", "Universitet darajasidagi maqola + fintechlar uchun tavsiya"], difficulty: 2, weeks: 12 },
  { id: "waste-startup", fields: ["econ", "eco"], type: "startup", problems: ["waste"], skills: ["speak", "data"],
    title: ["Мини-стартап по сбору пластика и макулатуры в школах", "Plastic and paper collection micro-startup in schools", "Maktablarda plastik va qogʻoz yigʻish boʻyicha mikro-startap"],
    hook: ["Превратил школьный мусор в выручку и посадку деревьев", "Turned school waste into revenue and trees", "Maktab chiqindisini daromad va daraxtlarga aylantirdi"],
    steps: [["Найди пункт приёма и узнай цены за кг", "Find a recycling buyer and prices per kg", "Qayta ishlovchi xaridor va kg narxlarini topish"], ["Пилот в 1 школе: контейнеры, график вывоза, учёт в таблице", "Pilot in 1 school: bins, pickup schedule, a tracking sheet", "1 ta maktabda sinov: konteynerlar, olib ketish jadvali, hisob jadvali"], ["Расширь до 3 школ, публикуй ежемесячный отчёт: кг, сумы, деревья", "Grow to 3 schools, publish monthly: kg, revenue, trees", "3 ta maktabgacha kengaytirish, har oy chop etish: kg, daromad, daraxtlar"]],
    outcome: ["Тонны собранного сырья и прозрачная выручка", "Tonnes collected and transparent revenue", "Tonnalab yigʻilgan xomashyo va shaffof daromad"], difficulty: 2, weeks: 10 },
  { id: "access-map", fields: ["cs", "law", "eng"], type: "product", problems: ["access", "traffic"], skills: ["code", "design"],
    title: ["Карта доступности {city} для колясок", "Wheelchair accessibility map of {city}", "{city} boʻyicha nogironlar aravachasi uchun qulaylik xaritasi"],
    hook: ["Нанёс на карту 500 мест, о которых раньше никто не знал, доступны ли они", "Mapped 500 places nobody knew were accessible or not", "Qulay yoki qulay emasligini hech kim bilmagan 500 ta joyni xaritaga tushirdi"],
    steps: [["Чек-лист доступности (пандус, лифт, туалет) вместе с НКО", "An accessibility checklist built with an NGO", "NNT bilan birga tuzilgan qulaylik nazorat roʻyxati"], ["Собирай точки через OpenStreetMap + форму для волонтёров", "Collect points via OpenStreetMap + a volunteer form", "OpenStreetMap + volontyorlar formasi orqali nuqtalarni yigʻish"], ["Опубликуй карту и передай данные хокимияту", "Publish the map and hand the data to the city", "Xaritani chop etish va maʼlumotlarni shahar hokimligiga topshirish"]],
    outcome: ["Открытая карта + команда волонтёров + публикация в СМИ", "Open map + volunteer team + media coverage", "Ochiq xarita + volontyorlar jamoasi + OAVda yoritilish"], difficulty: 2, weeks: 10 },
  { id: "med-ai", fields: ["cs", "bio"], type: "research", problems: ["health"], skills: ["code", "research"],
    title: ["ИИ-модель для раннего выявления анемии по фото ногтей/век", "AI model for early anemia screening from photos", "Suratlar boʻyicha kamqonlikni erta aniqlash uchun AI model"],
    hook: ["Школьное исследование на стыке ИИ и медицины с открытым датасетом", "A student study at the edge of AI and medicine on an open dataset", "Ochiq dataset asosida AI va tibbiyot chegarasidagi oʻquvchi tadqiqoti"],
    steps: [["Найди открытый датасет (Kaggle/Mendeley) и статьи-аналоги", "Find an open dataset (Kaggle/Mendeley) and similar papers", "Ochiq dataset (Kaggle/Mendeley) va oʻxshash maqolalarni topish"], ["Обучи простую CNN, сравни с базовой моделью", "Train a small CNN, compare to a baseline", "Kichik CNN oʻqitish, bazaviy model bilan solishtirish"], ["Честно опиши ограничения и этику, отправь в журнал", "Describe limits and ethics honestly, submit to a journal", "Cheklovlar va etikani halol yozish, jurnalga yuborish"]],
    outcome: ["Статья + код на GitHub + консультация врача как соавтора", "Paper + GitHub code + a doctor as advisor", "Maqola + GitHubdagi kod + maslahatchi shifokor"], difficulty: 3, weeks: 14 },
  { id: "first-aid", fields: ["bio", "psy"], type: "social", problems: ["health", "medicine"], skills: ["speak"],
    title: ["Курсы первой помощи для школьников вместе с Красным Полумесяцем", "First-aid training for students with the Red Crescent", "Qizil Yarim Oy bilan oʻquvchilar uchun birinchi yordam treninglari"],
    hook: ["Обучил первой помощи 200 сверстников", "Trained 200 peers in first aid", "200 ta tengdoshni birinchi yordamga oʻrgatdi"],
    steps: [["Пройди сертификацию сам", "Get certified yourself", "Oʻzing sertifikat olish"], ["Договорись с 3 школами о часовых занятиях", "Agree with 3 schools on one-hour sessions", "3 ta maktab bilan bir soatlik mashgʻulotlarni kelishish"], ["Веди учёт обученных и собирай отзывы", "Track trainees and collect feedback", "Oʻqiganlarni hisobga olish va fikr-mulohaza yigʻish"]],
    outcome: ["200 обученных и партнёрство с организацией", "200 trained and an organisational partnership", "200 ta oʻqitilgan va tashkilot bilan hamkorlik"], difficulty: 1, weeks: 8 },
  { id: "policy-brief", fields: ["law", "econ", "eco"], type: "research", problems: ["air", "traffic", "water", "edu"], skills: ["write", "research"],
    title: ["Policy brief для министерства: {problem}", "Policy brief for a ministry: {problem}", "Vazirlik uchun siyosiy tavsiya: {problem}"],
    hook: ["Школьник, чьё предложение рассмотрели в госорганах", "A student whose proposal was reviewed by the government", "Taklifini hukumat koʻrib chiqqan oʻquvchi"],
    steps: [["Изучи, как эту проблему решили 3 другие страны", "Study how 3 other countries solved it", "Boshqa 3 ta davlat buni qanday hal qilganini oʻrganish"], ["Интервью с 5 экспертами и людьми, которых это касается", "Interview 5 experts and affected people", "5 ta ekspert va muammodan aziyat chekkanlar bilan suhbat"], ["Policy brief на 4 страницы + отправка через портал обращений и в think tank", "A 4-page brief, sent via the public portal and to a think tank", "4 betlik tavsiya, davlat portali va tahliliy markazga yuborilgan"]],
    outcome: ["Опубликованный документ + ответ ведомства", "A published brief + an official reply", "Chop etilgan tavsiya + rasmiy javob"], difficulty: 2, weeks: 8 },
  { id: "mun-club", fields: ["law"], type: "social", skills: ["speak", "langs"],
    title: ["Основать MUN-клуб в своей школе", "Found a Model UN club at your school", "Maktabingda Model UN klubini ochish"],
    hook: ["Создал с нуля клуб и вывез команду на международную конференцию", "Built a club from zero and took a team to an international conference", "Klubni noldan qurdi va jamoani xalqaro konferensiyaga olib bordi"],
    steps: [["Найди 8 человек и учителя-куратора", "Find 8 members and a teacher sponsor", "8 ta aʼzo va homiy oʻqituvchi topish"], ["Еженедельные дебаты по реальным резолюциям ООН", "Weekly debates on real UN resolutions", "Haqiqiy BMT rezolyutsiyalari boʻyicha haftalik debatlar"], ["Участие в TIMUN или другой конференции, свой школьный мини-MUN", "Attend TIMUN or another conference, host a school mini-MUN", "TIMUN yoki boshqa konferensiyada qatnashish, maktabda mini-MUN oʻtkazish"]],
    outcome: ["Клуб на 20+ человек, награды делегатов, своя конференция", "A 20+ member club, delegate awards, your own conference", "20+ aʼzoli klub, delegat mukofotlari, oʻz konferensiyang"], difficulty: 1, weeks: 10 },
  { id: "podcast", fields: ["art", "psy", "law"], type: "creative", skills: ["speak", "design", "write"],
    title: ["Подкаст «Из {city} в топ-вуз»: истории тех, кто поступил", "Podcast \"From {city} to a top university\"", "«{city}dan top universitetga» podkasti"],
    hook: ["Подкаст, который слушают тысячи абитуриентов страны", "A podcast thousands of applicants in the country listen to", "Mamlakatdagi minglab abituriyentlar tinglaydigan podkast"],
    steps: [["Запиши 3 пилотных выпуска с выпускниками и студентами", "Record 3 pilot episodes with alumni and students", "Bitiruvchilar va talabalar bilan 3 ta sinov epizodini yozish"], ["Выкладывай раз в неделю: Spotify, YouTube, Telegram", "Publish weekly: Spotify, YouTube, Telegram", "Har hafta chop etish: Spotify, YouTube, Telegram"], ["Через 10 выпусков: статистика прослушиваний и гайд по итогам", "After 10 episodes: listening stats and a guide from the lessons", "10 ta epizoddan keyin: tinglash statistikasi va saboqlar asosida qoʻllanma"]],
    outcome: ["10+ выпусков, аудитория, гайд для абитуриентов", "10+ episodes, an audience, a guide for applicants", "10+ epizod, auditoriya, abituriyentlar uchun qoʻllanma"], difficulty: 1, weeks: 10 },
  { id: "heritage-3d", fields: ["art", "cs", "eng"], type: "creative", skills: ["design", "code"],
    title: ["3D-архив исчезающей архитектуры старого {city}", "3D archive of disappearing old {city} architecture", "Yoʻqolib borayotgan eski {city} meʼmorchiligining 3D arxivi"],
    hook: ["Сохранил в 3D здания, которых скоро не будет", "Preserved in 3D buildings that will soon be gone", "Tez orada yoʻqoladigan binolarni 3Dda saqlab qoldi"],
    steps: [["Выбери 10 объектов, сними фотограмметрию телефоном (Polycam/Meshroom)", "Pick 10 sites, scan with phone photogrammetry (Polycam/Meshroom)", "10 ta obyekt tanlash, telefon fotogrammetriyasi bilan skanerlash (Polycam/Meshroom)"], ["Собери онлайн-музей с историями жителей", "Build an online museum with residents' stories", "Aholining hikoyalari bilan onlayn muzey yaratish"], ["Выставка в школе или библиотеке, партнёр-музей", "Exhibit at school or a library, partner with a museum", "Maktab yoki kutubxonada koʻrgazma, muzey bilan hamkorlik"]],
    outcome: ["Онлайн-архив + выставка + публикация", "Online archive + exhibition + press", "Onlayn arxiv + koʻrgazma + matbuot"], difficulty: 2, weeks: 10 },
  { id: "olymp-platform", fields: ["math", "cs"], type: "product", problems: ["edu"], skills: ["code", "write"],
    title: ["Банк олимпиадных задач с разборами на узбекском", "Olympiad problem bank with solutions in Uzbek", "Oʻzbek tilida yechimlari bilan olimpiada masalalari banki"],
    hook: ["Открыл олимпиадную математику для тех, кто не читает по-английски", "Opened olympiad math to students who don't read English", "Ingliz tilini bilmaydigan oʻquvchilarga olimpiada matematikasini ochdi"],
    steps: [["Отбери 100 задач прошлых лет и разбери 20 сам", "Pick 100 past problems and write up 20 solutions", "Oʻtgan yillardan 100 ta masala tanlab, 20 tasining yechimini yozish"], ["Сайт или бот с поиском по темам", "A website or bot with topic search", "Mavzular boʻyicha qidiruvli sayt yoki bot"], ["Позови 3 сильных олимпиадника в соавторы, запусти в школах", "Bring 3 strong olympiad students in, launch in schools", "3 ta kuchli olimpiadachini jalb qilish, maktablarda ishga tushirish"]],
    outcome: ["Платформа с 100+ задачами и аудиторией", "A platform with 100+ problems and users", "100+ masala va foydalanuvchilari bor platforma"], difficulty: 2, weeks: 10 },
  { id: "math-research", fields: ["math"], type: "research", skills: ["research"],
    title: ["Мини-исследование в комбинаторике/теории чисел с наставником", "A small combinatorics/number theory research with a mentor", "Mentor bilan kombinatorika/sonlar nazariyasi boʻyicha kichik tadqiqot"],
    hook: ["Собственный результат в математике до университета", "An original math result before university", "Universitetgacha original matematik natija"],
    steps: [["Найди наставника (преподаватель вуза, онлайн-программа)", "Find a mentor (university lecturer, online program)", "Mentor topish (universitet oʻqituvchisi, onlayn dastur)"], ["Выбери открытую задачу уровня школьника, перебор на компьютере", "Pick an accessible open problem, use computer search", "Hal qilsa boʻladigan ochiq masalani tanlash, kompyuter qidiruvidan foydalanish"], ["Оформи в LaTeX, подай на arXiv/конкурс исследований", "Write it in LaTeX, submit to arXiv/a research contest", "LaTeXda yozish, arXiv yoki ilmiy tanlovga yuborish"]],
    outcome: ["Статья + рекомендация от наставника", "A paper + a mentor recommendation", "Maqola + mentorning tavsiyanomasi"], difficulty: 3, weeks: 16 },
  { id: "robot-farm", fields: ["eng", "eco", "cs"], type: "product", problems: ["water"], skills: ["build", "code"],
    title: ["Умный полив для дехканских хозяйств на Arduino", "Smart irrigation for small farms on Arduino", "Arduinoda kichik fermer xoʻjaliklari uchun aqlli sugʻorish"],
    hook: ["Устройство за $30, которое экономит фермеру треть воды", "A $30 device that saves a farmer a third of their water", "Fermerning suvini uchdan biriga tejaydigan 30 $ lik qurilma"],
    steps: [["Интервью с 3 фермерами: сколько воды и как поливают", "Interview 3 farmers on water use", "3 ta fermer bilan suvdan foydalanish haqida suhbat"], ["Прототип: датчик влажности почвы + клапан", "Prototype: soil-moisture sensor + valve", "Prototip: tuproq namligi sensori + klapan"], ["Пилот на 1 участке на 6 недель, замер расхода воды", "Pilot on 1 plot for 6 weeks, measure water use", "1 ta uchastkada 6 hafta sinov, suv sarfini oʻlchash"]],
    outcome: ["Работающий прототип + данные экономии воды + участие в хакатоне", "A working prototype + water-saving data + hackathon entry", "Ishlaydigan prototip + suv tejash maʼlumotlari + xakatonda qatnashish"], difficulty: 3, weeks: 12 },
  { id: "edtech-startup", fields: ["econ", "cs", "psy"], type: "startup", problems: ["edu", "english"], skills: ["code", "speak"],
    title: ["Маркетплейс студентов-репетиторов для школьников", "Student-tutor marketplace for school kids", "Maktab oʻquvchilari uchun talaba-repetitorlar platformasi"],
    hook: ["Соединил студентов топ-вузов и школьников: первые 50 платных уроков", "Connected top-university students with school kids: first 50 paid lessons", "Top universitet talabalarini maktab oʻquvchilari bilan bogʻladi: birinchi 50 ta pullik dars"],
    steps: [["10 интервью с родителями и 10 со студентами", "10 interviews with parents, 10 with students", "Ota-onalar bilan 10 ta, talabalar bilan 10 ta suhbat"], ["No-code MVP: форма + Telegram + оплата", "No-code MVP: form + Telegram + payments", "Kodsiz MVP: forma + Telegram + toʻlovlar"], ["Первые 50 уроков, метрики повторных покупок", "First 50 lessons, repeat-purchase metrics", "Birinchi 50 ta dars, takroriy xarid koʻrsatkichlari"]],
    outcome: ["Выручка, юнит-экономика и участие в Startup Weekend", "Revenue, unit economics and a Startup Weekend pitch", "Daromad, unit-iqtisodiyot va Startup Weekendda pitch"], difficulty: 2, weeks: 10 },
  { id: "nutrition-study", fields: ["bio", "psy"], type: "research", problems: ["health"], skills: ["data", "research"],
    title: ["Исследование: завтрак и концентрация на уроках", "Research: breakfast and focus in class", "Tadqiqot: nonushta va darsdagi diqqat"],
    hook: ["Провёл эксперимент на 120 учениках и изменил меню школьной столовой", "Ran an experiment with 120 students and changed the canteen menu", "120 ta oʻquvchi bilan tajriba oʻtkazib, oshxona menyusini oʻzgartirdi"],
    steps: [["Дизайн эксперимента + согласие родителей", "Design the study + parental consent", "Tadqiqot dizayni + ota-onalar roziligi"], ["2 недели: дневники питания и тест внимания", "2 weeks: food diaries and attention tests", "2 hafta: ovqatlanish kundaliklari va diqqat testlari"], ["Статистика, отчёт директору, публикация", "Stats, a report to the principal, publication", "Statistika, direktorga hisobot, chop etish"]],
    outcome: ["Данные, статья и реальное изменение в школе", "Data, a paper and a real change at school", "Maʼlumotlar, maqola va maktabdagi real oʻzgarish"], difficulty: 2, weeks: 10 },
  { id: "design-brand", fields: ["art", "econ"], type: "startup", skills: ["design"],
    title: ["Бренд одежды с узбекскими орнаментами в современном дизайне", "Streetwear brand with modern Uzbek ornaments", "Zamonaviy oʻzbek naqshlari bilan streetwear brendi"],
    hook: ["Превратил национальный орнамент в бренд, который покупают ровесники", "Turned national ornament into a brand peers actually buy", "Milliy naqshni tengdoshlar haqiqatan sotib oladigan brendga aylantirdi"],
    steps: [["Исследуй 5 орнаментов и их истории", "Research 5 ornaments and their stories", "5 ta naqsh va ularning tarixini oʻrganish"], ["Коллекция из 3 принтов, предзаказ через Instagram", "A 3-print collection, pre-orders via Instagram", "3 ta printli kolleksiya, Instagram orqali oldindan buyurtma"], ["Первые 30 продаж, часть выручки на ремесленников", "First 30 sales, part of revenue to artisans", "Birinchi 30 ta sotuv, daromadning bir qismi hunarmandlarga"]],
    outcome: ["Продажи + портфолио + история для эссе", "Sales + portfolio + an essay story", "Sotuvlar + portfolio + esse uchun hikoya"], difficulty: 2, weeks: 10 },
  { id: "ai-uzbek", fields: ["cs"], type: "research", problems: ["edu", "english"], skills: ["code", "langs"],
    title: ["Датасет и бенчмарк для ИИ на узбекском языке", "An Uzbek-language AI dataset and benchmark", "Oʻzbek tilidagi AI dataset va benchmark"],
    hook: ["Вклад в ИИ для языка, на котором говорят 35 млн человек", "A contribution to AI for a language spoken by 35M people", "35 mln kishi gaplashadigan til uchun AIga hissa"],
    steps: [["Изучи существующие узбекские датасеты на Hugging Face", "Survey existing Uzbek datasets on Hugging Face", "Hugging Facedagi mavjud oʻzbekcha datasetlarni oʻrganish"], ["Собери 1000 пар вопрос-ответ по школьной программе с проверкой", "Build 1,000 checked question-answer pairs from the school curriculum", "Maktab dasturi asosida 1000 ta tekshirilgan savol-javob juftligini tuzish"], ["Протестируй 3 открытые модели, опубликуй датасет и статью", "Benchmark 3 open models, publish dataset and paper", "3 ta ochiq modelni sinash, dataset va maqolani chop etish"]],
    outcome: ["Открытый датасет на Hugging Face + статья", "An open dataset on Hugging Face + a paper", "Hugging Faceda ochiq dataset + maqola"], difficulty: 3, weeks: 12 },
  { id: "volunteer-tutor", fields: ["psy", "math", "bio"], type: "social", problems: ["edu"], skills: ["speak"],
    title: ["Онлайн-репетиторство для детей из детских домов", "Online tutoring for kids in orphanages", "Mehribonlik uylaridagi bolalar uchun onlayn repetitorlik"],
    hook: ["Организовал 15 волонтёров, которые еженедельно учат детей из Mehribonlik", "Organised 15 volunteers tutoring orphanage kids weekly", "Har hafta mehribonlik uyi bolalariga dars beradigan 15 ta volontyorni tashkil qildi"],
    steps: [["Свяжись с учреждением или НКО-партнёром", "Contact the institution or a partner NGO", "Muassasa yoki hamkor NNT bilan bogʻlanish"], ["Набери и обучи волонтёров, составь расписание", "Recruit and brief volunteers, set a schedule", "Volontyorlarni yigʻish va yoʻl-yoʻriq berish, jadval tuzish"], ["Отслеживай оценки детей и часы волонтёров", "Track kids' grades and volunteer hours", "Bolalarning baholari va volontyor soatlarini kuzatish"]],
    outcome: ["Сотни часов занятий и рост оценок", "Hundreds of tutoring hours and better grades", "Yuzlab dars soatlari va yaxshilangan baholar"], difficulty: 1, weeks: 10 },
];

const CITY: Record<string, T2> = { tashkent: ["Ташкента", "Tashkent", "Toshkent"], samarkand: ["Самарканда", "Samarkand", "Samarqand"], other: ["твоего города", "your city", "shahring"] };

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

/** Local generator: scores every template against the answers and fills it in. */
export function localIdeas(answers: NicheState["answers"], profile: StudentProfile | null, unis: University[], l: Locale, city = "tashkent"): NicheIdea[] {
  const fields = asArr(answers.field);
  if (!fields.length) fields.push(...studentFields(profile, null));
  const problems = asArr(answers.problem);
  const skills = asArr(answers.skills);
  const type = asArr(answers.type)[0];
  const hours = Number(asArr(answers.hours)[0] ?? 6);
  const story = String(answers.story ?? "").toLowerCase();
  const scored = BANK.map((t) => {
    let s = 0;
    s += t.fields.filter((f) => fields.includes(f)).length * 5;
    s += (t.problems ?? []).filter((p) => problems.includes(p)).length * 4;
    s += t.skills.filter((k) => skills.includes(k)).length * 2;
    if (type && t.type === type) s += 4;
    if (hours <= 3 && t.difficulty === 3) s -= 3;
    if (hours >= 10 && t.difficulty === 3) s += 1;
    if (story && tx(t.title, "ru").toLowerCase().split(/\s+/).some((w) => w.length > 5 && story.includes(w.slice(0, 5)))) s += 2;
    return { t, s };
  }).sort((a, b) => b.s - a.s);
  // Pick 3 with different formats where possible, so the student sees a real choice.
  const picked: Tpl[] = [];
  for (const { t } of scored) if (picked.length < 3 && !picked.some((p) => p.type === t.type)) picked.push(t);
  for (const { t } of scored) if (picked.length < 3 && !picked.includes(t)) picked.push(t);
  // Their preferred format goes first.
  picked.sort((a, b) => (a.type === type ? -1 : b.type === type ? 1 : 0));
  const cityName = CITY[city] ?? CITY.other;
  const prob = PROBLEMS.find((p) => p.id === problems[0]);
  const fill = (s: string) => s.replace("{city}", tx(cityName, l)).replace("{problem}", prob ? tx(prob.short, l) : l === "ru" ? "проблема твоего города" : l === "uz" ? "shahringdagi muammo" : "your city's problem");
  const uniNames = unis.slice(0, 2).map((u) => u.name.replace(/ \(.*\)/, "")).join(l === "ru" ? " и " : l === "uz" ? " va " : " and ");
  const major = majorNames(profile, l).toLowerCase() || (fields[0] ? tx(FIELDS.find((f) => f.id === fields[0])!.label, l) : "");
  return picked.map((t) => ({
    id: t.id,
    title: fill(tx(t.title, l)),
    type: t.type,
    hook: fill(tx(t.hook, l)),
    why: l === "ru"
      ? `Совпадает с тем, что ты выбрал: ${[...t.fields.filter((f) => fields.includes(f)).map((f) => tx(FIELDS.find((x) => x.id === f)!.label, l).toLowerCase()), ...t.skills.filter((k) => skills.includes(k)).map((k) => tx(SKILLS.find((x) => x.id === k)!.label, l).toLowerCase())].slice(0, 3).join(", ") || "твои интересы"}. ${t.difficulty === 3 ? "Амбициозно, но именно такие проекты выделяются." : "Реально успеть за пару месяцев параллельно с учёбой."}`
      : l === "uz" ? `Tanlaganlaringga mos: ${[...t.fields.filter((f) => fields.includes(f)).map((f) => tx(FIELDS.find((x) => x.id === f)!.label, l).toLowerCase()), ...t.skills.filter((k) => skills.includes(k)).map((k) => tx(SKILLS.find((x) => x.id === k)!.label, l).toLowerCase())].slice(0, 3).join(", ") || "qiziqishlaring"}. ${t.difficulty === 3 ? "Oson emas, lekin aynan shunday loyihalar ajralib turadi." : "Maktab bilan birga bir-ikki oyda bajarsa boʻladi."}` : `Matches what you picked: ${[...t.fields.filter((f) => fields.includes(f)).map((f) => tx(FIELDS.find((x) => x.id === f)!.label, l).toLowerCase()), ...t.skills.filter((k) => skills.includes(k)).map((k) => tx(SKILLS.find((x) => x.id === k)!.label, l).toLowerCase())].slice(0, 3).join(", ") || "your interests"}. ${t.difficulty === 3 ? "Ambitious, but that's what stands out." : "Doable in a couple of months alongside school."}`,
    uniFit: l === "ru"
      ? `${uniNames ? `${uniNames} ищут` : "Топ-вузы ищут"} не «всего понемногу», а глубину. Проект показывает, что ${major ? `интерес к ${major}` : "твой интерес"} у тебя настоящий и приносит результат вне школы.`
      : l === "uz" ? `${uniNames ? `${uniNames}` : "Top universitetlar"} hamma narsadan oz-ozdan emas, bitta sohada chuqurlikni qidiradi. Bu sening ${major ? `${major}ga qiziqishing` : "qiziqishing"} haqiqiy ekanini va maktabdan tashqari natija berishini koʻrsatadi.` : `${uniNames ? `${uniNames} look` : "Top universities look"} for depth, not a bit of everything. This shows your ${major ? `interest in ${major}` : "interest"} is real and creates results beyond school.`,
    firstSteps: t.steps.map((x) => fill(tx(x, l))),
    outcome: fill(tx(t.outcome, l)),
    difficulty: t.difficulty,
    weeks: t.weeks,
    skills: t.skills.map((k) => tx(SKILLS.find((x) => x.id === k)!.label, l)),
  }));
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
  // The idea's own first steps go first, so the plan starts with something concrete.
  ms[0].tasks.unshift(...idea.firstSteps.slice(0, 1).map((t, j) => ({ id: `m1s${j + 1}`, title: t, minutes: 45 })));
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

// ---------- AI prompts ----------

export function ideasPrompt(answers: NicheState["answers"], profile: StudentProfile | null, unis: University[], l: Locale, city: string) {
  const lab = (q: Question, v: string | string[] | undefined) => asArr(v).map((id) => { const o = q.options?.find((x) => x.id === id); return o ? o.label[1] : id; }).join(", ");
  const A = QUESTIONS.map((q) => `- ${q.q[1]} ${q.free ? String(answers[q.id] ?? "") : lab(q, answers[q.id])}`).join("\n");
  return `You are Getin's admissions strategist. A high-school student needs a personal "niche": one deep passion project / research / initiative that makes their university application memorable (a "spike"), instead of generic SAT/IELTS that everyone has.

Student: grade ${profile?.grade ?? "?"}, from ${[city === "other" || !city ? "" : city[0].toUpperCase() + city.slice(1), profile?.country ? homeName(profile.country, "en") : ""].filter(Boolean).join(", ") || "?"}, intended major ${majorNames(profile, "en") || "undecided"}, activities: ${profile?.activities.map((a) => `${a.title} (${a.level})`).join("; ") || "none"}, target universities: ${unis.map((u) => u.name).join(", ") || "not chosen"}.
Consultation answers:
${A}
${tracksOf(profile).map((x) => `\nWhat admissions readers value in ${x.major.label.en}: ${x.track.mentor}\n`).join("")}
Propose exactly 3 DIFFERENT ideas (different formats), each realistic for a teenager in their city, specific (name real tools, datasets, local partners or competitions when you are confident they exist), measurable after ~3 months, and clearly tied to their major and story. No generic "start a club" unless it is truly specific. Do not invent statistics.

Reply in ${l === "ru" ? "Russian (informal ты)" : l === "uz" ? "Uzbek (Latin script, informal sen)" : "English"} with ONLY a JSON array of 3 objects:
{"title": string (max 70 chars), "type": "research"|"product"|"social"|"creative"|"startup", "hook": string (the one sentence an admissions officer remembers), "why": string (why it fits THIS student, 1-2 sentences, mention their answers), "uniFit": string (how it strengthens their application to their target universities/major), "firstSteps": [3 strings, concrete actions for the first 2 weeks], "outcome": string (measurable result in 3 months), "difficulty": 1|2|3, "weeks": number 6-16, "skills": [2-4 short strings]}`;
}

export function planPrompt(idea: NicheIdea, profile: StudentProfile | null, l: Locale, hours: number) {
  return `Make a week-by-week plan for a high-school student's project. They have about ${hours} hours a week alongside school.
Project: ${JSON.stringify({ title: idea.title, type: idea.type, hook: idea.hook, outcome: idea.outcome, firstSteps: idea.firstSteps })}
Student major: ${majorNames(profile, "en") || "undecided"}.
Reply in ${l === "ru" ? "Russian" : l === "uz" ? "Uzbek (Latin script)" : "English"} with ONLY a JSON array of 6-8 milestones: {"week": number, "title": string (max 40 chars), "tasks": [{"title": string (concrete action, max 90 chars), "minutes": number 15-120}] (2-3 tasks)}. Week numbers increase up to ${idea.weeks}.`;
}

export function sanitizeIdeas(raw: unknown): NicheIdea[] {
  if (!Array.isArray(raw)) return [];
  const types: ProjectType[] = ["research", "product", "social", "creative", "startup"];
  return raw.slice(0, 3).map((x, i) => {
    const o = (x ?? {}) as Record<string, unknown>;
    const arr = (v: unknown) => (Array.isArray(v) ? v.map(String).filter(Boolean) : []);
    return {
      id: `ai-${Date.now().toString(36)}-${i}`,
      title: String(o.title ?? "").slice(0, 90),
      type: types.includes(o.type as ProjectType) ? (o.type as ProjectType) : "product",
      hook: String(o.hook ?? ""),
      why: String(o.why ?? ""),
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
