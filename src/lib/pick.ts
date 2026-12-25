import type { Locale } from "./types";

/** Search over a fixed list of answers (countries, fields of study) that forgives typos, alphabets and apostrophes. */
export interface Option {
  id: string;
  label: Record<Locale, string>;
  /** Extra spellings, separated by spaces. */
  also?: string;
  group?: string;
}

export const plain = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[ʻʼ'’‘`"«»]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Edit distance where two swapped neighbours count as one typo. Stops counting above `max`. */
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], prev2[j - 2] + 1);
    }
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

/** 0 = no match, 100 = the exact name. */
function score(o: Option, q: string) {
  const names = Object.values(o.label).map(plain);
  const also = plain(o.also ?? "").split(" ").filter(Boolean);
  if (names.includes(q)) return 100;
  if (also.includes(q)) return 90;
  if (names.some((n) => n.startsWith(q))) return 80;
  const words = [...names.flatMap((n) => n.split(" ")), ...also];
  if (words.some((w) => w.startsWith(q))) return 70;
  if (q.length >= 3 && (names.some((n) => n.includes(q)) || plain(o.also ?? "").includes(q))) return 60;
  const max = q.length >= 8 ? 2 : q.length >= 4 ? 1 : 0;
  if (!max) return 0;
  // Compare with the beginning of each name too, so a typo is forgiven while the word is still being typed.
  let best = max + 1;
  for (const w of [...names, ...words]) best = Math.min(best, distance(q, w, max), w.length > q.length ? distance(q, w.slice(0, q.length), max) : max + 1);
  return best <= max ? 50 - best * 10 : 0;
}

export function searchOptions<T extends Option>(options: T[], query: string): T[] {
  const q = plain(query);
  if (!q) return options;
  const hits = options.map((o) => [o, score(o, q)] as const).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
  // Guesses are shown only when nothing really matches.
  const sure = hits.filter(([, s]) => s >= 60);
  return (sure.length ? sure : hits).map(([o]) => o);
}

/** Turns an old free-text answer into an option, or null when it is not clear which one was meant. */
export function matchOption<T extends Option>(options: T[], text: string): T | null {
  const q = plain(text);
  if (!q) return null;
  const hits = options.map((o) => [o, score(o, q)] as const).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
  if (!hits.length || (hits[1] && hits[1][1] === hits[0][1])) return null;
  return hits[0][1] >= 80 || (hits[0][1] < 60 && q.length >= 5) ? hits[0][0] : null;
}
