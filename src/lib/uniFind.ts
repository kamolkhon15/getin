/** Finds catalogue universities named in free text: "шансы в Гарварде", "Kembrijga kirish", "NUS vs KAIST". */
import { universities } from "@/data/universities";
import type { University } from "./types";

/** Word starts (Russian and Uzbek spellings, slang) → catalogue id. Matched at the start of a word, so case endings are fine. */
const ALIAS: [string, string][] = [
  ["мит", "mit"], ["массачус", "mit"], ["гарвард", "harvard"], ["garvard", "harvard"], ["стэнфорд", "stanford"], ["стенфорд", "stanford"], ["stenford", "stanford"],
  ["йель", "yale"], ["йел", "yale"], ["yel universitet", "yale"], ["принстон", "princeton"], ["prinston", "princeton"], ["колумби", "columbia"], ["kolumbiya", "columbia"], ["корнел", "cornell"], ["kornel", "cornell"],
  ["браун", "brown"], ["пенсильван", "upenn"], ["upenn", "upenn"], ["penn", "upenn"], ["wharton", "upenn"], ["уортон", "upenn"], ["калтех", "caltech"], ["беркли", "berkeley"], ["berkli", "berkeley"], ["дьюк", "duke"], ["дюк", "duke"],
  ["чикаг", "uchicago"], ["northwestern", "northwestern"], ["нортвестерн", "northwestern"], ["хопкинс", "jhu"], ["hopkins", "jhu"], ["карнеги", "cmu"], ["carnegie", "cmu"], ["нью-йоркск", "nyu"], ["мичиган", "michigan"], ["пердью", "purdue"], ["emory", "emory"], ["эмори", "emory"], ["georgia tech", "georgia"], ["джорджия тех", "georgia"], ["rice university", "rice"], ["brown", "brown"], ["duke", "duke"], ["penn state", "pennsylvania-state"], ["райс", "rice"],
  ["оксфорд", "oxford"], ["oksford", "oxford"], ["кембридж", "cambridge"], ["kembrij", "cambridge"], ["империал", "imperial"], ["imperial", "imperial"], ["эдинбург", "edinburgh"], ["манчестер", "manchester"], ["уорик", "warwick"], ["warwick", "warwick"], ["лшэ", "lse"], ["king's college", "kcl"], ["кингс колледж", "kcl"], ["сент-эндрюс", "st-andrews"], ["дарем", "durham"], ["бристол", "bristol"],
  ["этх", "eth"], ["цюрих", "eth"], ["eth", "eth"], ["epfl", "epfl"], ["лозанн", "epfl"], ["мюнхенск", "tum"], ["tum", "tum"], ["гейдельберг", "heidelberg"], ["хайдельберг", "heidelberg"], ["ахен", "rwth-aachen"], ["rwth", "rwth-aachen"], ["делфт", "tu-delft"], ["delft", "tu-delft"], ["амстердам", "uva"], ["болон", "bologna"], ["политехник милан", "politecnico-milano"], ["миланск", "politecnico-milano"], ["polimi", "politecnico-milano"], ["politecnico di milano", "politecnico-milano"], ["туринск", "politecnico-torino"], ["polito", "politecnico-torino"], ["сапиенц", "sapienza-rome"], ["sapienza", "sapienza-rome"], ["падуа", "padua"], ["падуан", "padua"], ["сорбонн", "sorbonne"],
  ["кайст", "kaist"], ["kaist", "kaist"], ["постех", "postech"], ["сеульск", "seoul-national"], ["snu", "seoul-national"], ["ёнсе", "yonsei"], ["енсе", "yonsei"], ["yonsei", "yonsei"], ["токийск", "tokyo"], ["tokyo univ", "tokyo"], ["киото", "kyoto"], ["васэда", "waseda"], ["васеда", "waseda"], ["кэйо", "keio"], ["нюс", "nus"], ["nus", "nus"], ["нту", "ntu"], ["гонконгск", "hku"], ["цинхуа", "tsinghua"], ["пекинск", "pku"], ["фудан", "fudan"],
  ["торонто", "toronto"], ["uoft", "toronto"], ["макгилл", "mcgill"], ["ubc", "ubc"], ["ватерлоо", "waterloo"], ["мельбурн", "melbourne"], ["халифа", "khalifa"], ["khalifa", "khalifa"], ["мгу", "lomonosov-moscow-state"], ["малайск", "malaya"],
];
/** Words that appear in many names or in ordinary sentences and so never identify a university on their own. */
const COMMON = new Set("university universiti universidad universidade universitat universitas universite universität college institute institut technology technological science sciences national state technical technische queen king city royal school trinity western washington georgia florida york reading bath rice brown duke surrey lund exeter singapore".split(" "));

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, (m) => (m === "\u0306" ? m : "")).normalize("NFC").replace(/ё/g, "е").replace(/[ʻʼ’`]/g, "'");
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

let rules: { re: RegExp; id: string }[] | null = null;
function build() {
  const out: { re: RegExp; id: string }[] = ALIAS.map(([a, id]) => ({ re: new RegExp(`(?<![\\p{L}\\d])${esc(plain(a))}${a.length <= 4 ? "(?![\\p{L}\\d])" : ""}`, "u"), id }));
  const words = new Map<string, number>();
  const own = (u: University) => plain(u.name.replace(/\(.*?\)/g, "")).match(/[\p{L}]+/gu) ?? [];
  for (const u of universities) for (const w of new Set(own(u))) words.set(w, (words.get(w) ?? 0) + 1);
  for (const u of universities) {
    const full = plain(u.name.replace(/\s*\(.*?\)/g, "").replace(/^the /i, ""));
    out.push({ re: new RegExp(`(?<![\\p{L}\\d])${esc(full)}(?![\\p{L}\\d])`, "u"), id: u.id });
    const abbr = u.name.match(/\(([A-Za-z]{3,8})\)/)?.[1] ?? (/^[A-Z]{3,8}$/.test(u.name) ? u.name : "");
    if (abbr) out.push({ re: new RegExp(`(?<![\\p{L}\\d])${esc(plain(abbr))}(?![\\p{L}\\d])`, "u"), id: u.id });
    for (const w of own(u)) if (w.length >= 5 && words.get(w) === 1 && !COMMON.has(w)) out.push({ re: new RegExp(`(?<![\\p{L}\\d])${esc(w)}`, "u"), id: u.id });
  }
  return out;
}

/** Universities mentioned in the text, in the order they appear. */
export function unisIn(text: string, max = 3): University[] {
  const s = plain(text);
  const at = new Map<string, number>();
  for (const r of (rules ??= build())) {
    const i = s.search(r.re);
    if (i >= 0 && i < (at.get(r.id) ?? Infinity)) at.set(r.id, i);
  }
  return [...at].sort((a, b) => a[1] - b[1]).slice(0, max).map(([id]) => universities.find((u) => u.id === id)).filter((u): u is University => !!u);
}
