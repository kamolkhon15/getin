import { matchOption, type Option } from "./pick";
import type { Locale, StudentProfile, University } from "./types";

/**
 * Fields of study. The student picks a main one from MAJORS and up to two more; each belongs to a track, and the track decides what the app does with it:
 * daily tasks, roadmap steps, admissions tests, project ideas, events and what the AI mentor talks about.
 * UK tests checked in December 2026 for 2027 entry on the Oxford, Cambridge and LSE pages.
 */
type Text = Record<Locale, string>;
const T = (ru: string, en: string, uz: string): Text => ({ ru, en, uz });

export type TrackId = "cs" | "eng" | "math" | "sci" | "med" | "econ" | "biz" | "law" | "pol" | "psy" | "eco" | "design" | "hum";
type UkTests = { oxford?: string; cambridge?: string; lse?: string; any?: string };

export interface Track {
  id: TrackId;
  /** Matching field in the niche consultation and in events. */
  niche: string;
  group: Text;
  /** What a strong application in this field shows. */
  signal: Text;
  contest: { title: Text; url?: string };
  read: Text;
  project: Text;
  /** Daily tasks and minutes. */
  tasks: [Text, number][];
  /** Ready question for the mentor. */
  ask: Text;
  uk: UkTests;
  /** Playbook for the AI mentor (never shown). */
  mentor: string;
}

const ASSESS = "College assessment";

export const TRACKS: Record<TrackId, Track> = {
  cs: {
    id: "cs", niche: "cs", group: T("IT и данные", "Computing & data", "IT va maʼlumotlar"),
    signal: T("Работающий продукт с пользователями, олимпиадное программирование и сильная математика", "A working product with real users, competitive programming and strong math", "Foydalanuvchisi bor ishlaydigan mahsulot, olimpiada dasturlash va kuchli matematika"),
    contest: { title: T("Олимпиада по информатике (путь к IOI) или регулярные раунды Codeforces", "Informatics olympiad (the road to IOI) or regular Codeforces rounds", "Informatika olimpiadasi (IOI sari yoʻl) yoki muntazam Codeforces raundlari"), url: "https://codeforces.com" },
    read: T("Пройти курс по алгоритмам и структурам данных и решить 30 задач", "Finish an algorithms and data structures course and solve 30 problems", "Algoritmlar va maʼlumotlar tuzilmalari kursini tugatish va 30 ta masala yechish"),
    project: T("Выпустить программу, бота или сайт, которым пользуются хотя бы 20 человек, код на GitHub", "Ship an app, bot or site that at least 20 people use, with the code on GitHub", "Kamida 20 kishi foydalanadigan dastur, bot yoki sayt chiqarish, kodi GitHubda"),
    tasks: [
      [T("Решить 2 задачи на алгоритмы и записать идею решения", "Solve 2 algorithm problems and write down the idea", "2 ta algoritm masalasini yechib, yechim gʻoyasini yozish"), 30],
      [T("Добавить одну функцию в свой проект и сделать commit", "Add one feature to your project and commit it", "Loyihangga bitta funksiya qoʻshib, commit qilish"), 40],
      [T("Прочитать чужой код на GitHub и выписать 3 приёма", "Read someone's code on GitHub and note 3 techniques", "GitHubda birovning kodini oʻqib, 3 ta usulni yozib olish"), 20],
      [T("Дискретная математика: 5 задач на логику или графы", "Discrete math: 5 logic or graph problems", "Diskret matematika: mantiq yoki graflardan 5 ta masala"), 30],
    ],
    ask: T("Какой IT-проект выделит меня среди других?", "Which CS project would make me stand out?", "Qaysi IT loyiha meni boshqalardan ajratib turadi?"),
    uk: { oxford: "TMUA", cambridge: "TMUA" },
    mentor: "Readers look for shipped software with users, competitive programming (IOI path, Codeforces rating), mathematical maturity and research curiosity in ML/systems. Push SAT Math 780+. Course certificates and toy apps do not count. Many US schools admit to CS separately and more selectively: suggest checking direct-to-major rules and related majors.",
  },
  eng: {
    id: "eng", niche: "eng", group: T("Инженерия", "Engineering", "Muhandislik"),
    signal: T("Собранная своими руками вещь с чертежами и замерами, физика и математика на высоком уровне", "Something you built, with drawings and measurements, plus high-level physics and math", "Chizmalari va oʻlchovlari bilan oʻz qoʻling bilan yasalgan qurilma, kuchli fizika va matematika"),
    contest: { title: T("Соревнование по робототехнике (WRO, FIRST) или олимпиада по физике", "A robotics competition (WRO, FIRST) or a physics olympiad", "Robototexnika musobaqasi (WRO, FIRST) yoki fizika olimpiadasi"), url: "https://wro-association.org" },
    read: T("Освоить CAD (например, Onshape или Fusion) и сделать модель детали", "Learn CAD (for example Onshape or Fusion) and model one part", "CAD (masalan, Onshape yoki Fusion)ni oʻrganib, bitta detal modelini yasash"),
    project: T("Собрать прототип под реальную проблему, замерить результат и описать 3 версии", "Build a prototype for a real problem, measure it and document 3 versions", "Haqiqiy muammo uchun prototip yigʻish, natijani oʻlchash va 3 ta versiyani hujjatlash"),
    tasks: [
      [T("Механика: 4 задачи с чертежом сил", "Mechanics: 4 problems with force diagrams", "Mexanika: kuchlar chizmasi bilan 4 ta masala"), 35],
      [T("Прототип: один шаг сборки или замер, фото в дневник", "Prototype: one build step or measurement, photo in the log", "Prototip: bitta yigʻish qadami yoki oʻlchov, kundalikka surat"), 40],
      [T("Разобрать, как устроен один предмет дома, и нарисовать схему", "Work out how one object at home works and sketch it", "Uydagi bitta buyum qanday ishlashini aniqlab, sxemasini chizish"), 20],
      [T("CAD: смоделировать одну деталь", "CAD: model one part", "CAD: bitta detalni modellashtirish"), 30],
    ],
    ask: T("Что собрать, чтобы профиль инженера стал сильнее?", "What should I build to strengthen my engineering profile?", "Muhandislik profilimni kuchaytirish uchun nima yasay?"),
    uk: { oxford: "ESAT", cambridge: "ESAT" },
    mentor: "Readers look for hands-on builds with documented iterations and measurements, physics and calculus depth, robotics (WRO, FIRST) or the physics olympiad. AP Physics C and Calculus BC help. MIT accepts a maker portfolio. Ask what they have physically built and what failed.",
  },
  math: {
    id: "math", niche: "math", group: T("Математика и физика", "Math & physics", "Matematika va fizika"),
    signal: T("Олимпиады, самостоятельные доказательства и вопросы глубже школьной программы", "Olympiads, proofs of your own and questions beyond the school syllabus", "Olimpiadalar, mustaqil isbotlar va maktab dasturidan chuqurroq savollar"),
    contest: { title: T("Олимпиада по математике или физике: выйти на следующий этап", "Math or physics olympiad: reach the next stage", "Matematika yoki fizika olimpiadasi: keyingi bosqichga chiqish"), url: "https://www.imo-official.org" },
    read: T("Прочитать книгу по решению задач (например, Пойа «Как решать задачу») и разобрать 10 задач", "Read a problem-solving book (for example Pólya's How to Solve It) and work through 10 problems", "Masala yechish haqida kitob oʻqish (masalan, Poyaning How to Solve It) va 10 ta masalani tahlil qilish"),
    project: T("Написать разбор одной красивой задачи или модели на 5–8 страниц", "Write a 5–8 page exploration of one beautiful problem or model", "Bitta chiroyli masala yoki model haqida 5–8 betlik tahlil yozish"),
    tasks: [
      [T("Одна олимпиадная задача: 30 минут без подсказок", "One olympiad problem: 30 minutes without hints", "Bitta olimpiada masalasi: 30 daqiqa yordamsiz"), 30],
      [T("Записать полное доказательство одной теоремы своими словами", "Write out a full proof of one theorem in your own words", "Bitta teoremaning toʻliq isbotini oʻz soʻzing bilan yozish"), 30],
      [T("Посмотреть лекцию по теме выше школьной и сделать конспект", "Watch a lecture beyond the school syllabus and take notes", "Maktab dasturidan yuqori mavzuda maʼruza koʻrib, konspekt qilish"), 35],
      [T("Объяснить сложную идею другу за 5 минут", "Explain a hard idea to a friend in 5 minutes", "Murakkab gʻoyani doʻstingga 5 daqiqada tushuntirish"), 15],
    ],
    ask: T("Как показать глубину в математике и физике без медалей?", "How do I show depth in math and physics without medals?", "Medallarsiz matematika va fizikada chuqurlikni qanday koʻrsataman?"),
    uk: { oxford: "TMUA", cambridge: "TMUA" },
    mentor: "Readers look for olympiad results, proof-writing, selective math camps (PROMYS, Ross, Mathcamp) and independent exploration. Cambridge maths offers include STEP. Depth and original thinking beat breadth; discuss problems, not resumes.",
  },
  sci: {
    id: "sci", niche: "bio", group: T("Естественные науки", "Natural sciences", "Tabiiy fanlar"),
    signal: T("Свой эксперимент с данными, олимпиада по биологии или химии, интерес к исследованиям", "Your own experiment with data, a biology or chemistry olympiad, a taste for research", "Maʼlumotlari bor oʻz tajribang, biologiya yoki kimyo olimpiadasi, tadqiqotga qiziqish"),
    contest: { title: T("Олимпиада по биологии или химии: выйти на следующий этап", "Biology or chemistry olympiad: reach the next stage", "Biologiya yoki kimyo olimpiadasi: keyingi bosqichga chiqish"), url: "https://www.ibo-info.org" },
    read: T("Разобрать 5 научных обзоров по одной теме и собрать таблицу выводов", "Work through 5 review papers on one topic and tabulate the findings", "Bitta mavzuda 5 ta ilmiy sharhni oʻqib, xulosalar jadvalini tuzish"),
    project: T("Провести безопасный эксперимент или анализ открытых данных и написать отчёт", "Run a safe experiment or analyse open data and write a report", "Xavfsiz tajriba yoki ochiq maʼlumotlar tahlilini oʻtkazib, hisobot yozish"),
    tasks: [
      [T("Прочитать аннотацию научной статьи и выписать вопрос, метод, вывод", "Read a paper's abstract and note the question, method and finding", "Ilmiy maqola annotatsiyasini oʻqib, savol, usul va xulosani yozish"), 20],
      [T("Олимпиада по биологии или химии: 5 задач прошлых лет", "Biology or chemistry olympiad: 5 past questions", "Biologiya yoki kimyo olimpiadasi: oʻtgan yillardan 5 ta savol"), 35],
      [T("Эксперимент: записать гипотезу, переменные и способ измерения", "Experiment: write the hypothesis, variables and how you'll measure", "Tajriba: gipoteza, oʻzgaruvchilar va oʻlchash usulini yozish"), 25],
      [T("Нарисовать схему одного процесса по памяти и проверить", "Draw one process from memory and check it", "Bitta jarayon sxemasini xotiradan chizib, tekshirish"), 20],
    ],
    ask: T("Какое исследование я могу сделать без лаборатории?", "What research can I do without a lab?", "Laboratoriyasiz qanday tadqiqot qila olaman?"),
    uk: { cambridge: "ESAT" },
    mentor: "Readers look for research (even with open data or simple experiments), biology/chemistry olympiads and scientific reading. Suggest cold-emailing local university labs, open datasets, reproducible reports. Never propose unsafe experiments at home.",
  },
  med: {
    id: "med", niche: "bio", group: T("Медицина и здоровье", "Medicine & health", "Tibbiyot va salomatlik"),
    signal: T("Регулярная помощь людям, понимание профессии изнутри и сильные биология с химией", "Regular service to people, a real view of the profession, strong biology and chemistry", "Odamlarga muntazam yordam, kasbni ichidan bilish, kuchli biologiya va kimyo"),
    contest: { title: T("Олимпиада по биологии или химии: выйти на следующий этап", "Biology or chemistry olympiad: reach the next stage", "Biologiya yoki kimyo olimpiadasi: keyingi bosqichga chiqish"), url: "https://www.ibo-info.org" },
    read: T("Сравнить пути в медицину в 3 странах: сроки, экзамены, цена, признание диплома дома", "Compare routes into medicine in 3 countries: length, exams, cost, recognition at home", "3 mamlakatda shifokor boʻlish yoʻlini solishtirish: muddat, imtihon, narx, diplomning tan olinishi"),
    project: T("Проект о здоровье с результатом в цифрах, например школа первой помощи для 30 человек", "A health project with numbers, for example first-aid training for 30 people", "Raqamli natijasi bor salomatlik loyihasi, masalan 30 kishiga birinchi yordam darsi"),
    tasks: [
      [T("Анатомия или физиология: одна система органов, схема по памяти", "Anatomy or physiology: one organ system, diagram from memory", "Anatomiya yoki fiziologiya: bitta aʼzolar tizimi, xotiradan sxema"), 30],
      [T("Медицинская этика: разобрать один случай, доводы за и против", "Medical ethics: work through one case, arguments for and against", "Tibbiy etika: bitta holatni tahlil qilish, yoqlovchi va qarshi dalillar"), 20],
      [T("Биология и химия: 5 олимпиадных или экзаменационных задач", "Biology and chemistry: 5 olympiad or exam problems", "Biologiya va kimyo: 5 ta olimpiada yoki imtihon masalasi"), 35],
      [T("Найти место, где можно регулярно волонтёрить с пациентами или пожилыми", "Find a place to volunteer regularly with patients or older people", "Bemorlar yoki keksalar bilan muntazam volontyorlik qilish joyini topish"), 25],
    ],
    ask: T("В какой стране мне реальнее стать врачом?", "In which country is medicine realistic for me?", "Qaysi mamlakatda shifokor boʻlishim realroq?"),
    uk: { any: "UCAT" },
    mentor: "Be candid: US medicine is graduate-only and nearly closed to internationals; UK medicine is a 15 October UCAS deadline, UCAT, interviews, few and costly international places; Italy, Hungary, Czechia and others teach medicine in English. Always check recognition of the degree in the student's home country. Value sustained service, ethics and biology/chemistry depth.",
  },
  econ: {
    id: "econ", niche: "econ", group: T("Экономика и бизнес", "Economics & business", "Iqtisodiyot va biznes"),
    signal: T("Своё исследование на данных, олимпиада по экономике и сильная математика", "Your own data study, an economics olympiad and strong math", "Maʼlumotlarga asoslangan oʻz tadqiqoting, iqtisodiyot olimpiadasi va kuchli matematika"),
    contest: { title: T("Олимпиада по экономике (путь к IEO) или эссе John Locke по экономике", "Economics olympiad (the road to IEO) or the John Locke economics essay", "Iqtisodiyot olimpiadasi (IEO sari yoʻl) yoki John Locke iqtisodiyot essesi"), url: "https://ecolymp.org" },
    read: T("Прочитать «Фрикономику» или «Экономику бедных» и написать, с чем ты не согласен", "Read Freakonomics or Poor Economics and write what you disagree with", "Freakonomics yoki Poor Economics kitobini oʻqib, nimaga qoʻshilmasligingni yozish"),
    project: T("Исследование на данных: цены, работа или торговля в твоём городе, график и выводы на 5 страниц", "A data study of prices, jobs or trade in your city: charts and 5 pages of findings", "Shahringdagi narx, ish yoki savdo boʻyicha maʼlumotli tadqiqot: grafik va 5 betlik xulosa"),
    tasks: [
      [T("Микроэкономика: спрос и предложение, 5 задач с графиком", "Microeconomics: supply and demand, 5 problems with graphs", "Mikroiqtisodiyot: talab va taklif, grafikli 5 ta masala"), 30],
      [T("Одна новость об экономике: кто выиграл, кто проиграл и почему, 100 слов", "One economic news story: who gains, who loses and why, in 100 words", "Bitta iqtisodiy yangilik: kim yutdi, kim yutqazdi va nega, 100 soʻz"), 20],
      [T("Скачать ряд данных World Bank о своей стране и построить график", "Download a World Bank series on your country and chart it", "World Bankdan mamlakating haqida maʼlumot yuklab, grafik chizish"), 35],
      [T("Макроэкономика: объяснить инфляцию или курс валют другу за 3 минуты", "Macroeconomics: explain inflation or exchange rates to a friend in 3 minutes", "Makroiqtisodiyot: inflyatsiya yoki valyuta kursini doʻstingga 3 daqiqada tushuntirish"), 15],
    ],
    ask: T("Как усилить мой профиль на экономику?", "How do I strengthen my economics profile?", "Iqtisodiyot uchun profilimni qanday kuchaytiraman?"),
    uk: { oxford: "TARA", cambridge: "TMUA", lse: "TMUA" },
    mentor: "Readers look for quantitative ability (calculus, statistics, SAT Math 760+), an original data project on a local economic question, IEO path, John Locke essay and genuine economic reasoning. Economics is not business: at LSE, Cambridge or Chicago the course is mathematical. Suggest World Bank/IMF/national statistics data, development and trade questions from their own country. LSE requires TMUA for BSc Economics (2027 entry); Oxford E&M and PPE use TARA; Cambridge Economics uses TMUA.",
  },
  biz: {
    id: "biz", niche: "econ", group: T("Экономика и бизнес", "Economics & business", "Iqtisodiyot va biznes"),
    signal: T("Реальные продажи или команда с цифрами: клиенты, выручка, чему ты научился", "Real sales or a team with numbers: customers, revenue, what you learned", "Raqamlari bor haqiqiy savdo yoki jamoa: mijozlar, daromad, nimani oʻrganding"),
    contest: { title: T("Wharton Global High School Investment Competition: собрать команду 4–6 человек и найти учителя-куратора", "Wharton Global High School Investment Competition: build a team of 4–6 and find a teacher advisor", "Wharton Global High School Investment Competition: 4–6 kishilik jamoa yigʻish va oʻqituvchi-maslahatchi topish"), url: "https://globalyouth.wharton.upenn.edu/competitions/investment-competition/" },
    read: T("Разобрать годовой отчёт одной компании: на чём она зарабатывает и что ей мешает", "Take apart one company's annual report: how it earns and what holds it back", "Bitta kompaniyaning yillik hisobotini tahlil qilish: nimadan daromad oladi va nima xalaqit beradi"),
    project: T("Запустить маленький бизнес или школьную ярмарку и вести учёт выручки и расходов", "Start a small business or school fair and keep the books", "Kichik biznes yoki maktab yarmarkasini boshlab, daromad va xarajat hisobini yuritish"),
    tasks: [
      [T("Поговорить с одним предпринимателем рядом: 5 вопросов о деньгах и клиентах", "Talk to one local business owner: 5 questions about money and customers", "Atrofingdagi bitta tadbirkor bilan suhbat: pul va mijozlar haqida 5 ta savol"), 30],
      [T("Посчитать экономику одной идеи: цена, себестоимость, точка безубыточности", "Work out one idea's economics: price, cost, break-even", "Bitta gʻoya iqtisodini hisoblash: narx, tannarx, zararsizlik nuqtasi"), 25],
      [T("Разобрать один бизнес-кейс: проблема, 3 решения, твой выбор", "Work through one business case: problem, 3 options, your choice", "Bitta biznes keysni tahlil qilish: muammo, 3 yechim, sening tanloving"), 30],
      [T("Таблица: внести доходы и расходы своего проекта или семьи за неделю", "Spreadsheet: log a week of income and costs for your project or family", "Jadval: loyihang yoki oilangning bir haftalik daromad va xarajatini kiritish"), 15],
    ],
    ask: T("Какой бизнес-проект показать приёмной комиссии?", "Which business project would impress admissions?", "Qabul komissiyasiga qaysi biznes loyihani koʻrsatay?"),
    uk: { oxford: "TARA" },
    mentor: "Readers look for real ventures with numbers (customers, revenue, retention), leadership and quantitative skills, not a 'startup idea'. The Wharton Global High School Investment Competition is free, teams of 4-6 students in grades 9-12 plus a teacher advisor; registration ran 10 Aug - 11 Sep in the 2026-27 season. Many US universities have no undergraduate business school: suggest economics there.",
  },
  law: {
    id: "law", niche: "law", group: T("Право и политика", "Law & politics", "Huquq va siyosat"),
    signal: T("Точная аргументация: дебаты, эссе и реальная помощь людям с их правами", "Precise argument: debate, essays and real help with people's rights", "Aniq dalillash: debat, esse va odamlarga huquqlari boʻyicha haqiqiy yordam"),
    contest: { title: T("Эссе John Locke по праву или турнир по дебатам", "The John Locke law essay or a debate tournament", "John Locke huquq essesi yoki debat turniri"), url: "https://www.johnlockeinstitute.com/essay-competition" },
    read: T("Прочитать 3 судебных решения и выписать факт, вопрос, решение и довод", "Read 3 court judgments and note facts, question, ruling and reasoning", "3 ta sud qarorini oʻqib, fakt, savol, qaror va asosni yozish"),
    project: T("Памятка о правах школьников или потребителей простым языком, проверенная юристом", "A plain-language guide to students' or consumers' rights, checked by a lawyer", "Oʻquvchilar yoki isteʼmolchilar huquqi haqida sodda tilda, yurist tekshirgan qoʻllanma"),
    tasks: [
      [T("Одно дело: факт, правовой вопрос, решение, своё мнение", "One case: facts, legal question, ruling, your view", "Bitta ish: fakt, huquqiy savol, qaror, oʻz fikring"), 30],
      [T("Защитить позицию, с которой ты не согласен, 200 слов", "Defend a position you disagree with in 200 words", "Oʻzing qoʻshilmaydigan fikrni 200 soʻzda himoya qilish"), 25],
      [T("Критическое чтение: найти слабое место в аргументе колонки", "Critical reading: find the weak point in an opinion piece", "Tanqidiy oʻqish: maqoladagi dalilning zaif joyini topish"), 20],
      [T("Дебаты: 3 довода и 3 ответа на одну тему", "Debate: 3 arguments and 3 rebuttals on one motion", "Debat: bitta mavzuga 3 dalil va 3 raddiya"), 25],
    ],
    ask: T("Где изучать право, чтобы диплом работал у меня дома?", "Where should I study law so the degree works at home?", "Diplomim vatanimda ham ishlashi uchun huquqni qayerda oʻqiy?"),
    uk: { any: "LNAT" },
    mentor: "Be candid: law degrees are tied to a jurisdiction, and in the US law is graduate-only (JD). Ask where they want to practise and tell them to check recognition at home. UK law uses LNAT at Oxford, Cambridge, UCL, LSE and others. Value argument, close reading, debate, moot court and legal-literacy projects. Do not give legal advice.",
  },
  pol: {
    id: "pol", niche: "law", group: T("Право и политика", "Law & politics", "Huquq va siyosat"),
    signal: T("Позиция, подкреплённая фактами: исследования, MUN в серьёзной роли, местные инициативы", "Views backed by evidence: research, a serious MUN role, local initiatives", "Faktlarga tayangan fikr: tadqiqot, MUNda jiddiy rol, mahalliy tashabbuslar"),
    contest: { title: T("Эссе John Locke по политике или роль председателя на MUN", "The John Locke politics essay or a chair role at an MUN", "John Locke siyosat essesi yoki MUNda rais roli"), url: "https://www.johnlockeinstitute.com/essay-competition" },
    read: T("Прочитать «Почему одни страны богатые, а другие бедные» и применить идею к своему региону", "Read Why Nations Fail and test its idea on your region", "Why Nations Fail kitobini oʻqib, gʻoyasini oʻz mintaqangga qoʻllash"),
    project: T("Опрос или разбор одной политики в твоём городе: данные, интервью, рекомендации", "A survey or review of one policy in your city: data, interviews, recommendations", "Shahringdagi bitta siyosat boʻyicha soʻrov yoki tahlil: maʼlumot, suhbat, tavsiyalar"),
    tasks: [
      [T("Одно событие в двух источниках из разных стран: чем отличаются рассказы", "One event in two sources from different countries: how the stories differ", "Bitta voqea ikki mamlakat manbasida: hikoyalar nimasi bilan farq qiladi"), 25],
      [T("Policy brief: проблема, 2 варианта, рекомендация на полстраницы", "Policy brief: problem, 2 options, a recommendation in half a page", "Policy brief: muammo, 2 variant, yarim betlik tavsiya"), 30],
      [T("Прочитать главу по политике или истории и сформулировать спорный вопрос", "Read a politics or history chapter and frame a contested question", "Siyosat yoki tarixdan bob oʻqib, bahsli savol tuzish"), 30],
      [T("Речь на 2 минуты по теме MUN: записать и переслушать", "A 2-minute speech on an MUN topic: record it and listen back", "MUN mavzusida 2 daqiqalik nutq: yozib olib, qayta tinglash"), 15],
    ],
    ask: T("Как показать интерес к политике не только через MUN?", "How do I show interest in politics beyond MUN?", "Siyosatga qiziqishimni MUNdan tashqari qanday koʻrsataman?"),
    uk: { oxford: "TARA", cambridge: ASSESS },
    mentor: "Readers look for evidence-based thinking, writing, languages and local civic action; ordinary MUN attendance is common, chairing or founding counts more. Suggest policy briefs, surveys, John Locke essay, regional expertise (Central Asia is a rare angle). Stay neutral on political disputes and mind the student's safety when a topic is sensitive in their country.",
  },
  psy: {
    id: "psy", niche: "psy", group: T("Психология и образование", "Psychology & education", "Psixologiya va taʼlim"),
    signal: T("Опрос или эксперимент с честной статистикой и долгая работа с людьми", "A survey or experiment with honest statistics and long-term work with people", "Halol statistikali soʻrov yoki tajriba va odamlar bilan uzoq muddatli ish"),
    contest: { title: T("Эссе John Locke по психологии или научная конференция школьников", "The John Locke psychology essay or a school research conference", "John Locke psixologiya essesi yoki oʻquvchilar ilmiy konferensiyasi"), url: "https://www.johnlockeinstitute.com/essay-competition" },
    read: T("Прочитать «Думай медленно… решай быстро» и проверить одну идею, повторялся ли опыт", "Read Thinking, Fast and Slow and check whether one finding was replicated", "Thinking, Fast and Slow kitobini oʻqib, bitta tajriba takrorlanganini tekshirish"),
    project: T("Анонимный опрос 50+ человек с согласием участников, анализ и выводы для школы", "An anonymous survey of 50+ people with consent, analysis and findings for your school", "50+ kishidan roziligi bilan anonim soʻrov, tahlil va maktab uchun xulosalar"),
    tasks: [
      [T("Один психологический эксперимент: гипотеза, метод, слабое место", "One psychology experiment: hypothesis, method, weak point", "Bitta psixologik tajriba: gipoteza, usul, zaif joyi"), 25],
      [T("Статистика: среднее, разброс, корреляция, 5 задач", "Statistics: mean, spread, correlation, 5 problems", "Statistika: oʻrtacha, tarqoqlik, korrelyatsiya, 5 ta masala"), 30],
      [T("Провести 30-минутный урок для младшего и записать, что сработало", "Teach a younger student for 30 minutes and note what worked", "Kichikroq oʻquvchiga 30 daqiqa dars berib, nima ish berganini yozish"), 40],
      [T("Составить 5 нейтральных вопросов для опроса без подсказок в ответе", "Write 5 neutral survey questions that don't lead the answer", "Javobga undamaydigan 5 ta xolis soʻrov savoli tuzish"), 20],
    ],
    ask: T("Какое исследование по психологии я могу провести в школе?", "What psychology study can I run at school?", "Maktabda qanday psixologik tadqiqot oʻtkaza olaman?"),
    uk: { oxford: "TARA", cambridge: ASSESS },
    mentor: "Readers look for research method (consent, sampling, statistics), sustained mentoring or teaching with measured results, and scientific rather than pop psychology. Psychology is a science with statistics. Student projects must not diagnose or counsel peers.",
  },
  eco: {
    id: "eco", niche: "eco", group: T("Экология и география", "Environment & geography", "Ekologiya va geografiya"),
    signal: T("Измеримая польза для своего места: данные, карта, изменённое решение", "Measured impact on your own place: data, a map, a changed decision", "Oʻz joyingga oʻlchanadigan foyda: maʼlumot, xarita, oʻzgargan qaror"),
    contest: { title: T("Олимпиада по географии или экологии либо конкурс экопроектов", "A geography or environment olympiad, or a green project contest", "Geografiya yoki ekologiya olimpiadasi yoxud ekoloyihalar tanlovi"), url: "https://www.geoolympiad.org" },
    read: T("Прочитать краткий доклад IPCC для политиков и выписать выводы о своём регионе", "Read an IPCC summary for policymakers and note what it says about your region", "IPCC qisqacha hisobotini oʻqib, mintaqang haqidagi xulosalarni yozish"),
    project: T("Собрать данные о воздухе, воде или мусоре рядом, сделать карту и показать её тем, кто решает", "Collect air, water or waste data nearby, map it and show it to decision-makers", "Yaqin atrofdagi havo, suv yoki chiqindi maʼlumotini yigʻib, xarita qilish va qaror qiluvchilarga koʻrsatish"),
    tasks: [
      [T("Замерить одну вещь рядом (мусор, вода, деревья) и записать цифру", "Measure one thing nearby (waste, water, trees) and log the number", "Atrofdagi bitta narsani oʻlchash (chiqindi, suv, daraxt) va raqamini yozish"), 25],
      [T("Открытые данные: график качества воздуха или температуры в твоём городе", "Open data: chart your city's air quality or temperature", "Ochiq maʼlumot: shahringda havo sifati yoki harorat grafigi"), 30],
      [T("Карта: нанести 10 точек своей проблемы в Google My Maps или QGIS", "Map: plot 10 points of your problem in Google My Maps or QGIS", "Xarita: muammongning 10 ta nuqtasini Google My Maps yoki QGISda belgilash"), 30],
      [T("Один случай из экологии: причина, кто страдает, 2 решения и их цена", "One environmental case: cause, who suffers, 2 fixes and their cost", "Bitta ekologik holat: sabab, kim zarar koʻradi, 2 yechim va narxi"), 20],
    ],
    ask: T("Какой экопроект в моём городе даст измеримый результат?", "Which green project in my city would show measurable results?", "Shahrimdagi qaysi ekoloyiha oʻlchanadigan natija beradi?"),
    uk: {},
    mentor: "Readers look for measured local impact, data and mapping skills (GIS), fieldwork and policy awareness. One-day clean-ups count little. Regional angles (Aral Sea, water, air quality, deserts) are distinctive when they fit where the student actually lives.",
  },
  design: {
    id: "design", niche: "art", group: T("Дизайн и искусство", "Design & arts", "Dizayn va sanʼat"),
    signal: T("Портфолио, где виден ход мысли: эскизы, версии, готовые работы", "A portfolio that shows your thinking: sketches, versions, finished work", "Fikrlash jarayoni koʻrinadigan portfolio: eskizlar, versiyalar, tayyor ishlar"),
    contest: { title: T("Выставка, фестиваль или конкурс: показать одну законченную работу", "An exhibition, festival or contest: show one finished piece", "Koʻrgazma, festival yoki tanlov: bitta tugallangan ishni koʻrsatish") },
    read: T("Выписать требования к портфолио каждого вуза: число работ, формат, срок", "List each university's portfolio rules: number of pieces, format, deadline", "Har bir universitetning portfolio talabini yozish: ishlar soni, format, muddat"),
    project: T("Собрать портфолио: 10–15 работ, 2 проекта показать от эскиза до результата", "Build a portfolio: 10–15 pieces, with 2 projects shown from sketch to result", "Portfolio yigʻish: 10–15 ta ish, 2 ta loyiha eskizdan natijagacha"),
    tasks: [
      [T("Наблюдение: 5 быстрых набросков или записей с натуры", "Observation: 5 quick sketches or recordings from life", "Kuzatuv: hayotdan 5 ta tez eskiz yoki yozuv"), 25],
      [T("Портфолио: довести одну работу на шаг вперёд и снять процесс", "Portfolio: move one piece a step forward and photograph the process", "Portfolio: bitta ishni bir qadam oldinga siljitib, jarayonni suratga olish"), 45],
      [T("Разобрать работу автора, который нравится: приём, смысл, что взять себе", "Study a piece by someone you admire: technique, meaning, what to borrow", "Yoqtirgan ijodkoring ishini tahlil qilish: usul, maʼno, nimani olish mumkin"), 20],
      [T("Подписать одну работу: идея, материал, твоя роль, 80 слов", "Caption one piece: idea, medium, your role, 80 words", "Bitta ishga izoh yozish: gʻoya, material, sening roling, 80 soʻz"), 15],
    ],
    ask: T("Чего не хватает моему портфолио?", "What is my portfolio missing?", "Portfoliomga nima yetishmayapti?"),
    uk: { cambridge: ASSESS },
    mentor: "The portfolio, audition or reel usually matters more than the SAT. Requirements differ by school (number of pieces, format, sometimes earlier deadlines): tell them to check each page. Readers want process, observation and a personal voice, not polished copies. Help curate and caption; never create portfolio work for them.",
  },
  hum: {
    id: "hum", niche: "art", group: T("Гуманитарные науки, языки и медиа", "Humanities, languages & media", "Gumanitar fanlar, tillar va media"),
    signal: T("Собственный голос: публикации, исследования источников, переводы", "A voice of your own: published writing, work with sources, translations", "Oʻz ovozing: nashrlar, manbalar bilan ish, tarjimalar"),
    contest: { title: T("Эссе John Locke по истории или философии либо литературный конкурс", "The John Locke history or philosophy essay, or a writing contest", "John Locke tarix yoki falsafa essesi yoxud adabiy tanlov"), url: "https://www.johnlockeinstitute.com/essay-competition" },
    read: T("Прочитать 2 книги с противоположными взглядами на одну тему и сравнить", "Read 2 books that disagree on one topic and compare them", "Bitta mavzuda qarama-qarshi fikrli 2 ta kitobni oʻqib, solishtirish"),
    project: T("Серия из 5 материалов: статьи, подкаст, устные истории или переводы о своём городе", "A series of 5 pieces: articles, podcast, oral histories or translations about your city", "5 ta material turkumi: maqola, podkast, ogʻzaki tarix yoki shahring haqida tarjimalar"),
    tasks: [
      [T("Близкое чтение: один абзац, 5 наблюдений о языке", "Close reading: one paragraph, 5 observations on language", "Diqqat bilan oʻqish: bitta abzas, til haqida 5 ta kuzatuv"), 25],
      [T("Написать 200 слов для своей статьи, подкаста или рассказа", "Write 200 words of your article, podcast or story", "Maqolang, podkasting yoki hikoyang uchun 200 soʻz yozish"), 30],
      [T("Первоисточник: кто написал, для кого и о чём умолчал", "Primary source: who wrote it, for whom and what it leaves out", "Birlamchi manba: kim yozgan, kim uchun va nimani aytmagan"), 25],
      [T("Взять интервью у старшего родственника и записать одну историю", "Interview an older relative and write down one story", "Katta yoshli qarindoshingdan suhbat olib, bitta hikoyani yozish"), 35],
    ],
    ask: T("Как показать силу в гуманитарных науках?", "How do I show strength in the humanities?", "Gumanitar fanlardagi kuchimni qanday koʻrsataman?"),
    uk: { cambridge: ASSESS },
    mentor: "Readers look for original writing, close reading, languages, archives and oral history, publications and a distinct voice. Fewer international applicants choose humanities, so a genuine humanities profile stands out. Use their languages and local sources as an advantage.",
  },
};

export interface Major extends Option { track: TrackId | null; uk?: UkTests }
const M = (id: string, track: TrackId, ru: string, en: string, uz: string, also = "", uk?: UkTests): Major => ({ id, track, label: T(ru, en, uz), also, ...(uk ? { uk } : {}) });
const PHYS: UkTests = { oxford: "ESAT", cambridge: "ESAT" };
const NO: UkTests = {};

export const UNDECIDED = "undecided";
export const MAJORS: Major[] = [
  { id: UNDECIDED, track: null, label: T("Ещё не решил, помоги выбрать", "Not decided yet, help me choose", "Hali tanlamadim, yordam ber"), also: "не знаю незнаю dont know bilmayman другое" },
  M("cs", "cs", "Информатика и программирование", "Computer Science", "Informatika va dasturlash", "it айти cs программист software developer разработка dasturchi"),
  M("ai", "cs", "Искусственный интеллект", "Artificial Intelligence", "Sunʼiy intellekt", "ии ai ml машинное обучение нейросети machine learning"),
  M("data", "cs", "Наука о данных", "Data Science", "Maʼlumotlar ilmi", "данные аналитика data analytics", { cambridge: "TMUA", lse: "TMUA*" }),
  M("cyber", "cs", "Кибербезопасность", "Cybersecurity", "Kiberxavfsizlik", "хакер security безопасность xavfsizlik"),
  M("games", "cs", "Разработка игр", "Game Development", "Oʻyin yaratish", "геймдев gamedev игры"),
  M("mech", "eng", "Машиностроение", "Mechanical Engineering", "Mashinasozlik", "инженер механика engineering инженерия muhandis"),
  M("ee", "eng", "Электротехника и электроника", "Electrical Engineering", "Elektrotexnika va elektronika", "электрик схемы"),
  M("robotics", "eng", "Робототехника", "Robotics", "Robototexnika", "роботы мехатроника"),
  M("civil", "eng", "Строительство", "Civil Engineering", "Qurilish muhandisligi", "строитель инженер строитель"),
  M("chemeng", "eng", "Химическая инженерия", "Chemical Engineering", "Kimyo muhandisligi", "нефть газ химтехнология petroleum"),
  M("aero", "eng", "Авиация и космос", "Aerospace Engineering", "Aviatsiya va kosmos", "самолеты ракеты космонавтика пилот"),
  M("biomedeng", "eng", "Биомедицинская инженерия", "Biomedical Engineering", "Biotibbiyot muhandisligi", "биоинженерия"),
  M("industrial", "eng", "Промышленная инженерия и логистика", "Industrial Engineering & Logistics", "Sanoat muhandisligi va logistika", "supply chain производство"),
  M("maths", "math", "Математика", "Mathematics", "Matematika", "math алгебра"),
  M("stats", "math", "Статистика", "Statistics", "Statistika", "вероятность", { oxford: "TMUA", cambridge: "TMUA" }),
  M("actuarial", "math", "Актуарная математика", "Actuarial Science", "Aktuar matematika", "страхование", { lse: "TMUA*" }),
  M("physics", "math", "Физика", "Physics", "Fizika", "физик", PHYS),
  M("astro", "math", "Астрономия и астрофизика", "Astronomy & Astrophysics", "Astronomiya va astrofizika", "космос звезды", PHYS),
  M("biology", "sci", "Биология", "Biology", "Biologiya", "биолог"),
  M("chemistry", "sci", "Химия", "Chemistry", "Kimyo", "химик"),
  M("biotech", "sci", "Биотехнология и генетика", "Biotechnology & Genetics", "Biotexnologiya va genetika", "гены генная инженерия"),
  M("neuro", "sci", "Нейронаука", "Neuroscience", "Neyrofan", "мозг нейробиология"),
  M("biomed", "sci", "Биомедицинские науки", "Biomedical Sciences", "Biotibbiyot fanlari", "", { oxford: "ESAT", cambridge: "ESAT" }),
  M("medicine", "med", "Медицина", "Medicine", "Tibbiyot", "врач доктор doctor shifokor лечебное дело хирург premed"),
  M("dentistry", "med", "Стоматология", "Dentistry", "Stomatologiya", "зубной стоматолог"),
  M("pharmacy", "med", "Фармация", "Pharmacy", "Farmatsiya", "фармацевт аптека", NO),
  M("nursing", "med", "Сестринское дело", "Nursing", "Hamshiralik ishi", "медсестра hamshira", NO),
  M("publichealth", "med", "Общественное здоровье", "Public Health", "Jamoat salomatligi", "здравоохранение", NO),
  M("vet", "med", "Ветеринария", "Veterinary Medicine", "Veterinariya", "ветеринар животные", { cambridge: "ESAT" }),
  M("economics", "econ", "Экономика", "Economics", "Iqtisodiyot", "экономист econ iqtisod эконом"),
  M("econometrics", "econ", "Эконометрика", "Econometrics", "Ekonometrika", "математическая экономика", { lse: "TMUA", cambridge: "TMUA" }),
  M("finance", "biz", "Финансы и банковское дело", "Finance & Banking", "Moliya va bank ishi", "финансист инвестиции банк investment"),
  M("business", "biz", "Бизнес и менеджмент", "Business & Management", "Biznes va menejment", "управление предприниматель менеджер tadbirkorlik"),
  M("marketing", "biz", "Маркетинг", "Marketing", "Marketing", "реклама smm", NO),
  M("accounting", "biz", "Бухгалтерия и аудит", "Accounting", "Buxgalteriya va audit", "бухгалтер учет", NO),
  M("entrepreneurship", "biz", "Предпринимательство", "Entrepreneurship", "Tadbirkorlik", "стартап startup бизнесмен", NO),
  M("tourism", "biz", "Туризм и гостиничное дело", "Tourism & Hospitality", "Turizm va mehmonxona ishi", "отель hotel", NO),
  M("law", "law", "Право", "Law", "Huquq", "юрист юриспруденция адвокат lawyer yurist"),
  M("politics", "pol", "Политология", "Political Science", "Siyosatshunoslik", "политика politics siyosat"),
  M("ir", "pol", "Международные отношения", "International Relations", "Xalqaro munosabatlar", "дипломат дипломатия ir diplomacy мо", { oxford: "TARA", cambridge: ASSESS }),
  M("ppe", "pol", "Философия, политика и экономика (PPE)", "Philosophy, Politics & Economics (PPE)", "Falsafa, siyosat va iqtisodiyot (PPE)", "ппэ", { oxford: "TARA" }),
  M("publicpolicy", "pol", "Государственное управление", "Public Policy & Administration", "Davlat boshqaruvi", "госуправление чиновник", NO),
  M("sociology", "pol", "Социология", "Sociology", "Sotsiologiya", "общество", { oxford: "TARA", cambridge: ASSESS }),
  M("psychology", "psy", "Психология", "Psychology", "Psixologiya", "психолог"),
  M("education", "psy", "Педагогика", "Education", "Pedagogika", "учитель преподаватель teaching oʻqituvchi образование", NO),
  M("environment", "eco", "Экология и устойчивое развитие", "Environmental Science & Sustainability", "Ekologiya va barqaror rivojlanish", "климат climate эколог природа"),
  M("geography", "eco", "География", "Geography", "Geografiya", "карты", { cambridge: ASSESS }),
  M("geology", "eco", "Геология", "Geology & Earth Science", "Geologiya", "земля горное дело", { cambridge: "ESAT" }),
  M("agriculture", "eco", "Сельское хозяйство", "Agriculture", "Qishloq xoʻjaligi", "агроном агро"),
  M("architecture", "design", "Архитектура", "Architecture", "Arxitektura", "архитектор"),
  M("designer", "design", "Дизайн", "Design", "Dizayn", "дизайнер графический ux ui интерьер graphic"),
  M("fashion", "design", "Мода", "Fashion", "Moda", "одежда", NO),
  M("fineart", "design", "Изобразительное искусство", "Fine Art", "Tasviriy sanʼat", "художник рисование", NO),
  M("film", "design", "Кино и анимация", "Film & Animation", "Kino va animatsiya", "режиссер видео", NO),
  M("music", "design", "Музыка", "Music", "Musiqa", "музыкант певец"),
  M("theatre", "design", "Театр и актёрское мастерство", "Theatre & Acting", "Teatr va aktyorlik", "актер drama", NO),
  M("journalism", "hum", "Журналистика и медиа", "Journalism & Media", "Jurnalistika va media", "журналист коммуникации communications pr", NO),
  M("history", "hum", "История", "History", "Tarix", "историк", { cambridge: ASSESS }),
  M("literature", "hum", "Литература и писательство", "Literature & Creative Writing", "Adabiyot va ijodiy yozuv", "писатель english филология"),
  M("languages", "hum", "Языки и перевод", "Languages & Translation", "Tillar va tarjima", "переводчик иняз лингвист tarjimon"),
  M("linguistics", "hum", "Лингвистика", "Linguistics", "Lingvistika", "язык"),
  M("philosophy", "hum", "Философия", "Philosophy", "Falsafa", "философ"),
];
for (const m of MAJORS) if (m.track) m.group = m.track === "biz" ? "econ" : m.track === "pol" ? "law" : m.track;

const byId = new Map(MAJORS.map((m) => [m.id, m]));
export const majorOf = (p: Pick<StudentProfile, "major"> | null | undefined) => (p?.major ? byId.get(p.major) : undefined);
/** The student's track, or null when the field is not chosen yet. */
export const trackOf = (p: Pick<StudentProfile, "major"> | null | undefined): Track | null => { const t = majorOf(p)?.track; return t ? TRACKS[t] : null; };
/** Field name for the interface; empty while the student has not decided. */
export const majorName = (p: Pick<StudentProfile, "major"> | null | undefined, l: Locale) => (p?.major === UNDECIDED ? "" : majorOf(p)?.label[l] ?? p?.major ?? "");
type Fields = Pick<StudentProfile, "major" | "extraMajors"> | null | undefined;
export const MAX_EXTRA = 2;
/** Extra fields that can be kept next to this main field. */
export const cleanExtra = (major: string, extra: unknown): string[] =>
  byId.get(major)?.track && Array.isArray(extra) ? [...new Set(extra)].filter((x): x is string => typeof x === "string" && x !== major && !!byId.get(x)?.track).slice(0, MAX_EXTRA) : [];
/** Every chosen field, the main one first; empty while the student has not decided. */
export function majorsOf(p: Fields): Major[] {
  const main = majorOf(p);
  return main?.track ? [main, ...cleanExtra(main.id, p?.extraMajors).map((x) => byId.get(x)!)] : [];
}
/** Different tracks behind the chosen fields, each with the first field that leads to it. */
export function tracksOf(p: Fields): { track: Track; major: Major }[] {
  const seen = new Map<TrackId, { track: Track; major: Major }>();
  for (const m of majorsOf(p)) if (m.track && !seen.has(m.track)) seen.set(m.track, { track: TRACKS[m.track], major: m });
  return [...seen.values()];
}
/** All chosen fields in one line; empty while the student has not decided. */
export const majorNames = (p: Fields, l: Locale) => majorsOf(p).map((m) => m.label[l]).join(", ") || majorName(p, l);
/** Fields the test suggested to a student who has not decided yet. */
export const testMajorsOf = (p: Pick<StudentProfile, "major" | "testMajors"> | null | undefined): Major[] => (p?.major === UNDECIDED ? (p.testMajors ?? []).flatMap((id) => byId.get(id) ?? []) : []);
/** Old profiles kept whatever the student typed. */
export const normMajor = (v: string) => (byId.has(v) ? v : matchOption(MAJORS, v)?.id ?? v);

/** Admissions tests the chosen fields need at the student's UK universities (2027 entry). `*` = recommended. */
export function ukTests(p: Pick<StudentProfile, "major" | "extraMajors">, unis: University[]) {
  const majors = majorsOf(p);
  return unis.filter((u) => u.country === "UK").flatMap((u) => {
    const found = new Map<string, { uni: University; test: string; recommended: boolean }>();
    for (const m of majors) {
      const t = m.uk ?? TRACKS[m.track!].uk;
      const raw = t[u.id as "oxford" | "cambridge" | "lse"] ?? t.any;
      if (!raw) continue;
      const test = raw.replace("*", "");
      found.set(test, { uni: u, test, recommended: raw.endsWith("*") && (found.get(test)?.recommended ?? true) });
    }
    return [...found.values()];
  });
}

/** "University of Oxford" -> "Oxford", "London School of Economics … (LSE)" -> "LSE". */
export const shortUni = (u: University) => u.name.match(/\(([A-Z]{2,6})\)/)?.[1] ?? u.name.replace(/ \(.*\)/, "").replace(/^(The )?University of /, "");
