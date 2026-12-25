/** Example content for the "Show an example" button: a student mid-way through their niche project and essay. */
import { buildMilestones } from "./niche";
import type { EssayDoc, NicheIdea, NicheState } from "./types";
import { enOn, uzOn } from "./lang";

const IDEA: NicheIdea = {
  id: "edu-bot",
  title: "Telegram-бот подготовки к SAT для школ регионов",
  type: "product",
  hook: "Бесплатный бот, которым пользуются сотни школьников из регионов, где нет репетиторов",
  why: "Ты программируешь и ведёшь IT-клуб, а проблема доступа к подготовке в регионах тебя задевает лично. Проект соединяет и то, и другое.",
  uniFit: "MIT и Harvard ищут не «всего понемногу», а глубину. Бот показывает, что интерес к Computer Science у тебя настоящий и даёт результат за пределами школы.",
  firstSteps: [
    "Опроси 15 школьников из Каракалпакстана и Сурхандарьи: что мешает готовиться",
    "Сделай MVP: 1 задача SAT в день + разбор, на Python за 2 выходных",
    "Запусти в 3 школах через знакомых учителей и считай активных пользователей",
  ],
  outcome: "300+ пользователей и данные: насколько выросли их результаты",
  difficulty: 2,
  weeks: 10,
  skills: ["Python", "Интервью", "Аналитика"],
};

/** The same example student in Uzbek, for the Uzbek interface. */
const IDEA_UZ: NicheIdea = {
  ...IDEA,
  title: "Viloyat maktablari uchun SATga tayyorlovchi Telegram-bot",
  hook: "Repetitori yoʻq viloyatlardagi yuzlab oʻquvchilar foydalanadigan bepul bot",
  why: "Sen dasturlashni bilasan va IT-klubni boshqarasan, viloyatlarda tayyorlanish imkoniyati kamligi esa seni shaxsan qiynaydi. Loyiha kod, yetakchilik va real taʼsirni birlashtiradi.",
  uniFit: "MIT va Harvard hamma narsadan oz-ozdan emas, bitta sohada chuqurlikni qidiradi. Bot Computer Sciencega qiziqishing haqiqiy ekanini va maktabdan tashqari natija berishini koʻrsatadi.",
  firstSteps: [
    "Qoraqalpogʻiston va Surxondaryodan 15 ta oʻquvchidan tayyorlanishga nima xalaqit berishini soʻra",
    "MVP yasa: kuniga 1 ta SAT masalasi + tahlil, 2 ta dam olish kunida Pythonda",
    "Tanish oʻqituvchilar orqali 3 ta maktabda ishga tushir va faol foydalanuvchilarni hisobla",
  ],
  outcome: "300+ foydalanuvchi va ularning natijalari qanchalik oshgani haqida maʼlumot",
  skills: ["Python", "Suhbat", "Analitika"],
};

/** The same example student in English. */
const IDEA_EN: NicheIdea = {
  ...IDEA,
  title: "Telegram SAT prep bot for regional schools",
  hook: "A free bot used by hundreds of students in regions without tutors",
  why: "You code and run the IT club, and the lack of prep options in the regions bothers you personally. This project brings both together.",
  uniFit: "MIT and Harvard look for depth, not a bit of everything. The bot shows that your interest in Computer Science is real and creates results beyond school.",
  firstSteps: [
    "Interview 15 students from Karakalpakstan and Surkhandarya about what blocks their prep",
    "Build an MVP: one SAT problem a day + explanation, in Python over two weekends",
    "Launch in 3 schools through teachers you know and count active users",
  ],
  outcome: "300+ users and data on how much their scores improved",
  skills: ["Python", "Interviews", "Analytics"],
};

export const demoNiche = (startedAt: string): NicheState => {
  const uz = uzOn();
  const en = enOn();
  const idea = uz ? IDEA_UZ : en ? IDEA_EN : IDEA;
  const milestones = buildMilestones(idea, uz ? "uz" : en ? "en" : "ru");
  return {
    answers: { field: ["cs", "psy"], problem: ["edu", "english"], skills: ["code", "speak"], type: "product", hours: "6", story: uz ? "Doʻstlarimga bot yozaman va kichiklarga matematikani tushuntiraman" : en ? "I build bots for friends and explain math to younger kids" : "Пишу ботов для друзей и объясняю младшим математику" },
    ideas: [idea],
    chosen: idea,
    milestones,
    doneTasks: milestones.slice(0, 2).flatMap((m) => m.tasks.map((t) => t.id)),
    log: uz ? [
      { date: startedAt, text: "Nukusdan 15 ta oʻquvchi bilan gaplashdim: 11 tasida repetitor yoʻq, 9 tasi YouTube orqali tayyorlanyapti." },
      { date: startedAt, text: "Botning 3 ta ekranini chizib, doʻstlarimga koʻrsatdim: taymer va reyting soʻrashyapti." },
    ] : en ? [
      { date: startedAt, text: "Talked to 15 students from Nukus: 11 have no tutor, 9 study from YouTube." },
      { date: startedAt, text: "Sketched 3 bot screens and showed friends: they want a timer and a leaderboard." },
    ] : [
      { date: startedAt, text: "Опросил 15 школьников из Нукуса: у 11 нет репетитора, 9 готовятся по YouTube." },
      { date: startedAt, text: "Нарисовал 3 экрана бота, показал друзьям: просят таймер и рейтинг." },
    ],
    startedAt,
    source: "local",
  };
};

export const demoEssay = (at: string): EssayDoc => ({
  id: "demo-essay",
  kind: "common_app",
  prompt: uzOn() ? "Common App №6: vaqtni unutib qoʻyadigan mavzu" : enOn() ? "Common App #6: a topic that makes you lose all track of time" : "Common App №6: тема, от которой ты теряешь счёт времени",
  limit: 650,
  updatedAt: at,
  history: [{ at, words: 182, score: 58 }],
  text: `Since I was a child I have always been passionate about computers. I am a very hardworking and curious person.

Last spring a girl from Nukus wrote to our school IT club. She asked if someone could explain a SAT math problem, because there was no tutor in her town. I answered at 11 pm. Then two more messages came. By Friday there were 40.

I realized that the problem was not the math. It was access. So I wrote a small Telegram bot that sends one problem a day and explains the answer step by step. The first version was ugly and crashed twice. 

Now 140 students from 6 regions use it. This experience taught me that technology can make a difference.`,
});
