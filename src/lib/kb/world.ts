import type { KbCard } from "./search";

/** UK, Europe, Asia, Canada, UAE systems. Reviewed December 2026. */
export const WORLD: KbCard[] = [
  {
    id: "ucas-dates", topic: "uk", title: "UCAS: даты для поступления 2027",
    tags: ["ucas", "британия", "uk", "дедлайн ucas", "15 октября", "январь", "oxford", "cambridge", "medicine"],
    text: `Проверено в декабре 2026:
• 12 мая 2026: открылась подача.
• 15 октября 2026, 18:00 по Лондону: Оксфорд, Кембридж, медицина, стоматология, ветеринария.
• 13 января 2027, 18:00: основной дедлайн «равного рассмотрения» для большинства программ.
• С 25 февраля 2027: UCAS Extra (если нет офферов).
• 2 июня 2027: ответ на офферы. С 2 июля 2027: Clearing.
• До 5 программ в одной заявке, одно мотивационное письмо на все. Нельзя подавать одновременно в Оксфорд и Кембридж.`,
    links: [{ title: "UCAS", url: "https://www.ucas.com" }],
  },
  {
    id: "oxbridge-tests", topic: "uk", title: "Оксфорд и Кембридж: вступительные тесты и интервью",
    tags: ["oxford", "оксфорд", "cambridge", "кембридж", "tmua", "esat", "tara", "lnat", "ucat", "mat", "step", "interview oxbridge", "uat-uk"],
    text: `• С поступления 2027 Оксфорд отказался от своих тестов; экзамены проводит UAT-UK через Pearson VUE:
  – ESAT: Biomedical Sciences, Engineering, Physics, Physics & Philosophy
  – TMUA: Computer Science, CS & Philosophy, Mathematics, Maths & CS, Maths & Philosophy, Maths & Statistics
  – TARA: Economics & Management, History & Economics, History & Politics, Human Sciences, PPE, Experimental Psychology, PPL
  – UCAT: Medicine. LNAT: Law
  Октябрьская сессия была 12–16 октября 2026 (запись до 28 сентября, результаты 16 ноября). Регистрация на следующий цикл открывается летом.
• Кембридж использует ESAT/TMUA для многих STEM-программ, для математики в оффере обычно STEP. Imperial использует ESAT/TMUA на ряде программ.
• Интервью в декабре: академическое, решаешь задачу и думаешь вслух. Тренируйся объяснять ход мысли вслух другу, ошибаться и исправляться при собеседнике.`,
    links: [{ title: "Oxford admissions tests", url: "https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/guide/admissions-tests" }],
  },
  {
    id: "uk-qualifications", topic: "uk", title: "Хватит ли узбекского аттестата для британских вузов",
    tags: ["аттестат", "foundation", "a-level", "ib", "ap", "квалификация", "uk entry requirements", "британия аттестат"],
    text: `• Только аттестата (11 лет) для топ-вузов UK обычно недостаточно.
• Рабочие пути: A-levels (в международных школах или самостоятельно через экзаменационные центры), IB, AP (обычно 3–5 экзаменов на 5, часто + SAT/ACT), либо Foundation Year.
• Foundation Year не принимают Оксфорд, Кембридж, LSE и Imperial на большинство программ; хорош для вузов следующего уровня.
• Смотри страницу «International qualifications» на сайте каждого вуза: там прямо написано про Uzbekistan или про «other countries».`,
  },
  {
    id: "germany-entry", topic: "europe", title: "Германия: как поступить с узбекским аттестатом",
    tags: ["германия", "germany", "studienkolleg", "feststellungsprüfung", "uni-assist", "tum", "немецкий"],
    text: `• Прямо на бакалавриат узбекский аттестат не пускает. Аттестат академического лицея открывает Studienkolleg (подготовительный год с экзаменом Feststellungsprüfung), а после года в признанном государственном вузе можно поступать напрямую. С аттестатом обычной школы: Studienkolleg после года вуза, напрямую после двух.
• Ещё путь: IB/AP-набор, который принимает конкретный вуз.
• Проверяй требования на сайте вуза и через uni-assist; база anabin показывает, как оценивается твой документ.
• Язык: большинство бакалавриатов на немецком (нужен B2–C1, TestDaF или DSH). Программ на английском на бакалавриате меньше.
• Обучение в большинстве государственных вузов бесплатное, TUM берёт плату с не-ЕС с 2024/25.`,
    links: [{ title: "uni-assist", url: "https://www.uni-assist.de/en/" }, { title: "DAAD", url: "https://www.daad.de/en/" }],
  },
  {
    id: "eth-epfl-nl", topic: "europe", title: "ETH Zurich, EPFL и Нидерланды",
    tags: ["eth", "epfl", "швейцария", "нидерланды", "netherlands", "tu delft", "numerus fixus", "вступительный экзамен"],
    text: `• ETH Zurich: бакалавриат на немецком, низкая плата, но для многих стран (вероятно и для тебя) нужен вступительный экзамен ETH; первый год очень жёсткий отсев.
• EPFL: бакалавриат на французском, похожая логика с экзаменом для непризнанных аттестатов.
• Нидерланды: программы с ограниченным набором (numerus fixus) дедлайн 15 января, остальные обычно 1 мая. Узбекский аттестат обычно не равен VWO, нужен foundation, IB или AP. Плата для не-ЕС высокая, стипендий мало (Holland Scholarship частичная).`,
  },
  {
    id: "canada", topic: "world", title: "Канада: UofT, UBC, McGill и большие стипендии",
    tags: ["канада", "canada", "toronto", "uoft", "ubc", "mcgill", "lester pearson", "international scholars"],
    text: `• Прямая подача в вузы, требования прозрачные (оценки, английский, иногда эссе/анкета).
• Lester B. Pearson International Scholarship (UofT): полная стоимость на 4 года, нужна номинация школы, дедлайн обычно в начале ноября.
• UBC International Scholars: нужна номинация школы, большие стипендии по потребности.
• Без стипендии Канада дорогая для иностранцев.`,
  },
  {
    id: "uae-nyuad", topic: "world", title: "ОАЭ: NYU Abu Dhabi и Khalifa University",
    tags: ["оаэ", "uae", "nyu abu dhabi", "nyuad", "khalifa", "дубай"],
    text: `• NYU Abu Dhabi: подача через Common App, need-blind, полная помощь, диплом NYU, очень селективен (около 3–5%). Candidate Weekend для финалистов.
• Khalifa University: инженерия, стипендии для иностранцев.
• Близко к дому, хороший вариант в списке рядом с США.`,
  },
  {
    id: "local-strong", topic: "world", title: "Сильные варианты в Узбекистане и переход за рубеж",
    tags: ["узбекистан вузы", "westminster", "wiut", "inha", "ttpu", "webster", "amity", "transfer", "перевод"],
    text: `• В Ташкенте есть филиалы и партнёрские программы с иностранными дипломами: Westminster International University in Tashkent, Inha University in Tashkent, Turin Polytechnic (TTPU), Webster, Amity и др.
• Перевод за рубеж после 1–2 лет возможен, но в США помощи для transfer-студентов меньше, а конкуренция высокая.
• Хорошая стратегия: держать сильный местный вуз как надёжный вариант и подавать параллельно за рубеж.`,
  },
  {
    id: "visa-us", topic: "world", title: "Студенческая виза США (F-1) после зачисления",
    tags: ["виза", "visa", "f-1", "i-20", "sevis", "посольство", "embassy", "ташкент"],
    text: `Шаги:
1. Вуз выдаёт I-20 после депозита и подтверждения финансов (письмо о помощи + документы семьи).
2. Оплата SEVIS fee.
3. Анкета DS-160 и запись на интервью в посольстве США в Ташкенте. Записывайся сразу: очереди бывают длинными.
4. Интервью: цель учёбы, план после неё, кто платит. Ответы короткие и честные.
• Правила менялись несколько раз в 2025–26 (проверка соцсетей, обязательные интервью, ограничения въезда для ряда стран). Перед подачей проверяй travel.state.gov и сайт посольства, не верь старым советам.`,
    links: [{ title: "Студенческие визы США", url: "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html" }],
  },
];
