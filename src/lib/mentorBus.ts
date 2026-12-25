import type { Locale, University } from "./types";

/** Hands a question from another page (dashboard box, quick prompt) to the mentor page. */
let pending: string | null = null;
export const askLater = (q: string) => { pending = q; };
export const takePending = () => { const q = pending; pending = null; return q; };

/** The question behind the button on the comparison page. */
export const compareQ = (unis: University[], l: Locale) => {
  const names = unis.slice(0, 2).map((u) => u.name.replace(/ \(.*\)/, ""));
  return l === "ru" ? `Сравни для меня ${names.join(" и ")}: что лучше?` : l === "uz" ? `Men uchun ${names.join(" va ")}ni solishtir: qaysi biri yaxshi?` : `Compare ${names.join(" and ")} for me: which is better?`;
};
