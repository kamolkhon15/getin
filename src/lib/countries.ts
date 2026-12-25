import { WORLD } from "@/data/world";
import { matchOption, type Option } from "./pick";
import type { Locale } from "./types";

const COUNTRIES: Record<string, [string, string, string?]> = {
  US: ["США", "USA", "AQSH"], UK: ["Великобритания", "UK", "Buyuk Britaniya"], CH: ["Швейцария", "Switzerland", "Shveytsariya"], SG: ["Сингапур", "Singapore", "Singapur"],
  HK: ["Гонконг", "Hong Kong", "Gonkong"], CN: ["Китай", "China", "Xitoy"], AU: ["Австралия", "Australia", "Avstraliya"], DE: ["Германия", "Germany", "Germaniya"],
  CA: ["Канада", "Canada", "Kanada"], FR: ["Франция", "France", "Fransiya"], KR: ["Южная Корея", "South Korea", "Janubiy Koreya"], JP: ["Япония", "Japan", "Yaponiya"],
  NL: ["Нидерланды", "Netherlands", "Niderlandiya"], TW: ["Тайвань", "Taiwan", "Tayvan"], MY: ["Малайзия", "Malaysia", "Malayziya"], BE: ["Бельгия", "Belgium", "Belgiya"],
  SA: ["Саудовская Аравия", "Saudi Arabia", "Saudiya Arabistoni"], NZ: ["Новая Зеландия", "New Zealand", "Yangi Zelandiya"], SE: ["Швеция", "Sweden", "Shvetsiya"], IE: ["Ирландия", "Ireland", "Irlandiya"],
  AR: ["Аргентина", "Argentina", "Argentina"], IT: ["Италия", "Italy", "Italiya"], DK: ["Дания", "Denmark", "Daniya"], QA: ["Катар", "Qatar", "Qatar"], RU: ["Россия", "Russia", "Rossiya"],
  IN: ["Индия", "India", "Hindiston"], CL: ["Чили", "Chile", "Chili"], FI: ["Финляндия", "Finland", "Finlandiya"], NO: ["Норвегия", "Norway", "Norvegiya"], BR: ["Бразилия", "Brazil", "Braziliya"],
  AT: ["Австрия", "Austria", "Avstriya"], MX: ["Мексика", "Mexico", "Meksika"], AE: ["ОАЭ", "UAE", "BAA"], ES: ["Испания", "Spain", "Ispaniya"], KZ: ["Казахстан", "Kazakhstan", "Qozogʻiston"],
  ZA: ["ЮАР", "South Africa", "JAR"], ID: ["Индонезия", "Indonesia", "Indoneziya"], IL: ["Израиль", "Israel", "Isroil"], TH: ["Таиланд", "Thailand", "Tailand"],
  LB: ["Ливан", "Lebanon", "Livan"], CO: ["Колумбия", "Colombia", "Kolumbiya"], PT: ["Португалия", "Portugal", "Portugaliya"], UZ: ["Узбекистан", "Uzbekistan", "Oʻzbekiston"],
};

export const countryName = (code: string, locale: Locale) => COUNTRIES[code]?.[locale === "ru" ? 0 : locale === "uz" ? 2 : 1] ?? COUNTRIES[code]?.[1] ?? code;

// ---------- the student's own country (ISO codes) ----------

/** All countries for the questionnaire, the most common ones for Getin students first. */
const FIRST = ["UZ", "KZ", "KG", "TJ", "TM", "RU"];
export const HOME_COUNTRIES: Option[] = WORLD.map(([id, ru, en, uz, also]) => ({ id, label: { ru, en, uz }, also: `${also ?? ""} ${id === "GB" ? "" : id.toLowerCase()}`.trim() }));
export const homeOptions = (l: Locale): Option[] => {
  const top = FIRST.map((id) => HOME_COUNTRIES.find((c) => c.id === id)!);
  const rest = HOME_COUNTRIES.filter((c) => !FIRST.includes(c.id)).sort((a, b) => a.label[l].localeCompare(b.label[l], l === "uz" ? "en" : l));
  return [...top, ...rest];
};
const homeById = new Map(HOME_COUNTRIES.map((c) => [c.id, c]));
export const isHomeCode = (code: string) => homeById.has(code);
export const homeName = (code: string, l: Locale) => homeById.get(code)?.label[l] ?? code;
/** Old profiles kept whatever the student typed ("Узбекистан", "uzbekistan"). */
export const normHome = (v: string) => (v === "UK" ? "GB" : homeById.has(v) ? v : matchOption(HOME_COUNTRIES, v)?.id ?? v);
/** The catalogue writes the United Kingdom as "UK", profiles as "GB". */
export const sameCountry = (home: string, uniCountry: string) => (home === "GB" ? "UK" : home) === uniCountry;

const EEA = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH".split(" "));
/** Places where this student may study without a student visa: home, EU/EEA/Swiss free movement, UK and Ireland. */
export const freeToStudy = (home: string, uniCountry: string) =>
  sameCountry(home, uniCountry) || (EEA.has(home) && EEA.has(uniCountry)) || (home === "GB" && uniCountry === "IE") || (home === "IE" && uniCountry === "UK");
