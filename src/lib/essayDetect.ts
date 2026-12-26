import EN from "./essay-ai-model.json";
import type { AiCheck, AiReason } from "./types";

/**
 * "Does it sound AI-written?" Two models answer together.
 *
 * 1. A linear model over words, word pairs and punctuation (essay-ai-model.json). It runs in the browser and answers at once.
 * 2. A small network on our server (src/server/essayAi.ts), English only. Its answer arrives a moment later as `net`.
 * Plus rules for phrases typical of chatbots, which also explain the result. Russian has the first model only.
 *
 * It is a hint, never a verdict. Data, licences and numbers on unseen essays are in README.md ("Проверка на ИИ").
 */

interface Model { v: string[]; w: number[]; s: number; b: number }
interface Loaded { m: Model; index: Map<string, number> }
const load = (m: Model): Loaded => ({ m, index: new Map(m.v.map((t, i) => [t, i])) });
const english = load(EN as Model);
let russian: Loaded | undefined;

/** Below this the estimate is noise. */
export const MIN_WORDS = 80;
/** Cut-offs for "some" and "many" signs, chosen so that only a few of a hundred human essays get past them by mistake. */
const CUT = { both: [1, 1.45], words: [0.4, 1.4], ru: [1.2, 2] } as const;

/** The same cleaning as in training (scripts/essay-detector/build.py). */
export const cleanText = (t: string) =>
  t.normalize("NFKC").replace(/[\u2019\u2018\u02bb]/g, "'").replace(/[\u201c\u201d\u201e\u00ab\u00bb]/g, '"').replace(/[\u200b\u00ad]/g, "")
    .replace(/^\s*(?:#{1,6}\s+.*|[-*_]{3,}\s*)$/gm, "").replace(/\*\*|__|`/g, "").replace(/^\s*[-*•]\s+/gm, "")
    .replace(/\s*[\u2014\u2013]\s*|\s+-+\s+/g, " - ").replace(/\s+/g, " ").trim();

const TOK = /\p{L}+(?:'\p{L}+)*|[0-9]+|[.,;:!?()"-]/gu;
const tokens = (t: string) => (cleanText(t).toLowerCase().match(TOK) ?? []).map((x) => (x[0] >= "0" && x[0] <= "9" ? "0" : x));

function grams(t: string, { index }: Loaded) {
  const w = tokens(t);
  const n = new Map<number, number>();
  const add = (g: string) => { const i = index.get(g); if (i !== undefined) n.set(i, (n.get(i) ?? 0) + 1); };
  w.forEach((x, i) => { add(x); if (i + 1 < w.length) add(`${x} ${w[i + 1]}`); });
  return n;
}

/** Raw model score of a text and the share each word (pair) adds to it. */
export function modelScore(text: string, l: Loaded = english) {
  const n = grams(text, l);
  let len = 0;
  for (const c of n.values()) len += (1 + Math.log(c)) ** 2;
  len = Math.max(Math.sqrt(len), 1e-9);
  const part = new Map<number, number>();
  let z = l.m.b;
  for (const [i, c] of n) { const p = ((1 + Math.log(c)) / len) * l.m.w[i] * l.m.s; z += p; part.set(i, p / c); }
  return { z, part };
}

const RULES: { reason: AiReason; re: RegExp }[] = [
  { reason: "contrast", re: /\b(?:is|was|are|were|isn't|wasn't|aren't|weren't)(?: not)?(?: (?:just|only|merely|simply|about))? [^.!?;]{2,70}(?:, but|; it(?:'s| is| was)| so much as| but (?:a|an|the|also|about)) /i },
  { reason: "contrast", re: /\bnot only\b[^.!?]{3,90}\bbut also\b/i },
  { reason: "contrast", re: /\bnot because [^.!?]{3,90}\bbut because\b|\bless about [^.!?]{2,60} than (?:about )?/i },
  { reason: "words", re: /\b(?:delv(?:e|ed|ing)|tapestry|testament to|symphony of|kaleidoscope|underscor(?:e|es|ed|ing)|pivotal|multifaceted|intricate|beacon|resonat(?:e|es|ed|ing)|foster(?:s|ed|ing)?|leverag(?:e|ed|ing)|hon(?:ed|ing) my|instilled in me|embark(?:ed|ing)?|unwavering|profound(?:ly)?|vibrant|invaluable|transformative|ever-evolving|boundless|newfound|showcas(?:e|es|ed|ing)|meticulous(?:ly)?|empower(?:s|ed|ing)?|navigat(?:e|ing) the (?:complexities|challenges)|deeper (?:understanding|appreciation)|sense of (?:purpose|belonging|responsibility|wonder|community)|intersection of|rich (?:history|heritage|culture))\b/i },
  { reason: "connector", re: /^(?:moreover|furthermore|additionally|in conclusion|ultimately|moving forward|in essence|consequently|as i look (?:toward|to|ahead)[^,]*),/i },
  { reason: "aphorism", re: /\b(?:in that (?:moment|silence|instant)|i have come to (?:understand|realize|see|believe)|little did i know|that realization|i (?:realized|discovered|learned) that [^.!?]{3,60} (?:is|are) (?:not|more|only|never)|this (?:journey|experience) (?:was not|has not|not only|taught|shaped|transformed|ignited|instilled))\b/i },
  { reason: "aphorism", re: /\bi (?:didn't|did not) know it (?:then|yet|at the time)\b|\bsomething (?:in|inside) me (?:shifted|changed)\b|\bsomething (?:shifted|clicked)\b|\bthe quiet \w+ of\b|\bever since\.$/i },
  { reason: "triad", re: /\b[a-z]+(?:ity|ness|ion|ence|ance|ship|ment|ism|cy|ience|hood|age), (?:(?:and |a |an )?[a-z]+(?: [a-z]+)?, )?(?:and|or) (?:a |an )?[a-z]+(?: [a-z]+){0,2}\b/i },
];

export function splitSentences(text: string) {
  const out: { s: string; at: number }[] = [];
  const re = /[^.!?…\n]+(?:[.!?…]+["”’')\]]*|(?=\n)|$)/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const s = m[0].trim();
    if (/[\p{L}\p{N}]/u.test(s)) out.push({ s, at: m.index + m[0].indexOf(s) });
  }
  return out;
}
const count = (s: string) => (s.match(/[\p{L}\p{N}'’-]+/gu) ?? []).length;
export const rulesOf = (sentence: string) => [...new Set(RULES.filter((r) => r.re.test(sentence)).map((r) => r.reason))];

/** The language the check can read, or null. */
export function checkedLanguage(text: string): "en" | "ru" | null {
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  if (!letters) return null;
  const w = tokens(text);
  const share = (re: RegExp) => w.filter((x) => re.test(x)).length / Math.max(1, w.length);
  if ((text.match(/[a-z]/gi)?.length ?? 0) / letters >= 0.9) return share(/^(the|and|to|of|i|a|in|my|was|that|it|is|for)$/) > 0.12 ? "en" : null;
  // Uzbek Cyrillic shares the script, so common Russian words decide.
  if ((text.match(/[а-яё]/gi)?.length ?? 0) / letters >= 0.9 && !/[ўқғҳ]/i.test(text)) return share(/^(и|в|не|на|что|я|с|как|это|но|мне|по|к|мы|он|она|из|у|за|о|для)$/) > 0.08 ? "ru" : null;
  return null;
}
export const looksEnglish = (text: string) => checkedLanguage(text) === "en";

/** `net` is the score of the network on the server. Without it the word model answers alone. */
export function detectAi(text: string, net?: number): AiCheck {
  const at = new Date().toISOString();
  const lang = checkedLanguage(text);
  if (!lang || (lang === "ru" && !russian)) return { at, level: "unknown", why: "language", value: 0, passages: [] };
  if (count(text) < MIN_WORDS) return { at, level: "unknown", why: "short", value: 0, passages: [] };
  const model = lang === "ru" ? russian! : english;
  const { z, part } = modelScore(text, model);
  const sents = splitSentences(text).map((x) => ({ ...x, rules: rulesOf(x.s) }));
  const rate = (sents.reduce((n, x) => n + x.rules.length, 0) / Math.max(1, count(text))) * 200;
  // Both scores are brought to one scale: means and spreads come from the held-out texts.
  const both = lang === "en" && net !== undefined && Number.isFinite(net);
  const score = both ? (z + 0.859) / 3.284 + (net + 0.088) / 3.44 + 0.0375 * Math.min(4, rate) : z;
  const [mid, high] = both ? CUT.both : lang === "ru" ? CUT.ru : CUT.words;
  const level = score >= high ? "high" : score >= mid ? "mid" : "low";
  const value = Math.round(100 / (1 + Math.exp((-2.2 / (high - mid)) * 0.6 * (score - (mid + high) / 2))));
  const ranked = sents
    .filter((x) => count(x.s) >= 6)
    .map((x) => {
      let push = 0;
      for (const [i, c] of grams(x.s, model)) push += (part.get(i) ?? 0) * c;
      const concrete = /\d/.test(x.s) || /[^.!?"“(]\s[A-Z][a-z]+/.test(x.s) || /["“”]/.test(x.s);
      const reasons: AiReason[] = [...x.rules];
      if (!reasons.length) reasons.push("pattern");
      return { s: x.s, reasons, w: push + x.rules.length * 0.35 + (concrete ? -0.15 : 0.1) };
    })
    .filter((x) => x.reasons.length && x.w > 0.15)
    .sort((a, b) => b.w - a.w)
    // Without a rule to explain it a passage says little: two such examples are enough.
    .filter((x, i, all) => x.reasons[0] !== "pattern" || all.slice(0, i).filter((y) => y.reasons[0] === "pattern").length < 2)
    .slice(0, level === "high" ? 6 : level === "mid" ? 4 : 2);
  return { at, level, value: Math.min(95, Math.max(3, value)), passages: ranked.map((x) => ({ quote: x.s.slice(0, 400), reasons: x.reasons })) };
}

/** Russian has its own word list, loaded only when a text needs it. */
export async function prepare(text: string) {
  if (!russian && checkedLanguage(text) === "ru") russian = load((await import("./essay-ai-model-ru.json")).default as Model);
}
