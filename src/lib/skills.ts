/**
 * What the mentor can do without any AI: profile review, university list check, week plan, university cards, comparison,
 * a mock interview, and kind words when it is hard. Everything is computed from the student's own data, in three languages.
 */
import { examPlans } from "./brain";
import { countryName } from "./countries";
import { seasonDeadlines } from "./engine";
import { majorName, shortUni } from "./fields";
import { KB, localCard } from "./kb";
import { trapsFor } from "./kb/insider";
import { activeMilestone } from "./niche";
import { assess, summarize } from "./readiness";
import { subjectName, subjectPlace, subjectsOf, suggestUnis } from "./subjects";
import { tx } from "./lang";
import { unisIn } from "./uniFind";
import type { Extra } from "./store";
import type { Locale, NicheIdea, RoadmapStep, StudentProfile, University } from "./types";

export interface Turn { role: "user" | "assistant"; text: string }
interface Ctx { profile: StudentProfile; unis: University[]; extra: Extra; date: string; open: RoadmapStep[]; done: string[]; l: Locale }
type Say = (ru: string, en: string, uz: string) => string;
const say = (l: Locale): Say => (ru, en, uz) => (l === "ru" ? ru : l === "uz" ? uz : en);
const plain = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/[ʻʼ’`‘]/g, "'");
const dm = (d: Date) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
const lower = (s: string) => (/^[A-ZА-Я]{2}/.test(s) || s.includes(" · ") ? s : s[0].toLowerCase() + s.slice(1));

const RE = {
  crisis: /покончить с собой|суицид|самоубий|не хочу (?:больше )?жить|убить себя|убью себя|режу себя|порезать себя|причинить себе|suicid|kill myself|don'?t want to live|want to die|hurt myself|self.?harm|o'zimni o'ldir|yashashni xohlama|yashagim kelma|jonimga qasd/,
  hello: /^(?:привет|здравствуй|хай|ку|салам|салом|салют|добрый|доброе|hi|hello|hey|salom|assalom)/,
  thanks: /^(?:спасибо|благодарю|спс|thanks|thank you|thx|rahmat|katta rahmat|ок|окей|ok|okay|понял|ясно|круто|xo'p|mayli)[\s!.,)]*/,
  who: /кто ты|что ты умеешь|чем (?:ты )?(?:можешь )?помо(?:чь|жешь)|who are you|what can you do|sen kimsan|nima qila olasan/,
  feel: /страшно|боюсь|тревож|паник|устал|выгор|нет сил|не справл|руки опуска|ничего не (?:хочу|получа)|сдаюсь|расстро|грустно|давят|давлени|отказали|scared|afraid|anxious|burn(?:ed|t)? ?out|exhausted|give up|overwhelm|stressed|got rejected|qo'rq|charcha|tushkun|umidsiz|asabiy|rad etish/,
  audit: /разбер\S* .*профил|разбор .*профил|оцени .*профил|анализ .*профил|мо[ий] (?:профил|шанс|слаб|сильн)|слабые места|что (?:не так|улучшить)|(?:review|audit|rate|analy[sz]e|evaluate) my (?:profile|application)|my (?:weak|strong)|be honest|profilimni (?:tahlil|bahol|tekshir|nima)|zaif tomon|kuchli tomon/,
  list: /(?:провер|оцени|разбер|баланс|сбалансир|посоветуй|подбери|предложи|какие вузы|куда (?:мне )?(?:поступ|пода)).*(?:вуз|универ|спис|поступ|пода|$)|(?:check|review|balance|build) my (?:list|uni|college)|which universit|where should i apply|(?:universitet|ro'yxat)\S* .*(?:tekshir|tavsiya|tanla|bahol)|qaysi universitet/,
  interview: /(?:пробн|тренир|мок|проведи|потренир|прогон|давай).*(?:интервью|собеседован)|mock interview|practi[cs]e (?:an |my )?interview|interview me|(?:sinov|mashq|o'tkaz).*(?:intervyu|suhbat)|(?:intervyu|suhbat)\S* (?:mashq|o'tkaz|sina)/,
  stop: /^(?:стоп|хватит|закончи|прекрат|stop|enough|finish|quit|to'xta|yetar|tugat)/,
  traps: /подводн|секрет|ловушк|подвох|лайфхак|чего я не знаю|о ч[её]м (?:все )?молчат|pitfall|secret|\btraps?\b|insider|hidden rule|what am i missing|don'?t know about|tuzoq|yashirin|maslahatlar sir|sirlar|bilmagan/,
  week: /(?:план|расписан|распиши|составь|спланируй).*(?:недел|7 дней)|на (?:эту |следующую )?неделю|plan (?:for )?(?:my|the|this|next) week|week(?:ly)? plan|(?:hafta\S*).*(?:reja|jadval)|(?:reja|jadval)\S* .*hafta/,
  compare: /(?:лучше|сравни|или|против|vs|разница|better|compare|difference|versus|\bor\b|yaxshi|solishtir|yoki|farq)/,
  essayish: /эссе|письм|мотивацион|essay|statement|why us|esse|интервью|собеседован|interview|suhbat|intervyu/,
};

/**
 * Questions where the ready answer is as good as the AI's or safer (pitfalls with sources, a niche idea, "thanks", a crisis).
 * They are answered at once and do not spend the free AI quota. Null: ask the AI.
 */
export function readyAnswer(question: string, c: Ctx, history: Turn[] = []): string | null {
  if (interviewStep(history)) return null;
  const s = plain(question.trim());
  const words = s.split(/\s+/).length;
  const idea = c.extra.niche?.ideas.some((x) => question.includes(x.title));
  // Not "ok": after "shall I add it?" that is a yes, and the AI has to act on it.
  const chat = (words <= 3 && RE.hello.test(s)) || (words <= 4 && (RE.who.test(s) || /^(?:спасибо|благодарю|спс|thanks|thank you|thx|(?:katta )?rahmat)/.test(s)));
  return RE.crisis.test(s) || idea || chat || (words <= 14 && RE.traps.test(s)) ? skillAnswer(question, c, history) : null;
}

/** An answer from the student's own data, or null when the question is about something else. */
export function skillAnswer(question: string, c: Ctx, history: Turn[] = []): string | null {
  const s = plain(question.trim());
  const L = say(c.l);
  if (RE.crisis.test(s)) return crisis(L);
  const step = interviewStep(history);
  if (step && !RE.stop.test(s)) return nextQuestion(question, step, history, c);
  if (step) return L("Хорошо, остановились. Вернёмся, когда захочешь: напиши «пробное интервью».", "OK, we stopped here. Come back any time: write “mock interview”.", "Mayli, shu yerda toʻxtadik. Xohlagan payting «sinov intervyu» deb yoz.");
  const words = s.split(/\s+/).length;
  if (words <= 5 && RE.thanks.test(s) && !/\?/.test(s)) return thanks(c, L);
  if (RE.who.test(s) || (words <= 3 && RE.hello.test(s))) return hello(c, L);
  if (RE.feel.test(s)) return support(s, c, L);
  const idea = c.extra.niche?.ideas.find((x) => question.includes(x.title));
  if (idea) return ideaCheck(idea, c, L);
  if (RE.traps.test(s)) return trapList(question, c, L, history);
  if (RE.interview.test(s)) return askQuestion(1, c);
  if (RE.week.test(s)) return weekPlan(c, L);
  const named = unisIn(question);
  if (named.length >= 2 && RE.compare.test(s)) return compare(named[0], named[1], c, L);
  if (named.length && !RE.essayish.test(s) && words <= 14) return uniCard(named[0], c, L);
  if (RE.audit.test(s)) return audit(c, L);
  if (RE.list.test(s)) return listCheck(c, L);
  return null;
}

// ---------- care ----------

const crisis = (L: Say) => L(
  "Мне очень жаль, что тебе сейчас так тяжело. Поступление подождёт, важнее ты.\n\nПожалуйста, не оставайся с этим в одиночку: прямо сейчас скажи близкому взрослому, которому доверяешь, даже одной фразой: «мне очень плохо, побудь со мной». Если есть опасность для жизни, звони 112 или 103 (Узбекистан), в другой стране набери местный номер экстренной помощи.\n\nЕсли хочешь, напиши, кто из близких сейчас рядом с тобой.",
  "I'm really sorry it's this hard right now. Applications can wait, you matter more.\n\nPlease don't stay alone with this: tell an adult you trust right now, even in one sentence: “I'm not OK, please stay with me”. If your life is in danger, call 112 or 103 (Uzbekistan), or your local emergency number.\n\nIf you want, tell me who is near you at the moment.",
  "Hozir senga shunchalik ogʻir ekanidan juda afsusdaman. Oʻqishga topshirish kutib turadi, sen muhimroqsan.\n\nIltimos, bu bilan yolgʻiz qolma: hoziroq ishongan kattangga ayt, hatto bitta gap bilan: «menga juda yomon, yonimda boʻl». Hayotingga xavf boʻlsa, 112 yoki 103 ga qoʻngʻiroq qil (Oʻzbekiston), boshqa davlatda mahalliy favqulodda raqamga.\n\nXohlasang, hozir yoningda kim borligini yoz.",
);

function support(s: string, c: Ctx, L: Say) {
  const small = c.open[0]?.title[c.l];
  const tired = /устал|выгор|нет сил|не справл|burn|exhaust|overwhelm|stress|charcha/.test(s);
  const rejected = /отказали|reject|rad etish/.test(s);
  const parents = /давят|давлени|родител|parent|ota-ona/.test(s);
  const first = rejected
    ? L("Отказ это больно, и злиться или грустить сейчас нормально. Он говорит о том, как сложился один конкурс в одном году, а не о твоей цене. Дай себе день-два без заявок.", "A rejection hurts, and it's fine to be angry or sad. It says how one competition went in one year, not what you are worth. Take a day or two away from applications.", "Rad javobi ogʻir, hozir jahl chiqishi yoki xafa boʻlish normal. U bir yildagi bitta tanlov natijasi, sening qadring emas. Bir-ikki kun arizalardan dam ol.")
    : tired
      ? L("Похоже, ты давно на пределе. Это не лень: столько всего одновременно тянуть тяжело любому.", "Sounds like you've been at your limit for a while. That isn't laziness: carrying this much at once is hard for anyone.", "Aftidan, anchadan beri kuching chegarasidasan. Bu dangasalik emas: shuncha narsani birga tortish har kimga ogʻir.")
      : parents
        ? L("Когда близкие давят, вдвойне тяжело: хочется и своего, и их не подвести. Обычно помогает показать им план с датами: тревоги становится меньше, когда видно, что всё идёт.", "Pressure from family is doubly hard: you want your own path and don't want to let them down. Showing them a plan with dates usually helps: people worry less when they see progress.", "Yaqinlar bosim qilsa, ikki barobar ogʻir: oʻz yoʻlingni ham xohlaysan, ularni ham xafa qilging kelmaydi. Odatda sanalari bor rejani koʻrsatish yordam beradi: ish ketayotgani koʻrinsa, xavotir kamayadi.")
        : L("Бояться нормально: ты вкладываешься во что-то большое, а результат зависит не только от тебя.", "Being scared is normal: you're investing in something big and the result isn't only in your hands.", "Qoʻrqish normal: katta ishga kuch sarflayapsan, natija esa faqat senga bogʻliq emas.");
  const good = c.unis.length ? summarize(c.unis.map((u) => assess(c.profile, u, { done: c.done, extra: c.extra }))).filter((x) => x.value >= 0.75).slice(0, 2).map((x) => x.label[c.l]) : [];
  const fact = good.length ? L(`Что у тебя уже есть: ${good.join(", ").toLowerCase()}. Это не исчезнет.`, `What you already have: ${good.join(", ").toLowerCase()}. That won't disappear.`, `Senda allaqachon bor: ${good.join(", ").toLowerCase()}. Bu yoʻqolmaydi.`) : "";
  const now = tired
    ? L("На сегодня: ничего не добавляй. Ляг вовремя и возьми один вечер без учёбы. Завтра выбери одно дело на 20 минут, остальное подождёт.", "For today: add nothing. Sleep on time and take one evening off. Tomorrow pick one 20-minute thing, the rest can wait.", "Bugun: hech narsa qoʻshma. Vaqtida uxla va bir oqshom oʻqishdan dam ol. Ertaga 20 daqiqalik bitta ish tanla, qolgani kutadi.")
    : L(`Страх уменьшается от маленького действия. Поставь таймер на 20 минут и сделай только это: ${small ? lower(small) : "открой список вузов и отметь один, который нравится больше всего"}.`, `Fear shrinks with small action. Set a 20-minute timer and do only this: ${small ? lower(small) : "open your list and mark the one university you like most"}.`, `Kichik harakat qoʻrquvni kamaytiradi. 20 daqiqaga taymer qoʻy va faqat shuni qil: ${small ? lower(small) : "roʻyxatni och va eng yoqqan bitta universitetni belgila"}.`);
  return [first, fact, now, L("Если так тянется уже несколько недель или пропали сон и аппетит, поговори с родителями, учителем или школьным психологом: это тоже часть подготовки.", "If this has lasted for weeks, or you can't sleep or eat, talk to your parents, a teacher or a school counsellor: that is part of preparing too.", "Bu bir necha haftadan beri davom etsa yoki uyqu va ishtaha yoʻqolsa, ota-onang, oʻqituvching yoki maktab psixologi bilan gaplash: bu ham tayyorgarlikning bir qismi.")].filter(Boolean).join("\n\n");
}

function hello(c: Ctx, L: Say) {
  const next = c.open[0]?.title[c.l];
  return [
    L("Я ментор Getin: помогаю выбрать вузы, собрать профиль и дойти до зачисления. Вижу твой профиль, список вузов и план.", "I'm the Getin mentor: I help you choose universities, build your profile and get to an offer. I can see your profile, list and plan.", "Men Getin mentoriman: universitet tanlash, profil yigʻish va qabulgacha yetib borishda yordam beraman. Profiling, roʻyxating va rejangni koʻraman."),
    next ? L(`Сейчас по плану: ${lower(next)}.`, `Next in your plan: ${lower(next)}.`, `Rejada hozir: ${lower(next)}.`) : "",
    L("Можешь попросить:\n• разобрать твой профиль\n• проверить список вузов\n• составить план на неделю\n• провести пробное интервью\n• рассказать про любой вуз, грант или экзамен", "You can ask me to:\n• review your profile\n• check your university list\n• plan your week\n• run a mock interview\n• tell you about any university, scholarship or test", "Mendan soʻrashing mumkin:\n• profilingni tahlil qilish\n• universitetlar roʻyxatini tekshirish\n• haftalik reja tuzish\n• sinov intervyu oʻtkazish\n• istalgan universitet, grant yoki imtihon haqida aytib berish"),
  ].filter(Boolean).join("\n\n");
}

function thanks(c: Ctx, L: Say) {
  const next = c.open[0]?.title[c.l];
  return next ? L(`Рад помочь! Дальше по плану: ${lower(next)}. Застрянешь, пиши.`, `Glad to help! Next in your plan: ${lower(next)}. Write if you get stuck.`, `Yordam berganimdan xursandman! Rejada keyingisi: ${lower(next)}. Qiynalsang, yoz.`) : L("Рад помочь! Пиши, когда понадоблюсь.", "Glad to help! Write any time.", "Yordam berganimdan xursandman! Kerak boʻlsam, yoz.");
}

// ---------- a niche idea ----------

/** What usually goes wrong with each kind of project, and the move that makes it count. */
function ideaCheck(x: NicheIdea, c: Ctx, L: Say) {
  const weak = {
    research: L("Исследование без чужой проверки выглядит как школьный реферат.", "Research nobody has checked reads like a school report.", "Hech kim tekshirmagan tadqiqot maktab referatiga oʻxshaydi."),
    product: L("Приложений без пользователей в заявках тысячи, сам код никого не удивит.", "Applications are full of apps with no users; code alone impresses nobody.", "Arizalarda foydalanuvchisiz ilovalar minglab, kodning oʻzi hech kimni hayron qoldirmaydi."),
    social: L("Помощь людям легко превращается в общие слова: «провели мероприятие, было полезно».", "Helping people easily turns into vague words: “we ran an event, it was useful”.", "Odamlarga yordam oson umumiy gapga aylanadi: «tadbir oʻtkazdik, foydali boʻldi»."),
    creative: L("Творческий проект без аудитории читается как хобби.", "A creative project without an audience reads as a hobby.", "Auditoriyasiz ijodiy loyiha xobbi boʻlib koʻrinadi."),
    startup: L("Стартап без первого платящего клиента для комиссии остаётся идеей.", "A startup without a first paying customer is still just an idea to the reader.", "Birinchi toʻlagan mijozsiz startap komissiya uchun faqat gʻoya."),
  }[x.type];
  const fix = {
    research: L("Найди одного преподавателя или аспиранта, который прочитает план и данные, и выложи результат туда, где его могут проверить.", "Find one lecturer or PhD student to read your plan and data, and publish the result where others can check it.", "Reja va maʼlumotlaringni oʻqiydigan bitta oʻqituvchi yoki doktorant top, natijani boshqalar tekshira oladigan joyga qoʻy."),
    product: L("Покажи черновую версию 10 людям в первые две недели и запиши, что ты изменил после их слов.", "Show a rough version to 10 people in the first two weeks and write down what you changed after hearing them.", "Dastlabki ikki haftada xom versiyani 10 kishiga koʻrsat va ularning gapidan keyin nimani oʻzgartirganingni yoz."),
    social: L("Выбери одну цифру «до и после» и измерь её ещё до старта.", "Pick one before-and-after number and measure it before you start.", "Bitta «oldin va keyin» raqamini tanla va boshlashdan oldin oʻlcha."),
    creative: L("Публикуй по расписанию и считай одно: сколько людей вернулось во второй раз.", "Publish on a schedule and count one thing: how many people came back a second time.", "Jadval bilan chiqar va bitta narsani sana: necha kishi ikkinchi marta qaytdi."),
    startup: L("Продай вручную трём людям, до сайта и логотипа.", "Sell by hand to three people before any website or logo.", "Sayt va logotipdan oldin uch kishiga qoʻlda sot."),
  }[x.type];
  const load = x.weeks >= 12 && c.profile.hoursPerWeek <= 6 ? L(`Рассчитано на ${x.weeks} недель, а у тебя ${c.profile.hoursPerWeek} ч. в неделю на всё вместе с экзаменами: сократи первую версию вдвое.`, `It's planned for ${x.weeks} weeks, and you have ${c.profile.hoursPerWeek} h a week for everything, tests included: halve the first version.`, `${x.weeks} haftaga moʻljallangan, senda esa imtihonlar bilan birga haftasiga ${c.profile.hoursPerWeek} soat bor: birinchi versiyani ikki barobar qisqartir.`) : "";
  return [
    `**${x.title}**`,
    `**${L("Сильное", "Strong", "Kuchli tomoni")}**\n${x.why} ${x.uniFit}`,
    `**${L("Слабое", "Weak", "Zaif tomoni")}**\n${[weak, load].filter(Boolean).join(" ")}`,
    `**${L("Как сделать заметнее", "How to make it stand out", "Qanday koʻzga tashlanadi")}**\n${fix}`,
    x.firstSteps[0] ? `${L("Проверь идею за неделю", "Test the idea in a week", "Gʻoyani bir haftada sina")}: ${lower(x.firstSteps[0])}. ${L("Если за неделю стало скучно, бери другую: лучше узнать это сейчас.", "If you're bored after a week, take another one: better to know now.", "Bir haftada zeriksang, boshqasini ol: buni hozir bilgan yaxshi.")}` : "",
  ].filter(Boolean).join("\n\n");
}

// ---------- pitfalls ----------

/** The student's own pitfalls, three at a time; asking again shows the next ones. */
function trapList(question: string, c: Ctx, L: Say, history: Turn[]) {
  const named = unisIn(question);
  const found = trapsFor(c.profile, named.length ? named : c.unis, c.date, c.l);
  // Asked about one university: what comes from it goes before what is true anyway.
  const anyway = named.length ? new Set(trapsFor(c.profile, [], c.date, c.l).map((x) => x.id)) : null;
  const all = anyway ? [...found.filter((x) => !anyway.has(x.id) && !x.wide), ...found.filter((x) => anyway.has(x.id) || x.wide)] : found;
  const told = history.filter((h) => h.role === "assistant").map((h) => h.text).join("\n");
  const fresh = all.filter((x) => !told.includes(x.title));
  const show = fresh.slice(0, 3);
  if (!show.length)
    return all.length
      ? L("Это все подводные камни, которые я нашёл под твой профиль и список. Добавь новый вуз или спроси про конкретный, и я проверю его.", "Those are all the pitfalls I found for your profile and list. Add a university or ask about one, and I'll check it.", "Profiling va roʻyxating boʻyicha topganlarimning hammasi shu. Yangi universitet qoʻsh yoki aniq birini soʻra, tekshiraman.")
      : L("Под твой нынешний профиль ничего опасного не вижу. Добавь вузы в список и отметь, нужна ли финпомощь: большинство ловушек связаны с ними.", "I see nothing dangerous for your profile as it is. Add universities to your list and say whether you need aid: most traps come from those.", "Hozirgi profiling uchun xavfli narsa koʻrmayapman. Roʻyxatga universitetlar qoʻsh va moliyaviy yordam kerakligini belgila: tuzoqlarning koʻpi shular bilan bogʻliq.");
  return [
    L("Вот что касается именно тебя и о чём обычно узнают слишком поздно:", "These touch you in particular, and people usually learn them too late:", "Bular aynan senga tegishli, odatda juda kech bilinadi:"),
    ...show.map((x, i) => `**${i + 1}. ${x.title}**\n${x.text}\n${x.source.url}`),
    fresh.length > show.length ? L(`Есть ещё ${fresh.length - show.length}. Напиши «ещё подводные камни».`, `There are ${fresh.length - show.length} more. Write “more pitfalls”.`, `Yana ${fresh.length - show.length} ta bor. «Yana yashirin qoidalar» deb yoz.`) : "",
    L("Проверено по этим ссылкам в декабре 2026. Перед подачей сверься ещё раз.", "Checked at these links in December 2026. Check again before you apply.", "2026-yil dekabrda shu havolalar boʻyicha tekshirilgan. Topshirishdan oldin yana bir bor qara."),
  ].filter(Boolean).join("\n\n");
}

// ---------- profile and list ----------

function audit(c: Ctx, L: Say) {
  const { profile, unis, l } = c;
  if (!unis.length) return L("Чтобы разобрать профиль честно, мне нужно с чем сравнивать. Добавь 3 вуза в список (раздел «Вузы»), и я покажу, чего не хватает для каждого.", "To review your profile honestly I need something to compare it with. Add 3 universities to your list and I'll show what each one is missing.", "Profilni halol tahlil qilish uchun solishtiradigan narsa kerak. Roʻyxatga 3 ta universitet qoʻsh, har biriga nima yetishmasligini koʻrsataman.");
  const list = unis.map((u) => assess(profile, u, { done: c.done, extra: c.extra }));
  const avg = Math.round(list.reduce((s, a) => s + a.value, 0) / list.length);
  const rows = summarize(list);
  const good = rows.filter((x) => x.value >= 0.75).sort((a, b) => b.value - a.value).slice(0, 3);
  const weak = rows.filter((x) => x.gain >= 1).slice(0, 3);
  const block = rows.filter((x) => x.blocks);
  return [
    L(`Если честно: заявка сейчас готова в среднем на ${avg}%. Это не шанс поступить, а то, сколько из нужного уже сделано.`, `Honestly: your application is ${avg}% ready on average. That's not your chance of admission, it's how much of what's needed is done.`, `Halol aytsam: arizang hozir oʻrtacha ${avg}% tayyor. Bu kirish ehtimoli emas, kerakli ishlarning qancha qismi bajarilgani.`),
    good.length ? `**${L("На что опираться", "What to build on", "Nimaga tayanish kerak")}**\n${good.map((x) => `• ${x.label[l]}${x.detail ? ` (${x.detail})` : ""}`).join("\n")}` : L("Сильной опоры пока нет, и это честный ответ. Начни с одного пункта ниже и доведи его до результата.", "There's no strong point yet, and that's the honest answer. Take one item below and finish it.", "Hozircha kuchli tayanch yoʻq, bu halol javob. Quyidagi bitta banddan boshlab, natijaga yetkaz."),
    weak.length ? `**${L("Что тянет вниз сильнее всего", "What pulls you down most", "Eng koʻp nima pastga tortyapti")}**\n${weak.map((x, i) => `${i + 1}. ${x.label[l]}${x.detail ? ` (${x.detail})` : ""}: ${lower(x.tip[l])} (+${Math.round(x.gain)}%)`).join("\n")}` : "",
    block.length ? L(`Без этого заявку не примут: ${block.map((x) => x.label.ru.toLowerCase()).join(", ")}.`, `Without these the application won't be accepted: ${block.map((x) => x.label.en.toLowerCase()).join(", ")}.`, `Bularsiz ariza qabul qilinmaydi: ${block.map((x) => x.label.uz.toLowerCase()).join(", ")}.`) : "",
    c.open[0] ? `${L("Первый шаг на этой неделе", "First step this week", "Shu haftadagi birinchi qadam")}: ${lower(c.open[0].title[l])}.` : "",
  ].filter(Boolean).join("\n\n");
}

const tierName = (t: string, L: Say) => (t === "dream" ? L("мечта", "dream", "orzu") : t === "target" ? L("реально", "target", "real") : L("запасной", "safety", "zaxira"));

function listCheck(c: Ctx, L: Say) {
  const { profile, unis, l } = c;
  const ideas = suggestUnis(profile);
  const show = (x: { uni: University; tier: string }) => `• ${shortUni(x.uni)} (${countryName(x.uni.country, l)}): ${tierName(x.tier, L)}`;
  if (!unis.length)
    return ideas.length
      ? `${L("В списке пока пусто. По твоему направлению и баллам я бы начал с этих", "Your list is empty. For your field and scores I'd start with these", "Roʻyxating hozircha boʻsh. Yoʻnalishing va ballaringga koʻra shulardan boshlardim")}:\n${ideas.map(show).join("\n")}\n\n${L("Открой каждый в разделе «Вузы» и оставь те, куда правда хочешь.", "Open each in Universities and keep the ones you really want.", "Har birini «Universitetlar» boʻlimida och va chindan xohlaganlaringni qoldir.")}`
      : L("Выбери направление в анкете, и я подберу вузы под него.", "Pick your field in the profile and I'll suggest universities for it.", "Anketada yoʻnalishni tanla, unga mos universitetlarni topaman.");
  const tiers = { dream: 0, target: 0, safety: 0 };
  for (const t of profile.targets) tiers[t.tier]++;
  const issues: string[] = [];
  if (tiers.dream > tiers.target + tiers.safety) issues.push(L("Слишком много «мечты»: если там откажут, останется мало вариантов.", "Too many dream schools: if they say no, little is left.", "«Orzu» juda koʻp: ular rad etsa, variant kam qoladi."));
  if (!tiers.safety) issues.push(L("Нет ни одного запасного вуза. Нужны 1–2, куда ты точно проходишь и где согласен учиться.", "No safety school. You need 1–2 where you clearly qualify and would be happy to study.", "Bitta ham zaxira universitet yoʻq. Aniq oʻtadigan va oʻqishga rozi boʻladigan 1–2 tasi kerak."));
  if (profile.needsFinancialAid) {
    const poor = unis.filter((u) => u.aidForInternationals === "limited").map(shortUni);
    if (poor.length) issues.push(L(`Тебе нужна финпомощь, а здесь её для иностранцев мало: ${poor.join(", ")}. Оставляй, только если есть отдельная стипендия.`, `You need aid, and these offer little to internationals: ${poor.join(", ")}. Keep them only with a separate scholarship.`, `Senga moliyaviy yordam kerak, bularda esa xorijliklarga u kam: ${poor.join(", ")}. Faqat alohida stipendiya boʻlsa qoldir.`));
    if (!unis.some((u) => u.aidForInternationals === "need_blind")) issues.push(L("Нет ни одного need-blind вуза, где просьба о деньгах не снижает шанс.", "No need-blind university, where asking for money doesn't hurt your chances.", "Pul soʻrash imkoniyatni kamaytirmaydigan need-blind universitet yoʻq."));
  }
  if (unis.length < 5) issues.push(L(`В списке ${unis.length}. Обычно подают в 8–12, чтобы не зависеть от одного решения.`, `Your list has ${unis.length}. Most people apply to 8–12 so that no single decision matters too much.`, `Roʻyxatda ${unis.length} ta. Bitta qarorga bogʻlanib qolmaslik uchun odatda 8–12 taga topshiriladi.`));
  if (new Set(unis.map((u) => u.country)).size === 1 && unis.length > 2) issues.push(L("Все вузы в одной стране. Добавь вторую: другие сроки, визы и деньги.", "All in one country. Add a second one: different deadlines, visas and money.", "Hammasi bitta davlatda. Ikkinchisini qoʻsh: muddat, viza va pul boshqacha."));
  return [
    `**${L("Твой список", "Your list", "Roʻyxating")}**: ${tiers.dream} ${tierName("dream", L)}, ${tiers.target} ${tierName("target", L)}, ${tiers.safety} ${tierName("safety", L)}.`,
    issues.length ? issues.map((x) => `• ${x}`).join("\n") : L("Баланс хороший, менять ничего срочно не нужно.", "The balance is good, nothing urgent to change.", "Balans yaxshi, shoshilinch oʻzgartirish shart emas."),
    ideas.length ? `**${L("Кого бы я добавил", "What I'd add", "Kimlarni qoʻshardim")}**\n${ideas.sort((a, b) => (a.tier === "safety" ? -1 : 0) - (b.tier === "safety" ? -1 : 0)).slice(0, 4).map(show).join("\n")}` : "",
    L("Уровни считаю по твоим баллам и месту вуза, это ориентир, а не обещание.", "Levels come from your scores and the university's rank: a guide, not a promise.", "Darajalar ballaring va universitet oʻrni boʻyicha hisoblangan: bu moʻljal, vaʼda emas."),
  ].filter(Boolean).join("\n\n");
}

// ---------- week plan ----------

function weekPlan(c: Ctx, L: Say) {
  const { profile, unis, extra, date, l } = c;
  const exams = examPlans(profile, unis, extra, date).slice(0, 2);
  const total = Math.max(3, profile.hoursPerWeek || 8) * 60;
  const n = extra.niche?.chosen ? activeMilestone(extra.niche) : undefined;
  const examMin = exams.length ? Math.min(90, Math.max(30, Math.round((total * (n || c.open.length ? 0.5 : 0.8)) / 4 / 5) * 5)) : 0;
  const deepMin = Math.min(120, Math.max(30, Math.round((total * 0.3) / 2 / 5) * 5));
  const deep = [
    ...(n?.tasks ?? []).slice(0, 2).map((t) => `${L("проект", "project", "loyiha")}: ${lower(t.title)}`),
    ...c.open.filter((s) => s.kind !== "standardized_test" && s.kind !== "english_test").slice(0, 3).map((s) => lower(s.title[l])),
  ];
  const start = new Date(`${date}T12:00:00`);
  const names = [L("Вс", "Sun", "Yak"), L("Пн", "Mon", "Dush"), L("Вт", "Tue", "Sesh"), L("Ср", "Wed", "Chor"), L("Чт", "Thu", "Pay"), L("Пт", "Fri", "Jum"), L("Сб", "Sat", "Shan")];
  const min = L("мин", "min", "daq");
  const kinds: Record<string, string[]> = {
    SAT: [L("SAT Math, слабая тема и разбор ошибок", "SAT Math: weakest topic and error review", "SAT Math: zaif mavzu va xatolar tahlili"), L("SAT Reading & Writing на время", "SAT Reading & Writing, timed", "SAT Reading & Writing, vaqtga")],
    IELTS: [L("IELTS Writing Task 2, одно эссе", "IELTS Writing Task 2, one essay", "IELTS Writing Task 2, bitta esse"), L("IELTS Reading и Listening на время", "IELTS Reading and Listening, timed", "IELTS Reading va Listening, vaqtga")],
  };
  let e = 0, d = 0, used = 0;
  const lines: string[] = [];
  for (let i = 1; i <= 7; i++) {
    const day = new Date(start); day.setDate(start.getDate() + i);
    const label = `${names[day.getDay()]} ${String(day.getDate()).padStart(2, "0")}.${String(day.getMonth() + 1).padStart(2, "0")}`;
    if (day.getDay() === 0) { lines.push(`• ${label}: ${L("отдых, без учёбы", "rest, no study", "dam olish, oʻqishsiz")}`); continue; }
    const isDeep = (day.getDay() === 3 || day.getDay() === 6) && deep.length > 0;
    if (isDeep || !exams.length) {
      const x = deep.length ? deep[d++ % deep.length] : L("английский: чтение и 20 новых слов", "English: reading and 20 new words", "ingliz tili: oʻqish va 20 ta yangi soʻz");
      lines.push(`• ${label}: ${x} (${deepMin} ${min})`); used += deepMin;
    } else {
      const ex = exams[e % exams.length];
      const set = kinds[ex.test] ?? [`${ex.test}`];
      lines.push(`• ${label}: ${set[Math.floor(e / exams.length) % set.length]} (${examMin} ${min})`); e++; used += examMin;
    }
  }
  const goal = exams[0] ? L(`Главная цель недели: ${exams[0].test}${exams[0].current ? `, сейчас ${exams[0].current}` : ""}, нужно ${exams[0].target}${exams[0].daysLeft ? `, осталось ${exams[0].daysLeft} дн.${exams[0].dateIsSuggested ? " до ближайшей удобной даты" : ""}` : ""}.`, `Main goal this week: ${exams[0].test}${exams[0].current ? `, now ${exams[0].current}` : ""}, target ${exams[0].target}${exams[0].daysLeft ? `, ${exams[0].daysLeft} days left${exams[0].dateIsSuggested ? " to the next good date" : ""}` : ""}.`, `Haftaning asosiy maqsadi: ${exams[0].test}${exams[0].current ? `, hozir ${exams[0].current}` : ""}, kerak ${exams[0].target}${exams[0].daysLeft ? `, ${exams[0].daysLeft} kun qoldi${exams[0].dateIsSuggested ? " (eng yaqin qulay sanagacha)" : ""}` : ""}.`) : "";
  return [goal, lines.join("\n"), L(`Всего около ${Math.round(used / 60)} ч, у тебя в анкете ${profile.hoursPerWeek} ч в неделю. Пропустишь день, не догоняй: просто иди дальше.`, `About ${Math.round(used / 60)} h in total; your profile says ${profile.hoursPerWeek} h a week. If you miss a day, don't catch up, just go on.`, `Jami taxminan ${Math.round(used / 60)} soat, anketangda haftasiga ${profile.hoursPerWeek} soat. Bir kun oʻtkazib yuborsang, quvib yetma, davom et.`)].filter(Boolean).join("\n\n");
}

// ---------- universities ----------

const UNI_CARD: Record<string, string> = {
  mit: "uni-mit", harvard: "uni-harvard", stanford: "uni-stanford", yale: "uni-yale-princeton", princeton: "uni-yale-princeton", oxford: "uni-oxbridge", cambridge: "uni-oxbridge",
  imperial: "uni-imperial-ucl-lse", ucl: "uni-imperial-ucl-lse", lse: "uni-imperial-ucl-lse", nus: "uni-nus-ntu", ntu: "uni-nus-ntu", kaist: "uni-kaist", postech: "uni-kaist", "seoul-national": "uni-kaist", yonsei: "uni-kaist",
  toronto: "canada", ubc: "canada", mcgill: "canada", khalifa: "uae-nyuad", eth: "eth-epfl-nl", epfl: "eth-epfl-nl", "tu-delft": "eth-epfl-nl", uva: "eth-epfl-nl", tum: "germany-entry", lmu: "germany-entry", heidelberg: "germany-entry", "rwth-aachen": "germany-entry",
};
const aid = (u: University, L: Say) =>
  u.aidForInternationals === "need_blind" ? L("need-blind для иностранцев: просьба о помощи не снижает шанс", "need-blind for internationals: asking for aid doesn't hurt", "xorijliklarga need-blind: yordam soʻrash imkoniyatni kamaytirmaydi")
    : u.aidForInternationals === "need_aware" ? L("помощь иностранцам есть, но просьба о ней учитывается при решении", "aid exists for internationals, but asking for it counts in the decision", "xorijliklarga yordam bor, lekin soʻrash qarorda hisobga olinadi")
      : L("помощи иностранцам мало, ищи отдельную стипендию", "little aid for internationals, look for a separate scholarship", "xorijliklarga yordam kam, alohida stipendiya qidir");
const dlName = (t: string, L: Say) => (t === "early" ? L("ранняя подача", "early", "erta topshirish") : t === "ucas" ? "UCAS" : L("обычная подача", "regular", "oddiy muddat"));

function uniCard(u: University, c: Ctx, L: Say) {
  const { profile, l, date } = c;
  const a = assess(profile, u, { done: c.done, extra: c.extra });
  const gaps = summarize([a]).filter((x) => x.gain >= 1).slice(0, 4);
  const subs = subjectsOf(profile).map((s) => [s, subjectPlace(u.id, s)] as const).filter(([, p]) => p);
  const dls = seasonDeadlines(u, profile.graduationYear, new Date(`${date}T12:00:00`)).filter((d) => d.days >= 0).sort((x, y) => x.days - y.days);
  const card = KB.find((k) => k.id === UNI_CARD[u.id]);
  const mine = profile.targets.some((t) => t.universityId === u.id);
  return [
    `**${u.name}** · ${countryName(u.country, l)} · QS #${u.qsRank}${subs.length ? ` · ${subs.map(([s, p]) => `${subjectName(s, l)} #${p}`).join(", ")}` : ""}`,
    `${L("Деньги", "Money", "Pul")}: ${aid(u, L)}.`,
    `${L("Что смотрят", "What they look at", "Nimaga qarashadi")}:\n${u.requirements.filter((r) => r.importance !== "not_used").slice(0, 5).map((r) => `• ${tx(r.note, l)}`).join("\n")}`,
    dls.length ? `${L("Твои сроки", "Your deadlines", "Muddatlaring")}: ${dls.map((d) => `${dlName(d.type, L)} ${dm(d.date)}`).join(", ")}.` : "",
    `${L(`Твоя заявка сюда готова на ${a.value}% (это не шанс поступить)`, `Your application here is ${a.value}% ready (not your chance of admission)`, `Bu yerga arizang ${a.value}% tayyor (bu kirish ehtimoli emas)`)}.${gaps.length ? ` ${L("Поднимут её сильнее всего", "What raises it most", "Uni eng koʻp oshiradi")}:\n${gaps.map((x) => `• ${x.label[l]}${x.detail ? ` (${x.detail})` : ""}: +${Math.round(x.gain)}%`).join("\n")}` : ""}`,
    card ? `**${localCard(card, l).title}**\n${localCard(card, l).text}` : "",
    `${mine ? "" : `${L("Его ещё нет в твоём списке: добавь в разделе «Вузы», и дорожная карта учтёт его.", "It isn't on your list yet: add it in Universities and your roadmap will include it.", "U hali roʻyxatingda yoʻq: «Universitetlar» boʻlimida qoʻsh, yoʻl xaritang uni hisobga oladi.")} `}${L("Требования и даты сверяй на официальном сайте", "Check requirements and dates on the official site", "Talab va sanalarni rasmiy saytda tekshir")}: ${u.officialUrl}`,
  ].filter(Boolean).join("\n\n");
}

function compare(a: University, b: University, c: Ctx, L: Say) {
  const { profile, l } = c;
  const subs = subjectsOf(profile);
  const line = (u: University) => {
    const r = assess(profile, u, { done: c.done, extra: c.extra });
    return [`**${shortUni(u)}** (${countryName(u.country, l)})`, `• QS #${u.qsRank}${subs.map((s) => (subjectPlace(u.id, s) ? `, ${subjectName(s, l)} #${subjectPlace(u.id, s)}` : "")).join("")}`, `• ${L("Деньги", "Money", "Pul")}: ${aid(u, L)}`, `• ${L("Готовность заявки", "Application ready", "Ariza tayyorligi")}: ${r.value}%`].join("\n");
  };
  const place = (u: University) => Number(String(subs[0] ? subjectPlace(u.id, subs[0]) ?? "999" : "999").match(/\d+/)?.[0] ?? 999);
  const money = { need_blind: 0, need_aware: 1, limited: 2 };
  const byMoney = profile.needsFinancialAid && money[a.aidForInternationals] !== money[b.aidForInternationals] ? (money[a.aidForInternationals] < money[b.aidForInternationals] ? a : b) : null;
  const byField = place(a) !== place(b) ? (place(a) < place(b) ? a : b) : null;
  const field = majorName(profile, l);
  const pick = byMoney
    ? L(`Тебе нужна финпомощь, поэтому я бы ставил выше ${shortUni(byMoney)}: там с деньгами для иностранцев лучше.`, `You need aid, so I'd rank ${shortUni(byMoney)} higher: it treats internationals better on money.`, `Senga moliyaviy yordam kerak, shuning uchun ${shortUni(byMoney)}ni yuqoriroq qoʻyardim: xorijliklarga pul masalasida yaxshiroq.`)
    : byField ? L(`По направлению «${field}» сильнее ${shortUni(byField)}.`, `For ${field}, ${shortUni(byField)} is stronger.`, `«${field}» yoʻnalishi boʻyicha ${shortUni(byField)} kuchliroq.`)
      : L("По данным они очень близки, поэтому решают программа, город и цена.", "On the data they're very close, so the course, city and price decide.", "Maʼlumotlar boʻyicha juda yaqin, shuning uchun dastur, shahar va narx hal qiladi.");
  return [line(a), line(b), pick, L("Прежде чем решать, открой страницы своей программы в обоих и сравни предметы первого курса: разница видна сразу.", "Before deciding, open your course page at both and compare first-year modules: the difference shows at once.", "Qaror qilishdan oldin ikkalasida ham dasturing sahifasini och va birinchi kurs fanlarini solishtir: farq darrov koʻrinadi.")].join("\n\n");
}

// ---------- mock interview ----------

const QUESTIONS = (c: Ctx): string[] => {
  const L = say(c.l);
  const uni = c.unis[0] ? shortUni(c.unis[0]) : L("этот вуз", "this university", "shu universitet");
  const m = majorName(c.profile, c.l) || L("эта специальность", "this field", "shu yoʻnalish");
  const project = c.extra.niche?.chosen?.title ?? c.profile.activities.find((a) => a.title)?.title;
  return [
    L("Расскажи о себе. Не биографию, а то, чем ты живёшь сейчас.", "Tell me about yourself. Not your CV, but what you care about right now.", "Oʻzing haqingda gapirib ber. Tarjimayi hol emas, hozir nima bilan yashayotganingni."),
    L(`Почему именно «${m}»? Когда это стало ясно?`, `Why ${m}? When did you realise it?`, `Nega aynan «${m}»? Buni qachon tushunding?`),
    project ? L(`Расскажи про «${project}». Что было самым трудным и что изменилось благодаря тебе?`, `Tell me about “${project}”. What was the hardest part, and what changed because of you?`, `«${project}» haqida gapirib ber. Eng qiyini nima edi va sen tufayli nima oʻzgardi?`) : L("Расскажи о деле, которым гордишься. Что изменилось благодаря тебе?", "Tell me about something you did that you're proud of. What changed because of you?", "Faxrlanadigan ishing haqida gapirib ber. Sen tufayli nima oʻzgardi?"),
    L("Когда у тебя что-то не получилось? Что было потом?", "Tell me about a time something didn't work out. What did you do next?", "Qachon biror ishing oʻxshamagan? Keyin nima qilding?"),
    L(`Почему ${uni}? Чего ты не найдёшь в другом месте?`, `Why ${uni}? What can't you find anywhere else?`, `Nega ${uni}? Boshqa joyda topa olmaydigan narsang nima?`),
  ];
};
const MARK = /(?:Вопрос|Question|Savol) ([1-5])\/5/;

function interviewStep(history: Turn[]) {
  const last = [...history].reverse().find((h) => h.role === "assistant");
  const m = last?.text.match(MARK);
  return m ? Number(m[1]) : 0;
}

function askQuestion(n: number, c: Ctx) {
  const L = say(c.l);
  const intro = n === 1 ? `${L("Начинаем. 5 вопросов, отвечай как вслух, лучше на английском: 60–150 слов. Напиши «стоп», чтобы закончить.", "Let's start. 5 questions, answer as you would out loud: 60–150 words. Write “stop” to finish.", "Boshladik. 5 ta savol, ovoz chiqarib aytganingdek javob ber, inglizcha boʻlsa yaxshi: 60–150 soʻz. Tugatish uchun «toʻxta» deb yoz.")}\n\n` : "";
  return `${intro}**${L("Вопрос", "Question", "Savol")} ${n}/5**\n${QUESTIONS(c)[n - 1]}`;
}

function judge(answer: string) {
  const s = plain(answer);
  const words = s.split(/\s+/).filter(Boolean).length;
  return {
    words,
    long: words >= 45 && words <= 200,
    concrete: /\d/.test(s) || /[^.!?\n]\s+[A-ZА-Я][a-zа-я]{2,}/.test(answer),
    story: /когда|однажды|например|в прошлом|тогда|when|once|for example|last (?:year|spring|summer|month|week)|one day|masalan|bir kuni|o'tgan|paytda/.test(s),
    insight: /понял|поняла|научил|осознал|изменил|теперь я|realis|realiz|learn|taught|changed|understood|tushundim|o'rgandim|angladim|o'zgar/.test(s),
    cliche: /passionate|hard.?working|since (?:i was a )?child|с детства|трудолюбив|целеустремл|make a difference|изменить мир|bolalikdan|mehnatsevar/.test(s),
  };
}

function nextQuestion(answer: string, n: number, history: Turn[], c: Ctx) {
  const L = say(c.l);
  const j = judge(answer);
  const score = 1 + [j.long, j.concrete, j.story, j.insight].filter(Boolean).length - (j.cliche ? 1 : 0);
  const good = [j.concrete && L("есть конкретика", "it's specific", "aniqlik bor"), j.story && L("есть история, а не лозунг", "there's a story, not a slogan", "shior emas, voqea bor"), j.insight && L("видно, что ты понял о себе", "it shows what you learned", "nimani anglaganing koʻrinadi")].filter(Boolean);
  const fix = [
    j.words < 45 && L(`Коротко (${j.words} слов): собеседнику не за что зацепиться. Добавь одну сцену.`, `Short (${j.words} words): the interviewer has nothing to hold on to. Add one scene.`, `Qisqa (${j.words} ta soʻz): suhbatdosh ilinadigan narsa yoʻq. Bitta sahna qoʻsh.`),
    j.words > 200 && L("Длинно. Вслух это больше двух минут, оставь одну мысль.", "Long. Out loud that's over two minutes, keep one idea.", "Uzun. Ovoz chiqarib aytganda ikki daqiqadan oshadi, bitta fikrni qoldir."),
    !j.concrete && L("Нет ни цифр, ни имён, ни названий. Добавь хотя бы одно.", "No numbers or names. Add at least one.", "Raqam ham, ism ham yoʻq. Hech boʻlmasa bittasini qoʻsh."),
    !j.story && L("Начни с одного случая: где, когда, что произошло.", "Open with one moment: where, when, what happened.", "Bitta voqeadan boshla: qayerda, qachon, nima boʻldi."),
    !j.insight && L("Закончи тем, что это изменило в тебе.", "End with what it changed in you.", "Bu senda nimani oʻzgartirgani bilan yakunla."),
    j.cliche && L("Убери общие слова вроде «с детства» и «passionate»: так говорят почти все.", "Drop stock phrases like “passionate” or “since childhood”: almost everyone says them.", "«Bolalikdan», «passionate» kabi umumiy soʻzlarni olib tashla: deyarli hamma shunday deydi."),
  ].filter(Boolean).slice(0, 2);
  const review = `${L("Оценка", "Score", "Baho")}: ${Math.max(1, score)}/5.${good.length ? ` ${L("Хорошо", "Good", "Yaxshi")}: ${good.join(", ")}.` : ""}${fix.length ? `\n${fix.map((x) => `• ${x}`).join("\n")}` : ""}`;
  if (n < 5) return `${review}\n\n${askQuestion(n + 1, c)}`;
  const past = history.filter((h) => h.role === "assistant").map((h) => Number(h.text.match(/(?:Оценка|Score|Baho): ([1-5])\/5/)?.[1])).filter(Boolean).slice(-4);
  const all = [...past, Math.max(1, score)];
  return `${review}\n\n${L("Это был последний вопрос", "That was the last question", "Bu oxirgi savol edi")}. ${L("Средняя оценка", "Average", "Oʻrtacha baho")}: ${(all.reduce((a, b) => a + b, 0) / all.length).toFixed(1)}/5.\n\n${L("Теперь запиши ответы на диктофон и переслушай: где читаешь по памяти, там звучит неживо. Без ИИ я проверяю только длину, конкретику и структуру, поэтому смысл пусть послушает кто-то из взрослых или друзей.", "Now record your answers and listen back: wherever you recite, it sounds flat. Without AI I only check length, detail and structure, so ask an adult or a friend to judge the content.", "Endi javoblaringni diktofonga yozib, qayta tingla: yodlagan joying jonsiz eshitiladi. AIsiz men faqat uzunlik, aniqlik va tuzilishni tekshiraman, mazmunini kattalar yoki doʻsting tinglasin.")}`;
}
