import type { EssayMark, Locale, MarkCat } from "./types";

/** Highlighted places in the essay: finding them in the live text, and the rules that work without AI. */

export interface Placed { mark: EssayMark; from: number; to: number }

/** Where the mark's quote is now. Null once the student has rewritten that place. */
export function locate(text: string, m: { quote: string; before?: string }): [number, number] | null {
  if (!m.quote) return null;
  const wordy = (i: number) => /[\p{L}\p{N}]/u.test(text[i] ?? "");
  let best: [number, number] | null = null, bestLen = -1;
  for (let i = text.indexOf(m.quote); i >= 0; i = text.indexOf(m.quote, i + 1)) {
    const end = i + m.quote.length;
    // "a" must not match inside "make".
    if ((wordy(i) && wordy(i - 1)) || (wordy(end - 1) && wordy(end))) continue;
    let k = 0;
    const b = m.before ?? "";
    while (k < b.length && k < i && b[b.length - 1 - k] === text[i - 1 - k]) k++;
    if (k > bestLen) { best = [i, end]; bestLen = k; }
  }
  // A short quote ("a", "has") whose surroundings changed is probably another place.
  if (best && m.before && m.quote.length < 6 && bestLen < Math.min(3, m.before.length)) return null;
  return best;
}

/** Marks still present in the text, in order, without overlaps (earlier marks in the list win). */
export function place(text: string, marks: EssayMark[]): Placed[] {
  const out: Placed[] = [];
  for (const mark of marks) {
    const at = locate(text, mark);
    if (at && out.every((x) => at[1] <= x.from || at[0] >= x.to)) out.push({ mark, from: at[0], to: at[1] });
  }
  return out.sort((a, b) => a.from - b.from);
}

/** Exact excerpt of the text for a quote an AI gave back with other quotes, dashes or spaces. */
export function realQuote(text: string, quote: string): string | null {
  const q = quote.trim().replace(/^["“”«»']+|["“”«»']+$/g, "").replace(/(?:\.\.\.|…)$/, "").trim();
  if (q.length < 2) return null;
  if (text.includes(q)) return q;
  const soft = (s: string) => s.replace(/[‘’ʼ]/g, "'").replace(/[“”«»]/g, '"').replace(/[–—]/g, "-").replace(/\s/g, " ").toLowerCase();
  const i = soft(text).indexOf(soft(q)); // same length, so the index fits the original
  return i >= 0 ? text.slice(i, i + q.length) : null;
}

type T3 = Record<Locale, string>;
const t = (ru: string, uz: string, en: string): T3 => ({ ru, uz, en });
const CL = t("Клише: комиссия читала это тысячи раз. Замени своим случаем или деталью.", "Siyqa ibora: komissiya buni minglab marta oʻqigan. Oʻz voqeang yoki tafsiloting bilan almashtir.", "Cliché: admissions has read this thousands of times. Swap in your own moment or detail.");
const TL = t("Это слово называет качество, но не доказывает его. Покажи поступок, по которому читатель сам так решит.", "Bu soʻz fazilatni aytadi, lekin isbotlamaydi. Oʻquvchi oʻzi shunday xulosa qiladigan ishingni koʻrsat.", "This names a quality without proving it. Show an action that lets the reader conclude it.");
const FL = t("Слово-пустышка: вычеркни, смысл не изменится.", "Boʻsh soʻz: oʻchir, maʼno oʻzgarmaydi.", "Filler: cut it and nothing is lost.");
const VG = t("Расплывчато. Что именно, сколько, где? Назови одну точную вещь.", "Noaniq. Aynan nima, qancha, qayerda? Bitta aniq narsani ayt.", "Vague. What exactly, how many, where? Name one precise thing.");
const PS = t("Пассив прячет тебя. Скажи, кто это сделал: «I organized», а не «was organized».", "Majhul nisbat seni yashiradi. Kim qilganini ayt: «was organized» emas, «I organized».", "The passive hides you. Say who did it: \"I organized\", not \"was organized\".");
const DC = t("Определение из словаря или чужая цитата в начале: слабый старт. Начни со своей сцены.", "Lugʻatdagi taʼrif yoki birovning iqtibosi: zaif boshlanish. Oʻz sahnangdan boshla.", "A dictionary definition or someone else's quote is a weak start. Open with your own scene.");
const MR = t("Мораль вместо вывода о себе. Напиши, что ты с тех пор делаешь иначе.", "Oʻzing haqingdagi xulosa oʻrniga nasihat. Shundan beri nimani boshqacha qilayotganingni yoz.", "A moral instead of an insight about you. Say what you have done differently since.");
const LG = t("Очень длинное предложение: читатель теряет нить. Раздели на два.", "Juda uzun gap: oʻquvchi fikrni yoʻqotadi. Ikkiga boʻl.", "A very long sentence: the reader loses the thread. Split it in two.");

const RULES: [MarkCat, RegExp, T3, number][] = [
  ["cliche", /\b(?:since (?:i was (?:a |very |little)?\w*|childhood|early childhood|my childhood)|ever since i (?:was|can remember)|from a young age|as long as i can remember|i(?: have|'ve|’ve)? always (?:been (?:passionate|fascinated|interested)|dreamed|wanted)|passionate about|make a difference|make the world a better place|change the world|dreams? come true|hard work pays off|(?:think )?outside the box|(?:out of |outside )?(?:my|the) comfort zone|in today'?s (?:society|world)|in the modern world|at the end of the day|everything happens for a reason|follow my dreams?|never give up|step out of|blessing in disguise|life[- ]changing experience|for as long as i can remember|give back to (?:my|the) (?:community|society))\b/gi, CL, 8],
  ["cliche", /(?:webster'?s? dictionary|the dictionary defines|(?:is|are) defined as|as (?:albert einstein|steve jobs|nelson mandela|gandhi|confucius)(?: once)? said)/gi, DC, 2],
  ["logic", /\b(?:this experience (?:has )?(?:taught me|made me realize)|i (?:have )?(?:learned|learnt|realized|realised) (?:that|the (?:importance|value) of)|taught me (?:the (?:importance|value) of|that))\b/gi, MR, 3],
  ["style", /\b(?:hard-?working|dedicated|motivated|determined|responsible|ambitious|unique person|creative person|curious person|natural leader|leadership skills|strong work ethic|team player|good communication skills|perfectionist)\b/gi, TL, 6],
  ["vague", /\b(?:a lot of (?:things|people|experience|skills|knowledge)|many (?:things|different things|ways)|various (?:activities|projects|things|skills)|some (?:things|stuff)|(?:helped|helping) (?:people|others|many people)|and so on|etc\.?|in (?:many|some) ways|something (?:new|special|interesting)|great (?:experience|opportunity)|amazing|incredible|unforgettable)\b/gi, VG, 6],
  ["style", /\b(?:very|really|basically|actually|literally|just)\b/gi, FL, 5],
  ["style", /\b(?:was|were|been|is|are) (?:\w+ly )?(?:organi[sz]ed|created|founded|made|led|developed|held|written|built|launched|completed|conducted|chosen|given|taught)\b(?! up| of)/gi, PS, 4],
];

/** Style problems found without AI. English only. */
export function ruleMarks(text: string, locale: Locale): EssayMark[] {
  const out: (EssayMark & { a: number; b: number })[] = [];
  const add = (cat: MarkCat, a: number, b: number, why: T3) => {
    if (out.some((x) => a < x.b && b > x.a)) return;
    out.push({ id: `r${out.length}`, cat, a, b, quote: text.slice(a, b), before: text.slice(Math.max(0, a - 24), a), why: why[locale] });
  };
  // Curly apostrophes read as straight ones: same length, so positions hold.
  const plain = text.replace(/[‘’ʼ]/g, "'");
  for (const [cat, re, why, max] of RULES) {
    re.lastIndex = 0;
    let n = 0;
    for (let m = re.exec(plain); m && n < max; m = re.exec(plain)) { add(cat, m.index, m.index + m[0].length, why); n++; }
  }
  for (const m of text.matchAll(/[^.!?…\n]+[.!?…]?/g)) {
    const words = m[0].trim().split(/\s+/).length;
    if (words <= 42) continue;
    // Only its opening words are highlighted, so other marks inside stay visible.
    const start = (m.index ?? 0) + m[0].length - m[0].trimStart().length;
    const head = text.slice(start).match(/^(?:\S+\s+){2}\S+/)?.[0];
    if (head) add("style", start, start + head.length, LG);
  }
  return out.sort((x, y) => x.a - y.a).map(({ id, cat, quote, before, why }) => ({ id, cat, quote, before, why }));
}
