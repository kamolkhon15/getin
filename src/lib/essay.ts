import { gradeFacts } from "./schoolYears";
import { uzOn } from "@/lib/lang";
/**
 * Essay checker. Local analysis runs instantly on every keystroke-free "Check" press; in the artifact viewer
 * Claude adds a deeper read with the same output shape (EssayReview).
 */
import { homeName } from "./countries";
import { majorName, majorNames, trackOf } from "./fields";
import type { EssayDoc, EssayReview, Locale, NicheState, StudentProfile } from "./types";

export const PROMPTS: { kind: EssayDoc["kind"]; limit: number; unit: "words" | "chars"; ru: string; en: string; uz: string }[] = [
  { kind: "common_app", limit: 650, unit: "words", ru: "Common App №1: история, бэкграунд, идентичность или талант, без которых твоя заявка неполная", en: "Some students have a background, identity, interest, or talent that is so meaningful they believe their application would be incomplete without it. If this sounds like you, then please share your story.", uz: "Common App №1: arizangni toʻliq qiladigan hikoya, kelib chiqish, oʻziga xoslik yoki isteʼdod" },
  { kind: "common_app", limit: 650, unit: "words", ru: "Common App №2: препятствие или неудача и чему ты научился", en: "The lessons we take from obstacles we encounter can be fundamental to later success. Recount a time when you faced a challenge, setback, or failure. How did it affect you, and what did you learn from the experience?", uz: "Common App №2: toʻsiq yoki muvaffaqiyatsizlik va undan nimani oʻrganding" },
  { kind: "common_app", limit: 650, unit: "words", ru: "Common App №3: когда ты поставил под сомнение убеждение или идею", en: "Reflect on a time when you questioned or challenged a belief or idea. What prompted your thinking? What was the outcome?", uz: "Common App №3: biror eʼtiqod yoki gʻoyaga shubha bilan qaragan paytingni" },
  { kind: "common_app", limit: 650, unit: "words", ru: "Common App №4: за что ты благодарен и как это повлияло на тебя", en: "Reflect on something that someone has done for you that has made you happy or thankful in a surprising way. How has this gratitude affected or motivated you?", uz: "Common App №4: nima uchun minnatdorsan va bu senga qanday taʼsir qildi" },
  { kind: "common_app", limit: 650, unit: "words", ru: "Common App №5: достижение или событие, которое запустило личный рост", en: "Discuss an accomplishment, event, or realization that sparked a period of personal growth and a new understanding of yourself or others.", uz: "Common App №5: shaxsiy oʻsishni boshlab bergan yutuq yoki voqea" },
  { kind: "common_app", limit: 650, unit: "words", ru: "Common App №6: тема, от которой ты теряешь счёт времени", en: "Describe a topic, idea, or concept you find so engaging that it makes you lose all track of time. Why does it captivate you? What or who do you turn to when you want to learn more?", uz: "Common App №6: vaqtni unutib qoʻyadigan mavzu" },
  { kind: "common_app", limit: 650, unit: "words", ru: "Common App №7: тема на твой выбор", en: "Share an essay on any topic of your choice. It can be one you've already written, one that responds to a different prompt, or one of your own design.", uz: "Common App №7: oʻzing tanlagan mavzu" },
  { kind: "ucas", limit: 4000, unit: "chars", ru: "UCAS: почему этот курс, как учёба подготовила, что ещё ты сделал (3 вопроса, 4000 символов)", en: "UCAS personal statement: why this course, how your studies prepared you, what else you've done (3 questions, 4,000 characters)", uz: "UCAS: nega aynan shu kurs, oʻqish seni qanday tayyorladi, yana nima qilding (3 ta savol, 4000 belgi)" },
  { kind: "supplement", limit: 250, unit: "words", ru: "Дополнительное эссе: «Почему этот вуз?»", en: "Supplemental: \"Why us?\"", uz: "Qoʻshimcha esse: «Nega aynan shu universitet?»" },
];

const CLICHES = [
  "since i was a child", "ever since i was", "i have always been", "i've always been", "passionate about", "make a difference", "change the world",
  "dream come true", "hard work pays off", "outside the box", "comfort zone", "in today's society", "in today's world", "webster", "dictionary defines",
  "i learned that", "this experience taught me", "at the end of the day", "everything happens for a reason", "follow my dreams", "my journey",
  "с самого детства", "всегда мечтал", "изменить мир", "зона комфорта", "этот опыт научил меня",
];
const TELL = ["passionate", "hardworking", "hard-working", "dedicated", "motivated", "determined", "responsible", "curious", "ambitious", "driven", "unique", "amazing", "incredible", "creative person"];
const FILLER = ["very", "really", "just", "things", "stuff", "a lot", "basically", "actually", "literally"];
const REFLECT = ["realized", "realised", "understood", "learned", "learnt", "noticed", "changed", "now i", "today i", "i still", "i began", "taught me", "понял", "осознал"];

const words = (s: string) => (s.match(/[\p{L}\p{N}'’-]+/gu) ?? []).length;
const sentences = (s: string) => s.split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter((x) => words(x) > 0);

export function stats(text: string) {
  const ws = words(text);
  const ss = sentences(text);
  const lens = ss.map(words);
  const avg = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 0;
  const sd = lens.length ? Math.sqrt(lens.reduce((a, b) => a + (b - avg) ** 2, 0) / lens.length) : 0;
  const paras = text.split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean);
  return { words: ws, chars: text.length, sentences: ss.length, paragraphs: paras.length, avg: Math.round(avg * 10) / 10, sd: Math.round(sd * 10) / 10, ss, paras };
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function localReview(doc: EssayDoc, l: Locale, profile?: StudentProfile | null): EssayReview {
  const ru = l === "ru";
  const text = doc.text.trim();
  const low = text.toLowerCase();
  const s = stats(text);
  const isRu = /[а-яё]/i.test(text) && (text.match(/[а-яё]/gi) ?? []).length > text.length * 0.3;
  // Uzbek in Latin script: oʻ/gʻ letters and very common Uzbek words (an English essay has none of these).
  const uzWords = (low.match(/[og][ʻ‘'’ʼ`](?=[a-z])|\b(va|bilan|uchun|men|edi|bu|lekin|hamda|qilib|kerak|emas|yoki)\b/g) ?? []).length;
  const isUz = !isRu && /\b(va|bilan|uchun|men)\b/.test(low) && uzWords > s.words * 0.08;
  const fixes: EssayReview["fixes"] = [];
  const strengths: string[] = [];
  const unit = doc.kind === "ucas" ? "chars" : "words";
  const size = unit === "chars" ? s.chars : s.words;

  // hook
  const first = s.ss[0] ?? "";
  let hook = 60;
  if (/^(i am|i have|my name|hello|since|ever since|webster|the dictionary)/i.test(first)) { hook -= 25; fixes.push({ issue: ru ? "Скучное начало" : uzOn() ? "Zerikarli boshlanish" : "Flat opening", how: ru ? "Начни с конкретной сцены: место, действие, звук. Читатель должен оказаться внутри момента с первой строки." : uzOn() ? "Aniq sahnadan boshla: joy, harakat, tovush. Oʻquvchini oʻsha lahzaga tushir." : "Open with a concrete scene: a place, an action, a sound. Drop the reader into the moment.", quote: first.slice(0, 140) }); }
  if (words(first) <= 14 && words(first) > 0) hook += 15;
  if (/["“«]/.test(first) || /\d/.test(first)) hook += 10;
  if (words(first) > 35) { hook -= 15; fixes.push({ issue: ru ? "Первое предложение слишком длинное" : uzOn() ? "Birinchi gap juda uzun" : "First sentence is too long", how: ru ? "Разбей на 2 коротких. Первая фраза до 15 слов цепляет сильнее." : uzOn() ? "Uni boʻl. 15 soʻzdan qisqa boshlanish koʻproq eʼtibor tortadi." : "Split it. An opener under 15 words hooks harder.", quote: first.slice(0, 140) }); }

  // specificity
  const digits = (text.match(/\d+/g) ?? []).length;
  const proper = (text.match(/(?<=[a-zа-я,;] )[A-ZА-Я][a-zа-я]+/g) ?? []).length;
  const quotes = (text.match(/["“”«»]/g) ?? []).length / 2;
  const spec = clamp(35 + Math.min(25, digits * 5) + Math.min(25, proper * 2.5) + Math.min(15, quotes * 5));
  if (spec >= 70) strengths.push(ru ? "Есть конкретика: цифры, имена, детали. Это делает историю живой." : uzOn() ? "Aniqlik bor: raqamlar, ismlar, tafsilotlar. Ular hikoyani jonlantiradi." : "Concrete details: numbers, names, specifics make it real.");
  else fixes.push({ issue: ru ? "Мало конкретики" : uzOn() ? "Aniqlik yetishmaydi" : "Not enough specifics", how: ru ? "Добавь 3 детали, которые знаешь только ты: точное место, цифру, чью-то фразу. «Помогал детям» → «каждую субботу объяснял дроби 11-летнему Тимуру»." : uzOn() ? "Faqat sen biladigan 3 ta tafsilot qoʻsh: aniq joy, raqam, kimningdir soʻzlari. \"Bolalarga yordam berdim\" → \"har shanba 11 yoshli Temurga kasrlarni tushuntirardim\"." : "Add 3 details only you know: an exact place, a number, someone's words. \"Helped kids\" → \"every Saturday I explained fractions to 11-year-old Timur\"." });

  // show vs tell
  const tells = TELL.filter((w) => low.includes(w));
  const cl = CLICHES.filter((c) => low.includes(c));
  let voice = Math.max(20, 88 - tells.length * 6 - cl.length * 6);
  if (tells.length) fixes.push({ issue: ru ? "Рассказываешь, а не показываешь" : uzOn() ? "Koʻrsatish oʻrniga aytib berish" : "Telling, not showing", how: ru ? `Слова ${tells.slice(0, 3).map((w) => `«${w}»`).join(", ")} ничего не доказывают. Замени каждое сценой, где это качество видно без слов.` : uzOn() ? `${tells.slice(0, 3).map((w) => `"${w}"`).join(", ")} kabi soʻzlar hech narsani isbotlamaydi. Har birini buni koʻrsatadigan sahna bilan almashtir.` : `Words like ${tells.slice(0, 3).map((w) => `"${w}"`).join(", ")} prove nothing. Replace each with a scene that shows it.` });
  if (cl.length) fixes.push({ issue: ru ? "Клише" : uzOn() ? "Siyqa iboralar" : "Clichés", how: ru ? `Приёмная комиссия видела это тысячи раз: ${cl.slice(0, 3).map((w) => `«${w}»`).join(", ")}. Скажи то же самое своими словами и через свой опыт.` : uzOn() ? `Qabul komissiyasi bularni minglab marta oʻqigan: ${cl.slice(0, 3).map((w) => `"${w}"`).join(", ")}. Buni oʻz tajribang orqali, oʻzingcha ayt.` : `Admissions has read these thousands of times: ${cl.slice(0, 3).map((w) => `"${w}"`).join(", ")}. Say it your own way, through your own experience.` });
  const fill = FILLER.reduce((n, w) => n + (low.match(new RegExp(`\\b${w}\\b`, "g"))?.length ?? 0), 0);
  if (fill > s.words / 60) { voice -= 8; fixes.push({ issue: ru ? "Слова-паразиты" : uzOn() ? "Ortiqcha soʻzlar" : "Filler words", how: ru ? `${fill} раз: very, really, just, things… Вычеркни их, текст станет сильнее и освободит место.` : uzOn() ? `${fill} marta: very, really, just, things… Ularni olib tashla, joy ochiladi va matn oʻtkirroq yangraydi.` : `${fill} times: very, really, just, things… Cut them to make room and sound sharper.` }); }

  // reflection
  const refl = REFLECT.filter((w) => low.includes(w)).length;
  const lastPara = (s.paras[s.paras.length - 1] ?? "").toLowerCase();
  let reflection = clamp(40 + refl * 12 + (REFLECT.some((w) => lastPara.includes(w)) ? 15 : 0));
  if (reflection < 60) fixes.push({ issue: ru ? "Мало рефлексии" : uzOn() ? "Mulohaza kam" : "Little reflection", how: ru ? "Эссе не про событие, а про то, как ты изменился. Добавь абзац: что ты понял о себе и что делаешь иначе сейчас." : uzOn() ? "Esse voqea haqida emas, sen qanday oʻzgarganing haqida. Qoʻsh: oʻzing haqingda nimani tushunding va endi nimani boshqacha qilasan." : "The essay is about how you changed, not the event. Add: what you understood about yourself and what you do differently now." });
  else strengths.push(ru ? "Есть рефлексия: видно, как ты изменился." : uzOn() ? "Mulohaza bor: qanday oʻzgarganing koʻrinib turibdi." : "There's reflection: we see how you changed.");
  if (cl.includes("i learned that") || cl.includes("this experience taught me")) reflection -= 10;

  // structure
  let structure = 70;
  if (s.paragraphs < 3 && s.words > 200) { structure -= 25; fixes.push({ issue: ru ? "Сплошной текст" : uzOn() ? "Matn xat boshilarga boʻlinmagan" : "Wall of text", how: ru ? "Раздели на 4–6 абзацев: сцена, контекст, поворот, что изменилось, куда дальше." : uzOn() ? "4–6 ta xat boshiga boʻl: sahna, kontekst, burilish, oʻzgarish, keyin nima." : "Split into 4–6 paragraphs: scene, context, turn, change, what's next." }); }
  if (s.sd < 4 && s.sentences > 6) { structure -= 10; fixes.push({ issue: ru ? "Однообразный ритм" : uzOn() ? "Bir xil ritm" : "Monotone rhythm", how: ru ? "Все предложения одной длины. Добавь одно очень короткое (3–5 слов) после длинного: так ставится акцент." : uzOn() ? "Gaplar bir xil uzunlikda. Urgʻu uchun uzun gapdan keyin juda qisqasini (3–5 soʻz) qoʻy." : "Sentences are all the same length. Drop a very short one (3–5 words) after a long one for emphasis." }); }
  else if (s.sd >= 6) { structure += 10; strengths.push(ru ? "Хороший ритм: длинные и короткие предложения чередуются." : uzOn() ? "Yaxshi ritm: uzun va qisqa gaplar almashinib keladi." : "Good rhythm: long and short sentences alternate."); }
  const iStarts = s.ss.filter((x) => /^I\b/.test(x)).length;
  if (s.sentences > 5 && iStarts / s.sentences > 0.4) { structure -= 10; fixes.push({ issue: ru ? "Слишком много предложений с «I»" : uzOn() ? "Juda koʻp gap \"I\" bilan boshlanadi" : "Too many sentences start with \"I\"", how: ru ? `${iStarts} из ${s.sentences}. Начинай с действия, места или времени.` : uzOn() ? `${s.sentences} tadan ${iStarts} tasi. Oʻrniga harakat, joy yoki vaqtdan boshla.` : `${iStarts} of ${s.sentences}. Start with an action, place or time instead.` }); }

  // language
  const passive = (text.match(/\b(was|were|been|being|is|are)\s+\w+ed\b/gi) ?? []).length;
  let language = clamp(85 - passive * 4 - (s.avg > 28 ? 15 : 0));
  if (passive > 3) fixes.push({ issue: ru ? "Пассивный залог" : uzOn() ? "Majhul nisbat" : "Passive voice", how: ru ? `${passive} конструкций вроде «was organized». Пиши «I organized»: так ты главный герой.` : uzOn() ? `"was organized" kabi ${passive} ta qurilma. "I organized" deb yoz: bosh qahramon – sen.` : `${passive} constructions like "was organized". Write "I organized": you're the protagonist.` });
  if (isUz) { language -= 30; fixes.unshift({ issue: ru ? "Эссе на узбекском" : uzOn() ? "Esse oʻzbek tilida" : "Essay is in Uzbek", how: ru ? "Подавать нужно на английском. Черновик можно писать на узбекском, но финальную версию пиши сразу на английском, не переводчиком." : uzOn() ? "Arizalar uchun ingliz tili kerak. Qoralamani oʻzbekcha yozsang boʻladi, lekin yakuniy variantni tarjimon orqali emas, oʻzing inglizcha yoz." : "Applications need English. Draft in Uzbek if you like, but write the final in English yourself, not via a translator." }); }
  if (isRu) { language -= 30; fixes.unshift({ issue: ru ? "Эссе на русском" : uzOn() ? "Esse rus tilida" : "Essay is in Russian", how: ru ? "Подавать нужно на английском. Можно писать черновик на русском, но финальную версию пиши сразу на английском, не переводчиком." : uzOn() ? "Arizalar uchun ingliz tili kerak. Xohlasang, qoralamani rus tilida yoz, lekin yakuniy variantni tarjimon orqali emas, oʻzing inglizcha yoz." : "Applications need English. Draft in Russian if you like, but write the final in English yourself, not via a translator." }); }

  // length / prompt fit
  let fit = 75;
  if (size > doc.limit) { fit -= 30; fixes.unshift({ issue: ru ? "Превышен лимит" : uzOn() ? "Limitdan oshib ketdi" : "Over the limit", how: ru ? `${size} из ${doc.limit} ${unit === "chars" ? "символов" : "слов"}. Система не даст отправить. Режь вступление и общие фразы.` : uzOn() ? `${size} / ${doc.limit} ${unit === "chars" ? "belgi" : "soʻz"}. Portal buni qabul qilmaydi. Kirish qismi va umumiy gaplarni qisqartir.` : `${size} of ${doc.limit} ${unit}. The portal won't accept it. Cut the intro and general statements.` }); }
  else if (size < doc.limit * 0.6) { fit -= 20; fixes.push({ issue: ru ? "Слишком коротко" : uzOn() ? "Juda qisqa" : "Too short", how: ru ? `Использовано ${Math.round((size / doc.limit) * 100)}% лимита. Хорошие эссе занимают 85–100%: добавь сцену и рефлексию.` : uzOn() ? `Limitning atigi ${Math.round((size / doc.limit) * 100)}% i ishlatilgan. Kuchli esselar limitning 85–100% ini egallaydi: sahna va mulohaza qoʻsh.` : `Only ${Math.round((size / doc.limit) * 100)}% of the limit. Strong essays use 85–100%: add a scene and reflection.` }); }
  else strengths.push(ru ? "Объём в норме." : uzOn() ? "Hajmi toʻgʻri." : "Length is right.");
  const major = majorName(profile, "en").toLowerCase();
  if (doc.kind === "ucas" && major && !low.includes(major.split(" ")[0].slice(0, 6))) { fit -= 15; fixes.push({ issue: ru ? "Не видно предмета" : uzOn() ? "Tanlagan faning koʻrinmayapti" : "Subject not visible", how: ru ? `В UCAS 80% текста должно быть про предмет (${majorName(profile, uzOn() ? "uz" : ru ? "ru" : "en")}). Упомяни конкретные книги, задачи, проекты.` : uzOn() ? `UCAS ~80% fan (${majorName(profile, uzOn() ? "uz" : ru ? "ru" : "en")}) haqida boʻlishini kutadi. Aniq kitoblar, masalalar, loyihalarni tilga ol.` : `UCAS wants ~80% about the subject (${majorName(profile, uzOn() ? "uz" : ru ? "ru" : "en")}). Mention specific books, problems, projects.` }); }

  const scores = [
    { key: "hook", label: ru ? "Начало" : uzOn() ? "Boshlanish" : "Opening", value: clamp(hook), note: ru ? "Цепляет ли первая фраза" : uzOn() ? "Birinchi satr eʼtiborni tortadimi" : "Does the first line hook" },
    { key: "specificity", label: ru ? "Конкретика" : uzOn() ? "Aniqlik" : "Specificity", value: spec, note: ru ? "Детали, цифры, имена" : uzOn() ? "Tafsilotlar, raqamlar, ismlar" : "Details, numbers, names" },
    { key: "voice", label: ru ? "Свой голос" : uzOn() ? "Ovoz" : "Voice", value: clamp(voice), note: ru ? "Показываешь, а не рассказываешь" : uzOn() ? "Aytma, koʻrsat" : "Show, don't tell" },
    { key: "reflection", label: ru ? "Рефлексия" : uzOn() ? "Mulohaza" : "Reflection", value: clamp(reflection), note: ru ? "Как ты изменился" : uzOn() ? "Qanday oʻzgarding" : "How you changed" },
    { key: "structure", label: ru ? "Структура" : uzOn() ? "Tuzilma" : "Structure", value: clamp(structure), note: ru ? "Абзацы и ритм" : uzOn() ? "Xat boshilar va ritm" : "Paragraphs and rhythm" },
    { key: "language", label: ru ? "Язык" : uzOn() ? "Til" : "Language", value: clamp(language), note: ru ? "Активный залог, ясность" : uzOn() ? "Faol nisbat, aniqlik" : "Active voice, clarity" },
    { key: "fit", label: ru ? "Лимит и тема" : uzOn() ? "Moslik va hajm" : "Fit & length", value: clamp(fit), note: ru ? "Объём и ответ на вопрос" : uzOn() ? "Hajm va savolga javob" : "Length and answering the prompt" },
  ];
  const score = clamp(scores.reduce((a, b) => a + b.value, 0) / scores.length);
  return {
    at: new Date().toISOString(),
    source: "local",
    score,
    scores,
    strengths: strengths.slice(0, 4),
    fixes: fixes.slice(0, 7),
    questions: ru
      ? ["Какой момент из этой истории ты помнишь в мельчайших деталях?", "Что ты сделал иначе, чем сделал бы другой человек на твоём месте?", "Что в тебе сегодня есть благодаря этой истории?"]
      : uzOn() ? ["Bu hikoyaning qaysi lahzasini eng mayda tafsilotlarigacha eslaysan?", "Oʻrningda boshqa odam qilishi mumkin boʻlgan ishdan farqli nima qilding?", "Bu hikoya tufayli bugun senda nima bor?"]
      : ["Which moment of this story do you remember in sharp detail?", "What did you do differently from what someone else would have done?", "What is true about you today because of this story?"],
    verdict: score >= 80 ? (ru ? "Сильный черновик. Дошлифуй детали и дай прочитать двум людям." : uzOn() ? "Kuchli qoralama. Tafsilotlarni sayqalla va ikki kishiga oʻqit." : "A strong draft. Polish details and get two readers.") : score >= 60 ? (ru ? "Хорошая основа. Исправь 2–3 главных пункта ниже, и эссе станет заметно сильнее." : uzOn() ? "Yaxshi asos. Quyidagi asosiy 2–3 ta nuqtani tuzat, shunda ancha kuchayadi." : "Good base. Fix the top 2–3 points below and it gets much stronger.") : (ru ? "Пока это скорее набросок. Начни с конкретной сцены и добавь рефлексию." : uzOn() ? "Hozircha bu xomaki qoralama. Aniq sahnadan boshla va mulohaza qoʻsh." : "Still a sketch. Start from a concrete scene and add reflection."),
  };
}

export function essayPrompt(doc: EssayDoc, l: Locale, profile: StudentProfile | null, niche: NicheState | null) {
  return `You are a senior admissions reader at a top university and an essay coach. Review this student's ${doc.kind === "ucas" ? "UCAS personal statement" : doc.kind === "common_app" ? "Common App personal essay" : "supplemental essay"}.
Prompt: ${doc.prompt}
Limit: ${doc.limit} ${doc.kind === "ucas" ? "characters" : "words"}.
Student: ${profile ? gradeFacts(profile) : "grade ?"}, from ${profile?.country ? homeName(profile.country, "en") : "?"}, intended major ${majorNames(profile, "en") || "undecided"}${niche?.chosen ? `, main project: ${niche.chosen.title}` : ""}.${doc.kind === "ucas" && trackOf(profile) ? `\nWhat readers value in this subject: ${trackOf(profile)!.mentor}` : ""}

Essay:
"""
${doc.text.slice(0, 12000)}
"""

Judge it like a real reader: is there a vivid, specific story; do we learn who the student is; is there genuine reflection; does it answer the prompt; voice; structure; language. Be honest and kind, specific to THIS text (quote it). Never write the essay for them: the rewrite is a short example of the technique on ONE of their weakest sentences or short passages (max 60 words), keeping their voice.

Reply in ${l === "ru" ? "Russian (informal ты; keep quotes from the essay in the original language)" : l === "uz" ? "Uzbek (Latin script, informal sen; keep quotes from the essay in the original language)" : "English"} with ONLY this JSON:
{"score": 0-100, "scores": [{"key": "hook"|"story"|"specificity"|"reflection"|"voice"|"structure"|"language"|"fit", "label": string, "value": 0-100, "note": string (one line)}] (all 8), "strengths": [2-4 strings], "fixes": [{"issue": string, "how": string (concrete instruction), "quote": string (exact excerpt from the essay, optional)}] (3-6, most important first), "rewrite": {"before": string (exact excerpt), "after": string}, "questions": [3 questions that would help them dig deeper], "verdict": string (2 sentences)}`;
}

export function sanitizeReview(raw: unknown): EssayReview | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const arr = (v: unknown) => (Array.isArray(v) ? v : []);
  const n = (v: unknown) => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
  const scores = arr(o.scores).map((x) => { const s = (x ?? {}) as Record<string, unknown>; return { key: String(s.key ?? ""), label: String(s.label ?? s.key ?? ""), value: n(s.value), note: String(s.note ?? "") }; }).filter((s) => s.label);
  if (!scores.length) return null;
  const rw = (o.rewrite ?? null) as Record<string, unknown> | null;
  return {
    at: new Date().toISOString(),
    source: "ai",
    score: n(o.score),
    scores,
    strengths: arr(o.strengths).map(String).slice(0, 5),
    fixes: arr(o.fixes).map((x) => { const f = (x ?? {}) as Record<string, unknown>; return { issue: String(f.issue ?? ""), how: String(f.how ?? ""), quote: f.quote ? String(f.quote) : undefined }; }).filter((f) => f.issue).slice(0, 7),
    rewrite: rw && rw.before && rw.after ? { before: String(rw.before), after: String(rw.after) } : undefined,
    questions: arr(o.questions).map(String).slice(0, 4),
    verdict: String(o.verdict ?? ""),
  };
}
