import MODEL from "./essay-ai-model.json";
import type { AiCheck, AiReason } from "./types";

/**
 * "Does it sound AI-written?" Runs in the browser, free, without sending the text anywhere.
 *
 * A linear model over words, word pairs and punctuation (essay-ai-model.json), trained on ~28,000 texts: human essays by
 * school students and English learners, blogs, books, posts and real admission essays, against text by GPT-4o, GPT-5.4 mini,
 * Claude 5.5 and 5.6, Gemini 3.8, Llama, Mistral and others. Plus rules for phrases typical of chatbots, which also explain the result.
 *
 * It is a hint, never a verdict. Numbers on essays the model had not seen are in README.md ("Проверка на ИИ").
 */

interface Model { v: string[]; w: number[]; s: number; b: number }
const M = MODEL as Model;
const INDEX = new Map(M.v.map((t, i) => [t, i]));

/** Below this the estimate is noise. */
export const MIN_WORDS = 80;
/** Score cut-offs: past HIGH only a few percent of real admission essays get by mistake. */
const MID = 1, HIGH = 2.2;

const TOK = /[a-z]+(?:'[a-z]+)*|[0-9]+|[.,;:!?()"-]/g;
const norm = (t: string) =>
  t.replace(/[\u2019\u2018]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s*[\u2014\u2013]\s*|\s+-+\s+/g, " - ").toLowerCase();
const tokens = (t: string) => (norm(t).match(TOK) ?? []).map((x) => (x[0] >= "0" && x[0] <= "9" ? "0" : x));

function grams(t: string) {
  const w = tokens(t);
  const n = new Map<number, number>();
  const add = (g: string) => { const i = INDEX.get(g); if (i !== undefined) n.set(i, (n.get(i) ?? 0) + 1); };
  w.forEach((x, i) => { add(x); if (i + 1 < w.length) add(`${x} ${w[i + 1]}`); });
  return n;
}

/** Raw model score of a text and the share each word (pair) adds to it. */
export function modelScore(text: string) {
  const n = grams(text);
  let len = 0;
  for (const c of n.values()) len += (1 + Math.log(c)) ** 2;
  len = Math.max(Math.sqrt(len), 1e-9);
  const part = new Map<number, number>();
  let z = M.b;
  for (const [i, c] of n) { const p = ((1 + Math.log(c)) / len) * M.w[i] * M.s; z += p; part.set(i, p / c); }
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

/** English only: the model has not seen other languages. */
export const looksEnglish = (text: string) => {
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  if (!letters || (text.match(/[a-z]/gi)?.length ?? 0) / letters < 0.9) return false;
  const w = tokens(text);
  return w.filter((x) => /^(the|and|to|of|i|a|in|my|was|that|it|is|for)$/.test(x)).length / Math.max(1, w.length) > 0.12;
};

export function combined(text: string) {
  const { z, part } = modelScore(text);
  const sents = splitSentences(text).map((x) => ({ ...x, rules: rulesOf(x.s) }));
  const hits = sents.reduce((n, x) => n + x.rules.length, 0);
  const rate = (hits / Math.max(1, count(text))) * 200;
  return { z, part, sents, hits, score: z + 0.25 * Math.min(4, rate) };
}

export function detectAi(text: string): AiCheck {
  const at = new Date().toISOString();
  if (!looksEnglish(text)) return { at, level: "unknown", why: "language", value: 0, passages: [] };
  if (count(text) < MIN_WORDS) return { at, level: "unknown", why: "short", value: 0, passages: [] };
  const { score, part, sents } = combined(text);
  const level = score >= HIGH ? "high" : score >= MID ? "mid" : "low";
  const value = Math.round(100 / (1 + Math.exp(-1.1 * (score - (MID + HIGH) / 2))));
  const ranked = sents
    .filter((x) => count(x.s) >= 6)
    .map((x) => {
      let push = 0;
      for (const [i, c] of grams(x.s)) push += (part.get(i) ?? 0) * c;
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
