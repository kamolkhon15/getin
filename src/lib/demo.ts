/** Example content for the "Show an example" button: a student mid-way through their niche project and essay. */
import { buildMilestones } from "./niche";
import type { EssayDoc, NicheIdea, NicheState } from "./types";
import { enOn, uzOn } from "./lang";

const IDEA: NicheIdea = {
  id: "cs.elders-demo", key: "cs.elders",
  title: "Карта слов, которых не слышит ИИ",
  type: "research",
  hook: "Распознавание речи понимает диктора, но не твою бабушку. Какие именно звуки оно теряет?",
  why: "Твои слова: «Прабабушка из Нукуса говорит на диалекте, голосовой ввод её не понимает». Здесь это встречается с темой «Как машины понимают язык».",
  edge: "Эти люди расскажут всё тебе, а не незнакомцу с диктофоном. И времени на это не бесконечно много.",
  uniFit: "Для заявки в MIT и Harvard это доказательство, а не обещание: свои данные и свой вопрос в Computer Science.",
  firstSteps: [
    "С согласия родных запиши 40 минут речи на диалекте и расшифруй её вручную",
    "Прогони запись через открытую модель речи и построй карту ошибок: звук, слово, возраст",
    "Найди человека в другом городе, который повторит твой замер по твоей инструкции, и сравните результаты",
  ],
  outcome: "Результат, проверенный в двух местах, и инструкция, по которой опыт повторит любой",
  difficulty: 3,
  weeks: 10,
  skills: ["Python", "Интервью", "Анализ данных"],
};

/** The same example student in Uzbek, for the Uzbek interface. */
const IDEA_UZ: NicheIdea = {
  ...IDEA,
  title: "AI eshitmaydigan soʻzlar xaritasi",
  hook: "Nutqni tanish dasturi diktorni tushunadi, buvingni esa yoʻq. Aynan qaysi tovushlarni yoʻqotadi?",
  why: "Sening soʻzlaring: «Nukuslik katta buvim shevada gapiradi, ovozli yozish uni tushunmaydi». Bu yerda ular «Mashinalar tilni qanday tushunadi» mavzusi bilan uchrashadi.",
  edge: "Bu odamlar begonaga emas, senga aytib beradi. Buning vaqti ham cheksiz emas.",
  uniFit: "MIT va Harvard uchun bu vaʼda emas, dalil: Computer Scienceda oʻz maʼlumotlaring va oʻz savoling.",
  firstSteps: [
    "Qarindoshlaring roziligi bilan shevadagi 40 daqiqalik nutqni yozib ol va qoʻlda matnga aylantir",
    "Yozuvni ochiq nutq modelidan oʻtkaz va xatolar xaritasini tuz: tovush, soʻz, yosh",
    "Boshqa shahardan oʻlchovingni yoʻriqnomang boʻyicha takrorlaydigan odam top va natijalarni solishtiringlar",
  ],
  outcome: "Ikki joyda tekshirilgan natija va har kim takrorlay oladigan yoʻriqnoma",
  skills: ["Python", "Suhbat", "Maʼlumotlar tahlili"],
};

/** The same example student in English. */
const IDEA_EN: NicheIdea = {
  ...IDEA,
  title: "The words AI cannot hear",
  hook: "Speech recognition understands a newsreader but not your grandmother. Which sounds does it lose?",
  why: "Your words: “My great-grandmother from Nukus speaks a dialect and voice typing doesn't understand her”. Here they meet your topic: how machines understand language.",
  edge: "These people will tell you, not a stranger with a recorder. And there isn't endless time for it.",
  uniFit: "For MIT and Harvard this is proof rather than a promise: your own data and your own question in Computer Science.",
  firstSteps: [
    "With their consent, record 40 minutes of dialect speech from relatives and transcribe it by hand",
    "Run it through an open speech model and map the errors by sound, word and age",
    "Find someone in another city to repeat your measurement from your instructions, then compare results",
  ],
  outcome: "A result checked in two places and instructions anyone can repeat",
  skills: ["Python", "Interviews", "Data analysis"],
};

export const demoNiche = (startedAt: string): NicheState => {
  const uz = uzOn();
  const en = enOn();
  const idea = uz ? IDEA_UZ : en ? IDEA_EN : IDEA;
  const milestones = buildMilestones(idea, uz ? "uz" : en ? "en" : "ru");
  return {
    answers: {
      field: ["cs"], topic: ["cs.lang", "cs.ml"], world: ["elders"], skills: ["code", "langs"], type: "research",
      "detail.elders": uz ? "Nukuslik katta buvim shevada gapiradi, ovozli yozish uni tushunmaydi" : en ? "My great-grandmother from Nukus speaks a dialect and voice typing doesn't understand her" : "Прабабушка из Нукуса говорит на диалекте, голосовой ввод её не понимает",
      story: uz ? "Doʻstlarimga bot yozaman va kichiklarga matematikani tushuntiraman" : en ? "I build bots for friends and explain math to younger kids" : "Пишу ботов для друзей и объясняю младшим математику",
    },
    ideas: [idea],
    chosen: idea,
    milestones,
    doneTasks: milestones.slice(0, 2).flatMap((m) => m.tasks.map((t) => t.id)),
    log: uz ? [
      { date: startedAt, text: "Katta buvim bilan 40 daqiqalik suhbatni yozib oldim. Model uning ismini uch marta uch xil yozdi." },
      { date: startedAt, text: "Dastlabki 200 ta soʻzni qoʻlda tekshirdim: 61 tasi xato, koʻpi «ң» tovushi bor soʻzlar." },
    ] : en ? [
      { date: startedAt, text: "Recorded 40 minutes with my great-grandmother. The model wrote her name three different ways." },
      { date: startedAt, text: "Checked the first 200 words by hand: 61 wrong, mostly words with the sound “ң”." },
    ] : [
      { date: startedAt, text: "Записал 40 минут разговора с прабабушкой. Модель написала её имя тремя разными способами." },
      { date: startedAt, text: "Проверил вручную первые 200 слов: 61 с ошибкой, чаще всего слова со звуком «ң»." },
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
