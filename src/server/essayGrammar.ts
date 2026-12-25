import type { Linter } from "harper.js";
import type { EssayMark, Locale, MarkCat } from "@/lib/types";

/**
 * Grammar and spelling for essays: Harper (Apache-2.0) runs inside our own server, so it is free, has no daily limit
 * and sends the text to nobody. Our rules below add mistakes typical of Russian and Uzbek speakers.
 */
type T3 = Record<Locale, string>;
const t = (ru: string, uz: string, en: string): T3 => ({ ru, uz, en });

const g = globalThis as unknown as { __harper?: Promise<Linter> };
function linter() {
  g.__harper ??= (async () => {
    const [{ LocalLinter, Dialect }, { slimBinaryInlined }] = await Promise.all([import("harper.js"), import("harper.js/slimBinaryInlined")]);
    const l = new LocalLinter({ binary: slimBinaryInlined, dialect: Dialect.American });
    await l.setup();
    const cfg = await l.getLintConfig();
    // Off: guesses that split a misspelled word in two, and matters of taste.
    for (const k of ["SplitWords", "LongSentences", "BoringWords", "SpelledNumbers", "NoOxfordComma", "UseTitleCase", "Dashes", "EllipsisLength", "FrenchSpaces"]) if (k in cfg) cfg[k] = false;
    await l.setLintConfig(cfg);
    await l.importWords(LOCAL_WORDS);
    return l;
  })().catch((e) => { g.__harper = undefined; throw e; });
  return g.__harper;
}

/** Words our students use and an American dictionary does not know. */
const LOCAL_WORDS = [
  "olympiad", "olympiads", "hackathon", "hackathons", "plov", "osh", "somsa", "halva", "mahalla", "mahallas", "makhalla", "lyceum", "lyceums", "dutar", "doira", "atlas", "adras", "suzani", "chaikhana",
  "Navruz", "Nowruz", "Tashkent", "Samarkand", "Bukhara", "Khiva", "Khorezm", "Nukus", "Karakalpakstan", "Fergana", "Ferghana", "Andijan", "Namangan", "Termez", "Navoi", "Jizzakh", "Karshi", "Urgench",
  "Uzbek", "Uzbeks", "Kazakh", "Kyrgyz", "Tajik", "Aral", "Registan", "Almaty", "Bishkek", "Dushanbe", "Astana", "IELTS", "TOEFL", "UCAS", "Telegram", "chatbot", "chatbots", "startup", "startups", "YouTube", "Coursera", "Getin", "bot",
];

const KIND: Record<string, [MarkCat, T3]> = {
  Agreement: ["grammar", t("Слова не согласованы: проверь лицо и число.", "Soʻzlar moslashmagan: shaxs va sonni tekshir.", "These words don't agree in person or number.")],
  Grammar: ["grammar", t("Грамматическая ошибка.", "Grammatik xato.", "Grammar mistake.")],
  Usage: ["grammar", t("Так по-английски не говорят.", "Inglizchada bunday deyilmaydi.", "This isn't how English puts it.")],
  WordChoice: ["grammar", t("Здесь нужно другое слово.", "Bu yerda boshqa soʻz kerak.", "A different word fits here.")],
  Nonstandard: ["grammar", t("Нестандартная форма.", "Meʼyoriy boʻlmagan shakl.", "Non-standard form.")],
  Eggcorn: ["grammar", t("Похожее по звучанию, но неверное выражение.", "Talaffuzi oʻxshash, lekin notoʻgʻri ibora.", "Sounds similar, but the phrase is wrong.")],
  Malapropism: ["grammar", t("Перепутаны похожие слова.", "Oʻxshash soʻzlar almashib ketgan.", "Two similar words got mixed up.")],
  Miscellaneous: ["grammar", t("Проверь это место.", "Bu joyni tekshir.", "Check this spot.")],
  Spelling: ["spelling", t("Похоже на опечатку. Если это имя или местное слово, пропусти.", "Imlo xatosiga oʻxshaydi. Ism yoki mahalliy soʻz boʻlsa, oʻtkazib yubor.", "Looks misspelled. If it's a name or a local word, skip it.")],
  Typo: ["spelling", t("Похоже на опечатку.", "Imlo xatosiga oʻxshaydi.", "Looks like a typo.")],
  Capitalization: ["spelling", t("Проверь заглавную букву.", "Bosh harfni tekshir.", "Check the capital letter.")],
  BoundaryError: ["spelling", t("Слитно или раздельно: здесь написано неверно.", "Qoʻshib yoki ajratib yozish: bu yerda notoʻgʻri.", "Wrong word break: check whether it's one word or two.")],
  Punctuation: ["punctuation", t("Ошибка в пунктуации.", "Tinish belgisi xatosi.", "Punctuation mistake.")],
  Formatting: ["punctuation", t("Лишний или пропущенный пробел либо знак.", "Ortiqcha yoki tushib qolgan boʻshliq yo belgi.", "Extra or missing space or mark.")],
  Repetition: ["grammar", t("Слово повторяется два раза подряд.", "Soʻz ketma-ket ikki marta yozilgan.", "The same word appears twice in a row.")],
  Redundancy: ["style", t("Лишние слова: смысл не изменится, если их убрать.", "Ortiqcha soʻzlar: olib tashlansa, maʼno oʻzgarmaydi.", "Extra words: the meaning stays without them.")],
};
const ARTICLE = t("Артикль: «a» перед согласным звуком, «an» перед гласным.", "Artikl: undosh tovushdan oldin «a», unlidan oldin «an».", "Article: \"a\" before a consonant sound, \"an\" before a vowel sound.");
const DID = t("После did, didn't, does, can, must глагол стоит в начальной форме.", "did, didn't, does, can, must dan keyin feʼl boshlangʻich shaklda keladi.", "After did, didn't, does, can, must the verb stays in its base form.");
const IRREGULAR = t("Неправильный глагол: у него своя форма прошедшего времени.", "Notoʻgʻri feʼl: oʻtgan zamonda oʻz shakli bor.", "Irregular verb: it has its own past form.");
const MASS = t("Неисчисляемое слово: множественного числа у него нет.", "Sanalmaydigan ot: koʻplik shakli yoʻq.", "Uncountable noun: it has no plural.");

/** Typical calques and slips of Russian and Uzbek speakers. The fix is built from the match. */
const PLURAL: Record<string, string> = { reason: "reasons", student: "students", friend: "friends", book: "books", project: "projects", problem: "problems", country: "countries", person: "people", thing: "things", skill: "skills", competition: "competitions", subject: "subjects", challenge: "challenges", opportunity: "opportunities", question: "questions", day: "days", moment: "moments" };
const PL = Object.keys(PLURAL).join("|");
const TELL: Record<string, string> = { say: "tell", says: "tells", said: "told" };
const CALQUE = t("Калька с русского или узбекского: по-английски так не говорят.", "Rus yoki oʻzbek tilidan soʻzma-soʻz tarjima: inglizchada bunday deyilmaydi.", "A word-for-word translation: English says it differently.");
const RULES: [RegExp, (m: RegExpExecArray) => string, T3][] = [
  [/\bI am (agree|disagree)\b/g, (m) => `I ${m[1]}`, t("«Agree» это глагол, «am» перед ним не нужно.", "«Agree» feʼl, oldidan «am» kerak emas.", "\"Agree\" is a verb, so it doesn't take \"am\".")],
  [/\b(am|is|are|was|were|feel|felt) (very |so |really )?exciting (about|to|for)\b/gi, (m) => `${m[1]} ${m[2] ?? ""}excited ${m[3]}`, t("Exciting: то, что волнует. О своих чувствах: excited.", "Exciting: hayajonlantiradigan narsa. Oʻz hissing haqida: excited.", "Exciting describes the thing; excited describes how you feel.")],
  [/\b(am|is|are|was|were|feel|felt) (very |so |really )?interesting in\b/gi, (m) => `${m[1]} ${m[2] ?? ""}interested in`, t("Interesting: то, что интересно. О себе: interested.", "Interesting: qiziqarli narsa. Oʻzing haqingda: interested.", "Interesting describes the thing; interested describes you.")],
  [/\b([Ii])n the ((?:19|20)\d\d)\b(?! ?(?:s\b|[A-Z]|\w+ (?:olympiad|competition|season)))/g, (m) => `${m[1]}n ${m[2]}`, t("Перед годом артикль не нужен.", "Yil oldidan artikl kerak emas.", "No article before a year.")],
  [/\b(must|can|could|should) to (?=[a-z])/g, (m) => `${m[1]} `, t("После must, can, should частица «to» не ставится.", "must, can, should dan keyin «to» qoʻyilmaydi.", "No \"to\" after must, can, should.")],
  [/\b(say|says|said) (me|him|us|them)\b/g, (m) => `${TELL[m[1]]} ${m[2]}`, t("Say без адресата, tell с адресатом: told me.", "Say kimga ekani aytilmasa, tell kimga ekani aytilsa: told me.", "Say something, but tell someone: told me.")],
  [/\bexplain(ed|s)? (me|him|us|them)\b/g, (m) => `explain${m[1] ?? ""} to ${m[2]}`, t("Explain требует «to»: explain to me.", "Explain «to» talab qiladi: explain to me.", "Explain needs \"to\": explain to me.")],
  [/\bdiscuss(ed|ing)? about\b/g, (m) => `discuss${m[1] ?? ""}`, t("Discuss без предлога: discuss the problem.", "Discuss predlogsiz ishlatiladi: discuss the problem.", "Discuss takes no preposition: discuss the problem.")],
  [/\bsince (\d+|two|three|four|five|six|seven|many|several) (years|months|weeks)\b(?! ago)/gi, (m) => `for ${m[1]} ${m[2]}`, t("Since: с какого момента. Срок: for three years.", "Since: qaysi paytdan beri. Muddat: for three years.", "Since marks a starting point; for a duration use for.")],
  [new RegExp(`\\b(many|several|few|these|those|one of (?:the|my)(?: most \\w+| best| main| biggest)?) (${PL})\\b(?!')`, "gi"), (m) => `${m[1]} ${PLURAL[m[2].toLowerCase()]}`, t("Здесь нужно множественное число.", "Bu yerda koʻplik shakli kerak.", "This needs the plural.")],
  [/\b([Mm]y (?:mother|father|mom|dad|brother|sister|teacher|friend|grandmother|grandfather)) (?:she|he) (?=[a-z]+)/g, (m) => `${m[1]} `, t("Подлежащее уже есть, местоимение лишнее.", "Ega allaqachon bor, olmosh ortiqcha.", "The subject is already there, so drop the pronoun.")],
  [/\b(want|wants|wanted|decided|hope|hoped) (study|become|help|learn|be|make|create|build|work|go|get|enter|change|develop|show|start)\b/g, (m) => `${m[1]} to ${m[2]}`, t("Между двумя глаголами нужна частица «to».", "Ikki feʼl orasida «to» kerak.", "You need \"to\" between the two verbs.")],
  [/\bI very (like|love|want|enjoy)\b/g, (m) => `I really ${m[1]}`, t("С глаголом ставится really, а не very.", "Feʼl bilan very emas, really ishlatiladi.", "Use really, not very, with a verb.")],
  [/\bdepend(s|ed)? (?:from|of)\b/g, (m) => `depend${m[1] ?? ""} on`, CALQUE],
  [/\binterested (?:about|on|to)\b(?= (?:[a-z]+ing|the|my|a|math|science|computers|biology|physics))/g, () => "interested in", CALQUE],
  [/\blisten(ed|ing)? (music|him|me|them|podcasts|lectures)\b/g, (m) => `listen${m[1] ?? ""} to ${m[2]}`, t("Listen требует «to».", "Listen «to» talab qiladi.", "Listen needs \"to\".")],
  [/\b(good|bad) in (math|maths|mathematics|physics|chemistry|biology|english|English|sports|programming|coding)\b/g, (m) => `${m[1]} at ${m[2]}`, CALQUE],
  [/\b([Aa])ccording to me\b/g, (m) => (m[1] === "A" ? "In my opinion" : "in my opinion"), CALQUE],
  [/\b(\w+) +([,;!?]|\.(?!\.))(?=\s|$)/g, (m) => `${m[1]}${m[2]}`, t("Перед знаком препинания пробел не ставится.", "Tinish belgisidan oldin boʻshliq qoʻyilmaydi.", "No space before a punctuation mark.")],
  [/\b(knowledges|advices|homeworks|equipments|informations|researches)\b/g, (m) => ({ knowledges: "knowledge", advices: "advice", homeworks: "homework", equipments: "equipment", informations: "information", researches: "research" })[m[1]] ?? m[1], MASS],
];

/** British spelling is fine, and expected in UCAS. */
const BRITISH = /(?:our|ours|oured|ouring|ourite|ourites|ise|ised|ises|ising|isation|yse|ysed|lled|lling|ller|llers|tre|tres|ogue|ence|amme|ammes)$/i;

/** Edit distance where swapping two neighbours counts as one step. */
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

export async function grammarMarks(text: string, locale: Locale): Promise<EssayMark[]> {
  const found: { a: number; b: number; m: Omit<EssayMark, "id" | "quote" | "before"> }[] = [];
  const free = (a: number, b: number) => found.every((x) => b <= x.a || a >= x.b);
  for (const [re, fix, why] of RULES) {
    re.lastIndex = 0;
    for (let m = re.exec(text); m; m = re.exec(text)) {
      // The match may end with a space kept for context: leave it out of the highlight.
      const quote = m[0].trimEnd();
      const f = fix(m).trimEnd();
      if (f !== quote && free(m.index, m.index + quote.length)) found.push({ a: m.index, b: m.index + quote.length, m: { cat: "grammar", fix: f, why: why[locale] } });
    }
  }

  const l = await linter();
  for (const lint of await l.lint(text, { language: "plaintext" })) {
    const span = lint.span();
    const a = span.start, b = span.end;
    const kind = KIND[lint.lint_kind()];
    if (!kind || b <= a || b - a > 120 || !free(a, b)) continue;
    const quote = text.slice(a, b);
    if (lint.lint_kind() === "Capitalization" && LOCAL_WORDS.includes(quote)) continue;
    if (!quote.trim() || quote === "...") continue;
    const msg = lint.message();
    // Compound nouns ("guest room") and articles before nouns like "passion" are matters of choice.
    if (/closed compound/i.test(msg) || (/mass noun/i.test(msg) && /^an? /i.test(quote))) continue;
    const first = lint.suggestions()[0];
    const next = first ? first.get_replacement_text() : undefined;
    // SuggestionKind: 0 replace, 1 remove, 2 insert after.
    let fix = first ? (first.kind() === 1 ? "" : first.kind() === 2 ? quote + next : next) : undefined;
    if (lint.lint_kind() === "Spelling" || lint.lint_kind() === "Typo") {
      const startsSentence = /(^|[.!?…]["”']?\s+|\n\s*)$/.test(text.slice(0, a));
      if (/^\p{Lu}/u.test(quote) && !startsSentence) continue; // a name
      if (/[^\x00-\x7F’]/.test(quote)) continue; // a foreign word
      if (BRITISH.test(quote)) continue;
      // A far-off suggestion means a rare word, not a typo.
      if (!fix || quote.length < 4 || /[^a-z]/i.test(fix) || distance(quote.toLowerCase(), fix.toLowerCase()) > (quote.length > 5 && quote[0].toLowerCase() === fix[0].toLowerCase() ? 2 : 1) || fix.toLowerCase() === quote.toLowerCase()) continue;
    }
    if (fix === quote) fix = undefined;
    const why = /indefinite article/i.test(msg) ? ARTICLE : /base form/i.test(msg) ? DID : /irregular form/i.test(msg) ? IRREGULAR : /mass noun/i.test(msg) ? MASS : null;
    found.push({ a, b, m: { cat: kind[0], fix, why: why ? why[locale] : locale === "en" && kind[0] !== "spelling" ? msg.replace(/`/g, "\"") : kind[1][locale] } });
  }
  return found.sort((x, y) => x.a - y.a).slice(0, 60).map((x, i) => ({ id: `g${i}`, quote: text.slice(x.a, x.b), before: text.slice(Math.max(0, x.a - 24), x.a), ...x.m }));
}
