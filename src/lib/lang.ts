import type { Locale } from "./types";

/** All interface languages, in switcher order. */
export const LOCALES = ["ru", "en", "uz"] as const;
export const LOCALE_NAMES: Record<Locale, string> = { ru: "Русский", en: "English", uz: "Oʻzbekcha" };
export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);
/** Next language for the compact one-button switchers. */
export const nextLocale = (l: Locale): Locale => LOCALES[(LOCALES.indexOf(l) + 1) % LOCALES.length];
/** BCP 47 tag for Intl date and number formatting. */
export const intlTag = (l: Locale) => (l === "ru" ? "ru-RU" : l === "uz" ? "uz-Latn-UZ" : "en-GB");

/**
 * Bilingual data written before Uzbek was added keeps `ru` and `en`; `uz` is filled where it exists
 * and falls back to English (the language the student applies in) where it does not.
 */
export type Txt = { ru: string; en: string; uz?: string };
export const tx = (t: Txt, l: Locale) => (l === "uz" ? t.uz ?? t.en : t[l]);

/**
 * The UI language of this browser tab. The app provider keeps it in step with its state while it renders,
 * so helpers that only got a `ru` flag (older code paths) can still pick the Uzbek string.
 * Client only: server code passes the locale explicitly.
 */
let current: Locale = "ru";
export const setCurrentLocale = (l: Locale) => { current = l; };
export const getCurrentLocale = () => current;
export const uzOn = () => current === "uz";
export const enOn = () => current === "en";

/** Russian noun after a number: 1 вуз, 2 вуза, 6 вузов. */
export const pluralRu = (n: number, one: string, few: string, many: string) =>
  n % 100 > 10 && n % 100 < 20 ? many : n % 10 === 1 ? one : n % 10 >= 2 && n % 10 <= 4 ? few : many;
/** "6 вузов", "6 universities", "6 universitet". */
export const uniCount = (n: number, l: Locale) =>
  `${n} ${l === "ru" ? pluralRu(n, "вуз", "вуза", "вузов") : l === "uz" ? "universitet" : n === 1 ? "university" : "universities"}`;

const UZ_MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const UZ_MON = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];
const UZ_DAYS = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];

/** toLocaleDateString that also speaks Uzbek (Latin) the same way on every browser: "2026-yil 21-dekabr", short form "21-dek, 2026". */
export function fmtDateL(d: Date, l: Locale, o: Intl.DateTimeFormatOptions) {
  if (l !== "uz") return d.toLocaleDateString(intlTag(l), o);
  const m = o.month === "long" ? UZ_MONTHS[d.getMonth()] : o.month ? UZ_MON[d.getMonth()] : "";
  const y = o.year === "2-digit" ? `'${String(d.getFullYear()).slice(2)}` : o.year ? String(d.getFullYear()) : "";
  if (o.month === "long" && o.year && o.year !== "2-digit") {
    const date = `${y}-yil ${o.day ? `${d.getDate()}-` : ""}${m}`;
    return o.weekday ? `${date}, ${UZ_DAYS[d.getDay()]}` : date;
  }
  let s = o.day && m ? `${d.getDate()}-${m}` : m || (o.day ? String(d.getDate()) : "");
  if (y) s = o.day ? `${s}, ${y}` : `${s} ${y}`;
  if (o.weekday) s = `${UZ_DAYS[d.getDay()]}, ${s}`;
  return s.trim();
}
