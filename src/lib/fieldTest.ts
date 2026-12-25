import { MAJORS, type TrackId } from "./fields";
import type { Locale } from "./types";

/**
 * Field-of-study test for students who chose "Not decided yet". Our own questions, built on two well-known ideas:
 * people choose better by rating concrete activities than by naming professions, and by narrowing from a wide area to a field.
 * 1) CARDS: rate activities, 2) SUBJECTS and VALUES: short multiple choice, 3) NARROW: inside the strongest areas pick what pulls you.
 * Everything is counted in the browser; the result is always ids from MAJORS.
 */
type Text = Record<Locale, string>;
const T = (ru: string, en: string, uz: string): Text => ({ ru, en, uz });
type W = Partial<Record<TrackId, number>>;

export interface Card { id: string; text: Text; w: W }
/** Every area is the main one (weight 2) in exactly two cards, so no area wins just by being asked about more often. */
export const CARDS: Card[] = [
  { id: "app", w: { cs: 2 }, text: T("Сделать приложение, которым пользуется вся школа", "Build an app your whole school uses", "Butun maktab ishlatadigan ilova yaratish") },
  { id: "case", w: { law: 2 }, text: T("Защищать человека в споре и доказать, что он прав", "Defend someone in a dispute and prove they are right", "Bahsda birovni himoya qilib, uning haqligini isbotlash") },
  { id: "drone", w: { eng: 2 }, text: T("Собрать дрон и довести его до первого полёта", "Build a drone and get it to its first flight", "Dron yigʻib, uni birinchi parvozgacha yetkazish") },
  { id: "poster", w: { design: 2 }, text: T("Придумать, как будет выглядеть афиша, комната или одежда", "Design how a poster, a room or an outfit will look", "Afisha, xona yoki kiyim qanday koʻrinishini oʻylab topish") },
  { id: "lab", w: { sci: 2 }, text: T("Ставить опыт в лаборатории и ждать, подтвердится ли догадка", "Run a lab experiment and see if your guess was right", "Laboratoriyada tajriba oʻtkazib, taxmining toʻgʻrimi, tekshirish") },
  { id: "sell", w: { biz: 2 }, text: T("Запустить свою продажу и довести её до первой прибыли", "Start selling something and reach your first profit", "Oʻz savdoingni boshlab, birinchi foydagacha yetkazish") },
  { id: "patient", w: { med: 2 }, text: T("Разбираться, что болит у человека, и помогать ему поправиться", "Find out what is wrong with a patient and help them recover", "Bemorga nima boʻlganini aniqlab, tuzalishiga yordam berish") },
  { id: "essay", w: { hum: 2 }, text: T("Написать рассказ или статью, которую захотят дочитать", "Write a story or article people finish reading", "Odamlar oxirigacha oʻqiydigan hikoya yoki maqola yozish") },
  { id: "proof", w: { math: 2 }, text: T("Час думать над одной задачей, пока не найдёшь красивое решение", "Spend an hour on one problem until you find an elegant solution", "Bitta masala ustida chiroyli yechim topguncha bir soat oʻylash") },
  { id: "debate", w: { pol: 2 }, text: T("Представлять страну на модели ООН и договориться с другими", "Represent a country at Model UN and reach a deal", "BMT modelida davlat nomidan chiqib, boshqalar bilan kelishish") },
  { id: "why", w: { psy: 2 }, text: T("Понять, почему человек поступил именно так", "Work out why a person acted the way they did", "Odam nega aynan shunday qilganini tushunish") },
  { id: "prices", w: { econ: 2 }, text: T("Выяснить, почему растут цены и кто от этого выигрывает", "Find out why prices rise and who gains from it", "Narxlar nega oshishini va bundan kim yutishini aniqlash") },
  { id: "river", w: { eco: 2 }, text: T("Узнать, что загрязняет реку рядом, и предложить решение", "Find out what pollutes a local river and suggest a fix", "Yaqindagi daryoni nima ifloslantirayotganini bilib, yechim taklif qilish") },
  { id: "bug", w: { cs: 2 }, text: T("Найти ошибку в программе, которую никто не мог найти", "Find a bug nobody else could find", "Dasturdagi hech kim topa olmagan xatoni topish") },
  { id: "rules", w: { law: 2 }, text: T("Читать договор и находить пункт, который всё меняет", "Read a contract and spot the clause that changes everything", "Shartnomani oʻqib, hammasini oʻzgartiradigan bandni topish") },
  { id: "engine", w: { eng: 2 }, text: T("Разобрать механизм, понять принцип и сделать его лучше", "Take a machine apart, see how it works and improve it", "Mexanizmni qismlarga ajratib, ishlashini tushunib, yaxshilash") },
  { id: "stage", w: { design: 2 }, text: T("Снять короткий фильм, записать трек или сыграть на сцене", "Shoot a short film, record a track or perform on stage", "Qisqa film olish, trek yozish yoki sahnada oʻynash") },
  { id: "cell", w: { sci: 2 }, text: T("Разобраться, как работают гены, клетки или вещества", "Learn how genes, cells or substances work", "Genlar, hujayralar yoki moddalar qanday ishlashini oʻrganish") },
  { id: "team", w: { biz: 2 }, text: T("Собрать команду, раздать роли и довести дело до конца", "Gather a team, share out roles and get it done", "Jamoa yigʻib, vazifalarni boʻlib, ishni oxiriga yetkazish") },
  { id: "aid", w: { med: 2 }, text: T("Оставаться спокойным и действовать, когда кому-то плохо", "Stay calm and act when someone feels unwell", "Kimdir oʻzini yomon his qilganda xotirjam harakat qilish") },
  { id: "lang", w: { hum: 2 }, text: T("Читать на другом языке и понимать чужую культуру", "Read in another language and understand another culture", "Boshqa tilda oʻqib, oʻzga madaniyatni tushunish") },
  { id: "stars", w: { math: 2 }, text: T("Описать формулой то, как движется планета или мяч", "Describe the motion of a planet or a ball with a formula", "Sayyora yoki toʻp harakatini formula bilan ifodalash") },
  { id: "city", w: { pol: 2 }, text: T("Придумать правило, которое улучшит жизнь в городе", "Come up with a policy that makes your city better", "Shahar hayotini yaxshilaydigan qoida oʻylab topish") },
  { id: "teach", w: { psy: 2 }, text: T("Объяснять сложное так, чтобы другой наконец понял", "Explain something hard until the other person finally gets it", "Murakkab narsani boshqasi tushunadigan qilib tushuntirish") },
  { id: "graph", w: { econ: 2 }, text: T("По графикам и цифрам объяснить, как люди тратят деньги", "Use charts and numbers to explain how people spend money", "Grafik va raqamlar orqali odamlar pulni qanday sarflashini tushuntirish") },
  { id: "field", w: { eco: 2 }, text: T("Поехать в экспедицию: горы, почва, растения, карты", "Go on an expedition: mountains, soil, plants, maps", "Ekspeditsiyaga borish: togʻ, tuproq, oʻsimlik, xaritalar") },
];

export type Rate = 0 | 1 | 2;
export interface Choice { id: string; text: Text; w: W }

/** Choose up to 3. Subjects show what the student can carry, so they weigh a little less than interest. */
export const SUBJECTS: Choice[] = [
  { id: "math", text: T("Математика", "Math", "Matematika"), w: { math: 2, cs: 1, eng: 1, econ: 1 } },
  { id: "it", text: T("Информатика", "Computing", "Informatika"), w: { cs: 2, eng: 0.5, math: 0.5 } },
  { id: "phys", text: T("Физика", "Physics", "Fizika"), w: { eng: 2, math: 1.5 } },
  { id: "chem", text: T("Химия", "Chemistry", "Kimyo"), w: { sci: 2, med: 1, eng: 0.5 } },
  { id: "bio", text: T("Биология", "Biology", "Biologiya"), w: { med: 2, sci: 2, eco: 1, psy: 0.5 } },
  { id: "geo", text: T("География", "Geography", "Geografiya"), w: { eco: 2, pol: 0.5, econ: 0.5 } },
  { id: "hist", text: T("История", "History", "Tarix"), w: { pol: 1.5, law: 1.5, hum: 1 } },
  { id: "social", text: T("Обществознание и право", "Civics and law", "Jamiyatshunoslik va huquq"), w: { law: 2, pol: 1.5, psy: 1, econ: 0.5 } },
  { id: "lit", text: T("Литература", "Literature", "Adabiyot"), w: { hum: 2, law: 0.5, psy: 0.5 } },
  { id: "lang", text: T("Иностранные языки", "Foreign languages", "Chet tillari"), w: { hum: 2, pol: 1, biz: 0.5 } },
  { id: "eco", text: T("Экономика", "Economics", "Iqtisodiyot"), w: { econ: 2, biz: 2 } },
  { id: "art", text: T("Рисование, музыка, театр", "Art, music, drama", "Rasm, musiqa, teatr"), w: { design: 2, hum: 0.5 } },
];

/** Choose up to 2. */
export const VALUES: Choice[] = [
  { id: "help", text: T("Помогать конкретным людям", "Helping people directly", "Aniq odamlarga yordam berish"), w: { med: 1.5, psy: 1.5, law: 0.5 } },
  { id: "make", text: T("Создавать то, чем пользуются", "Making things people use", "Odamlar ishlatadigan narsa yaratish"), w: { cs: 1.5, eng: 1.5, design: 1 } },
  { id: "know", text: T("Узнавать то, чего ещё никто не знает", "Discovering what nobody knows yet", "Hali hech kim bilmagan narsani kashf qilish"), w: { sci: 1.5, math: 1.5, eco: 0.5 } },
  { id: "money", text: T("Хорошо зарабатывать и вести своё дело", "Earning well and running my own thing", "Yaxshi daromad va oʻz ishimni yuritish"), w: { biz: 1.5, econ: 1.5, cs: 0.5 } },
  { id: "change", text: T("Менять правила и общество", "Changing rules and society", "Qoidalar va jamiyatni oʻzgartirish"), w: { pol: 1.5, law: 1.5, eco: 1 } },
  { id: "express", text: T("Выражать себя и свои идеи", "Expressing myself and my ideas", "Oʻzimni va gʻoyalarimni ifodalash"), w: { design: 1.5, hum: 1.5 } },
];

/** What a student in each field actually does: shown instead of the field name, so the choice is about the work and not the prestige. */
export const DOES: Record<string, Text> = {
  cs: T("Писать программы и продумывать, как они устроены", "Write programs and plan how they work inside", "Dastur yozish va uning tuzilishini oʻylash"),
  ai: T("Учить компьютер распознавать, предсказывать и отвечать", "Teach computers to recognise, predict and answer", "Kompyuterga tanish, bashorat qilish va javob berishni oʻrgatish"),
  data: T("Находить закономерности в больших таблицах", "Find patterns in big sets of data", "Katta jadvallardan qonuniyat topish"),
  cyber: T("Искать дыры в защите и закрывать их", "Look for security holes and close them", "Himoyadagi teshiklarni topib, yopish"),
  games: T("Придумывать и программировать игры", "Invent and code games", "Oʻyin oʻylab topish va dasturlash"),
  mech: T("Проектировать машины и механизмы", "Design machines and mechanisms", "Mashina va mexanizmlarni loyihalash"),
  ee: T("Работать со схемами, датчиками и энергией", "Work with circuits, sensors and power", "Sxema, datchik va energiya bilan ishlash"),
  robotics: T("Собирать роботов и писать для них код", "Build robots and write their code", "Robot yigʻib, unga kod yozish"),
  civil: T("Рассчитывать мосты, дороги и здания", "Calculate bridges, roads and buildings", "Koʻprik, yoʻl va binolarni hisoblash"),
  chemeng: T("Превращать химию в топливо, материалы и лекарства на заводе", "Turn chemistry into fuel, materials and drugs at plant scale", "Kimyoni zavodda yoqilgʻi, material va doriga aylantirish"),
  aero: T("Проектировать самолёты, ракеты и спутники", "Design aircraft, rockets and satellites", "Samolyot, raketa va sunʼiy yoʻldosh loyihalash"),
  biomedeng: T("Делать протезы и приборы для врачей", "Make prosthetics and devices for doctors", "Protez va shifokorlar uchun asbob yasash"),
  industrial: T("Настраивать производство и доставку, чтобы ничего не простаивало", "Tune production and delivery so nothing sits idle", "Ishlab chiqarish va yetkazishni toʻxtovsiz ishlaydigan qilish"),
  maths: T("Доказывать теоремы и строить теорию", "Prove theorems and build theory", "Teorema isbotlash va nazariya qurish"),
  stats: T("Считать вероятности и проверять, правда ли это", "Work with probability and test whether claims are true", "Ehtimolni hisoblash va daʼvo rostligini tekshirish"),
  actuarial: T("Просчитывать риски для страховых и фондов", "Calculate risk for insurers and funds", "Sugʻurta va fondlar uchun xavfni hisoblash"),
  physics: T("Искать законы, по которым устроен мир", "Look for the laws the world runs on", "Dunyo qanday qonunlar bilan ishlashini izlash"),
  astro: T("Изучать звёзды, галактики и чёрные дыры", "Study stars, galaxies and black holes", "Yulduz, galaktika va qora tuynuklarni oʻrganish"),
  biology: T("Изучать живое: от клетки до леса", "Study living things, from cells to forests", "Tirik olamni oʻrganish: hujayradan oʻrmongacha"),
  chemistry: T("Создавать новые вещества и изучать реакции", "Make new substances and study reactions", "Yangi modda yaratish va reaksiyalarni oʻrganish"),
  biotech: T("Работать с генами и создавать новое из живых клеток", "Work with genes and engineer living cells", "Genlar bilan ishlash va tirik hujayradan yangilik yaratish"),
  neuro: T("Разбираться, как мозг думает и помнит", "Find out how the brain thinks and remembers", "Miya qanday oʻylashi va eslashini oʻrganish"),
  biomed: T("Искать причины болезней в лаборатории", "Look for the causes of disease in a lab", "Laboratoriyada kasallik sabablarini izlash"),
  medicine: T("Ставить диагноз и лечить людей", "Diagnose and treat people", "Tashxis qoʻyish va odamlarni davolash"),
  dentistry: T("Лечить зубы: точная работа руками", "Treat teeth: precise work with your hands", "Tish davolash: qoʻl bilan aniq ish"),
  pharmacy: T("Разбираться в лекарствах и подбирать их", "Understand medicines and match them to people", "Dorilarni bilish va toʻgʻri tanlash"),
  nursing: T("Быть рядом с пациентом и вести его до выздоровления", "Stay with patients and guide their recovery", "Bemor yonida boʻlib, tuzalguncha parvarishlash"),
  publichealth: T("Останавливать болезни в масштабе города или страны", "Stop disease across a whole city or country", "Kasallikni shahar yoki mamlakat miqyosida toʻxtatish"),
  vet: T("Лечить животных", "Treat animals", "Hayvonlarni davolash"),
  economics: T("Объяснять, как решения людей и стран меняют жизнь", "Explain how choices of people and countries change lives", "Odam va davlat qarorlari hayotni qanday oʻzgartirishini tushuntirish"),
  econometrics: T("Проверять экономические идеи математикой и данными", "Test economic ideas with math and data", "Iqtisodiy gʻoyalarni matematika va maʼlumot bilan tekshirish"),
  finance: T("Оценивать компании и решать, куда вложить деньги", "Value companies and decide where to invest", "Kompaniyani baholash va pulni qayerga tikishni hal qilish"),
  business: T("Управлять людьми и компанией", "Run people and a company", "Odamlar va kompaniyani boshqarish"),
  marketing: T("Придумывать, как сделать продукт желанным", "Work out how to make people want a product", "Mahsulotni qanday qilib istaladigan qilishni oʻylash"),
  accounting: T("Наводить порядок в деньгах и находить нестыковки", "Keep money in order and catch what doesn't add up", "Pul hisobini tartibga solish va nomuvofiqlikni topish"),
  entrepreneurship: T("Запускать своё дело с нуля", "Start your own venture from zero", "Oʻz ishingni noldan boshlash"),
  tourism: T("Делать так, чтобы гостям хотелось вернуться", "Make guests want to come back", "Mehmon yana qaytgisi keladigan qilish"),
  law: T("Разбирать дела и защищать людей по закону", "Work through cases and defend people by law", "Ishlarni koʻrib, odamlarni qonun bilan himoya qilish"),
  politics: T("Изучать власть, выборы и партии", "Study power, elections and parties", "Hokimiyat, saylov va partiyalarni oʻrganish"),
  ir: T("Вести переговоры между странами", "Negotiate between countries", "Davlatlar oʻrtasida muzokara olib borish"),
  ppe: T("Смотреть на одну проблему глазами философа, политика и экономиста", "See one problem as a philosopher, politician and economist", "Bitta muammoga faylasuf, siyosatchi va iqtisodchi boʻlib qarash"),
  publicpolicy: T("Делать так, чтобы школы, дороги и больницы работали", "Make schools, roads and hospitals work", "Maktab, yoʻl va shifoxona yaxshi ishlashini taʼminlash"),
  sociology: T("Изучать, как живут и меняются группы людей", "Study how groups of people live and change", "Odamlar guruhi qanday yashab, oʻzgarishini oʻrganish"),
  psychology: T("Понимать поведение и помогать людям с трудностями", "Understand behaviour and help people through difficulties", "Xulq-atvorni tushunish va qiynalganlarga yordam berish"),
  education: T("Учить и придумывать, как учить лучше", "Teach, and invent better ways to teach", "Oʻqitish va yaxshiroq oʻqitish yoʻlini topish"),
  environment: T("Защищать природу и работать с климатом", "Protect nature and work on climate", "Tabiatni himoya qilish va iqlim bilan ishlash"),
  geography: T("Изучать места, карты и то, как там живут", "Study places, maps and how people live there", "Joylar, xaritalar va u yerdagi hayotni oʻrganish"),
  geology: T("Читать историю Земли по камням и искать ресурсы", "Read Earth's history in rocks and find resources", "Yer tarixini toshlardan oʻqish va boylik izlash"),
  agriculture: T("Выращивать больше еды и беречь почву", "Grow more food and protect the soil", "Koʻproq hosil olish va tuproqni asrash"),
  architecture: T("Проектировать здания, в которых хочется быть", "Design buildings people want to be in", "Odam boʻlgisi keladigan binolarni loyihalash"),
  designer: T("Делать вещи и экраны удобными и красивыми", "Make objects and screens clear and beautiful", "Buyum va ekranlarni qulay va chiroyli qilish"),
  fashion: T("Создавать одежду и стиль", "Create clothes and style", "Kiyim va uslub yaratish"),
  fineart: T("Рисовать, лепить, делать выставки", "Paint, sculpt and exhibit", "Rasm chizish, haykal yasash, koʻrgazma qilish"),
  film: T("Снимать кино или рисовать анимацию", "Shoot films or draw animation", "Kino olish yoki animatsiya chizish"),
  music: T("Писать и исполнять музыку", "Write and perform music", "Musiqa yozish va ijro etish"),
  theatre: T("Играть на сцене и ставить спектакли", "Act and stage plays", "Sahnada oʻynash va spektakl qoʻyish"),
  journalism: T("Находить истории и рассказывать их людям", "Find stories and tell them to people", "Voqealarni topib, odamlarga yetkazish"),
  history: T("Восстанавливать прошлое по документам", "Piece together the past from documents", "Oʻtmishni hujjatlar orqali tiklash"),
  literature: T("Писать тексты и разбирать книги", "Write, and take books apart", "Matn yozish va kitoblarni tahlil qilish"),
  languages: T("Свободно говорить на нескольких языках и переводить", "Speak several languages freely and translate", "Bir necha tilda erkin gapirish va tarjima qilish"),
  linguistics: T("Разбираться, как устроен сам язык", "Find out how language itself works", "Tilning oʻzi qanday tuzilganini oʻrganish"),
  philosophy: T("Думать над большими вопросами и спорить аргументами", "Think about big questions and argue well", "Katta savollar ustida oʻylash va dalil bilan bahslashish"),
};

export interface Answers { cards: Record<string, Rate>; subjects: string[]; values: string[]; narrow: Partial<Record<TrackId, string[]>> }
export const emptyAnswers = (): Answers => ({ cards: {}, subjects: [], values: [], narrow: {} });
export const LIMIT = { subjects: 3, values: 2, narrow: 2 };

const TRACK_IDS = [...new Set(MAJORS.flatMap((m) => (m.track ? [m.track] : [])))];
/** Fields of one area in list order. */
export const fieldsOf = (t: TrackId) => MAJORS.filter((m) => m.track === t);

/** Score of every area, strongest first. Cards give up to 8, subjects up to 4, values up to 1.5. */
export function rankTracks(a: Answers): { id: TrackId; score: number }[] {
  const s = Object.fromEntries(TRACK_IDS.map((t) => [t, 0])) as Record<TrackId, number>;
  const add = (w: W, k: number) => { for (const [t, v] of Object.entries(w)) s[t as TrackId] += v * k; };
  for (const c of CARDS) add(c.w, a.cards[c.id] ?? 0);
  // Two favourite subjects pointing at one area must not outweigh what the student likes doing.
  const sub = Object.fromEntries(TRACK_IDS.map((t) => [t, 0])) as Record<TrackId, number>;
  for (const c of SUBJECTS) if (a.subjects.includes(c.id)) for (const [t, v] of Object.entries(c.w)) sub[t as TrackId] += v;
  for (const t of TRACK_IDS) s[t] += Math.min(4, sub[t]);
  for (const c of VALUES) if (a.values.includes(c.id)) add(c.w, 1);
  return TRACK_IDS.map((id) => ({ id, score: s[id] })).sort((x, y) => y.score - x.score);
}

/** The three areas worth looking into. */
export const topTracks = (a: Answers) => rankTracks(a).slice(0, 3);

export interface Match { id: string; track: TrackId; /** Cards the student liked in this area, for "because you chose…". */ because: Text[] }
export interface Result { matches: Match[]; /** No area stands out: say so instead of pretending to be sure. */ unclear: boolean }

/** Up to three fields: the first pick of every strong area, then second picks, ordered by how strong the area is. */
export function result(a: Answers): Result {
  const ranked = rankTracks(a);
  const top = ranked.slice(0, 3);
  const rows = top.flatMap((t, i) => (a.narrow[t.id] ?? []).map((id, n) => ({ id, track: t.id, key: t.score - n * 3 - i * 0.01 })));
  rows.sort((x, y) => y.key - x.key);
  const liked = (t: TrackId) => [
    ...CARDS.filter((c) => c.w[t] && a.cards[c.id] === 2).map((c) => c.text),
    ...SUBJECTS.filter((c) => (c.w[t] ?? 0) >= 1.5 && a.subjects.includes(c.id)).map((c) => c.text),
  ].slice(0, 2);
  const matches = rows.slice(0, 3).map((r) => ({ id: r.id, track: r.track, because: liked(r.track) }));
  // The best area is weak, or it is barely ahead of the fourth one.
  const unclear = ranked[0].score < 5 || ranked[0].score - ranked[3].score < 1.5;
  return { matches, unclear };
}
