/**
 * Search over the admissions knowledge base. Runs in the browser (offline mentor for guests) and on the server
 * (picks the few cards a small free model can fit in its context). No dependencies, works for Russian and English.
 */
export interface KbCard {
  id: string;
  /** Topic group, e.g. "tests", "aid", "essays". */
  topic: string;
  title: string;
  /** Extra search words in Russian and English (synonyms, abbreviations, university names). */
  tags: string[];
  /** The advice itself, in Russian, plain text with "•" lists. */
  text: string;
  links?: { title: string; url: string }[];
}

const STOP = new Set("и в во не что он на я с со как а то все она так его но да ты к у же вы за бы по только ее мне было вот от меня еще нет о из ему теперь когда даже ну вдруг ли если уже или ни быть был него до вас нибудь опять уж вам ведь там потом себя ничего ей может они тут где есть надо ней для мы тебя их чем была сам чтоб без будто чего раз тоже себе под будет ж тогда кто этот того потому этого какой совсем ним здесь этом один почти мой тем чтобы нее сейчас были куда зачем всех никогда можно при наконец два об другой хоть после над больше тот через эти нас про всего них какая много разве три эту моя впрочем хорошо свою этой перед иногда лучше чуть том нельзя такой им более всегда конечно всю между мне мой моя моё мои как какие какой подскажи скажи расскажи помоги хочу нужно надо можно ли the a an of to in for on and or is are be with how what which do does i my me can should".split(" "));

/** Crude stemmer: lowercase, keep letters/digits, cut Russian endings to a 5-letter root, English to 6. */
export function tokens(s: string): string[] {
  return (s.toLowerCase().replace(/ё/g, "е").replace(/[ʻʼ‘’'`]/g, "").match(/[a-zа-я0-9+]+/g) ?? [])
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => (/[а-я]/.test(w) ? w.slice(0, w.length > 6 ? 5 : Math.max(3, w.length - 1)) : w.length > 7 ? w.slice(0, 6) : w));
}

/** Russian ↔ English bridges so "грант" finds "scholarship" cards and the other way round. */
const BRIDGE: Record<string, string[]> = {
  грант: ["scholarship", "aid", "стипенд", "финпом"], стипенд: ["scholarship", "грант"], финпом: ["aid", "financial", "need"], деньг: ["aid", "стоим", "бюдже"], денег: ["aid", "грант", "blind", "полны"], платит: ["aid", "грант", "blind", "бюдже"], оплат: ["aid", "грант"], дешев: ["бюдже", "европ"], недоро: ["бюдже", "европ"],
  money: ["aid", "grant", "blind"], afford: ["aid", "grant", "blind"], pul: ["aid", "grant", "blind"], pulim: ["aid", "grant", "blind"], tekin: ["aid", "grant", "blind"],
  бесплат: ["aid", "free", "грант"], эссе: ["essay", "сочин"], сочин: ["essay", "эссе"], мотив: ["essay", "statement", "письм"],
  рекоме: ["recommendation", "letter"], учите: ["teacher", "рекоме"], сат: ["sat"], sat: ["сат"], айелт: ["ielts"], ielts: ["айелт", "английск"],
  тоефл: ["toefl"], английск: ["english", "ielts", "toefl", "duolingo"], олимп: ["olympiad", "competition", "конку"], конку: ["competition", "олимп"],
  проект: ["project", "niche", "ниша"], ниша: ["niche", "spike", "проект"], ниш: ["niche", "spike"], внеуч: ["activities", "extracurricular"], активн: ["activities"],
  дедла: ["deadline", "срок"], срок: ["deadline", "дедла"], когда: ["deadline", "timeline", "срок"], план: ["timeline", "plan"], визa: ["visa"], виза: ["visa", "f-1"],
  америк: ["us", "usa", "common"], сша: ["us", "usa", "common"], британ: ["uk", "ucas"], англи: ["uk", "ucas"], оксфо: ["oxford"], кембр: ["cambridge"],
  герма: ["germany", "studienkolleg"], итали: ["italy"], корея: ["korea", "gks", "kaist"], корей: ["korea", "gks"], япони: ["japan", "mext"], китай: ["china", "csc"],
  сингап: ["singapore", "nus", "ntu"], гонко: ["hong", "hku"], турци: ["turkey", "turkiye", "burslari"], венгр: ["hungary", "stipendium"], канад: ["canada"],
  интер: ["interview", "собес"], собес: ["interview"], аттес: ["transcript", "grades", "оценк"], оценк: ["grades", "gpa", "transcript"], gpa: ["grades", "оценк"],
  рейти: ["qs", "ranking"], шанс: ["chances", "admit"], вейтл: ["waitlist"], отказ: ["rejection", "waitlist"], ранн: ["early", "ed", "ea"], ed: ["early", "decision"],
  css: ["profile", "aid"], need: ["aid", "blind"], blind: ["need", "aid"], тест: ["sat", "act", "test"], экзам: ["test", "sat", "ielts"],
  эльюр: ["el-yurt", "umidi"], "el-yurt": ["эльюр"], umidi: ["el-yurt"], кальк: ["net", "price"], подгот: ["prep", "study"], сорев: ["competition"],
  лето: ["summer", "program"], летн: ["summer", "program"], исслед: ["research"], наук: ["research", "science"], стартап: ["startup", "entrepreneurship"],
  волон: ["volunteer", "community"], выгор: ["burnout", "stress"], стресс: ["stress", "burnout"], родит: ["parents", "family"], семь: ["family", "parents"],
};

/** A question that names a country is about that country, whatever other words it shares with other cards. */
const COUNTRY: [RegExp, RegExp][] = [
  [/герман|немецк|german(?!e)/, /герман|germany/], [/коре[йяию]|korea|koreya/, /корея|korea/], [/кита[йяеию]|china|chinese|xitoy/, /китай|china/], [/япони|japan|yaponiya/, /япония|japan/],
  [/турци|turk(?:ey|iy)|türkiye/, /турция|turkey|türkiye/], [/итали|ital(?:y|iya)/, /италия|italy/], [/польш|poland|polsha/, /польша|poland/], [/канад|canad|kanada/, /канада|canada/],
  [/венгр|hungar|vengriya/, /венгрия|hungary/], [/австрали|australia|avstraliya/, /австралия|australia/], [/сингапур|singap/, /сингапур|singapore/], [/голланд|нидерл|netherl|niderland/, /нидерланды|netherlands/],
];

interface Indexed { card: KbCard; tf: Map<string, number>; len: number; name: string }
const cache = new WeakMap<KbCard[], { docs: Indexed[]; df: Map<string, number>; avg: number }>();

/** `extra`: a card's translations as [title, text, title, text], so questions in other languages match too. */
type Extra = (c: KbCard) => string[];

function index(cards: KbCard[], extra?: Extra) {
  let ix = cache.get(cards);
  if (ix) return ix;
  const docs = cards.map((card) => {
    const tf = new Map<string, number>();
    const add = (s: string, w: number) => { for (const t of tokens(s)) tf.set(t, (tf.get(t) ?? 0) + w); };
    add(card.title, 4);
    add(card.tags.join(" "), 4);
    add(card.topic, 2);
    add(card.text, 1);
    // Counted into the match, not into the length: a translated card must not lose to an untranslated one.
    const len = [...tf.values()].reduce((a, b) => a + b, 0);
    extra?.(card).forEach((s, i) => add(s, i % 2 ? 1 : 4));
    return { card, tf, len, name: [card.title, ...card.tags].join(" ").toLowerCase() };
  });
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  ix = { docs, df, avg: docs.reduce((a, d) => a + d.len, 0) / Math.max(1, docs.length) };
  cache.set(cards, ix);
  return ix;
}

/** BM25 search. Returns the best cards with scores, highest first. */
export function searchKb(cards: KbCard[], query: string, k = 4, extra?: Extra): { card: KbCard; score: number }[] {
  const { docs, df, avg } = index(cards, extra);
  const base = tokens(query);
  const q = new Map<string, number>();
  for (const t of base) {
    q.set(t, (q.get(t) ?? 0) + 1);
    for (const [root, extra] of Object.entries(BRIDGE)) if (t.startsWith(root) || root.startsWith(t)) for (const e of extra) for (const x of tokens(e)) q.set(x, (q.get(x) ?? 0) + 0.5);
  }
  const N = docs.length;
  const places = COUNTRY.filter(([asked]) => asked.test(query.toLowerCase())).map(([, card]) => card);
  const scored = docs.map((d) => {
    let s = 0;
    for (const [t, w] of q) {
      let f = d.tf.get(t) ?? 0;
      if (!f) for (const [dt, dv] of d.tf) if (dt.length >= 4 && t.length >= 4 && (dt.startsWith(t) || t.startsWith(dt))) { f = dv * 0.6; break; }
      if (!f) continue;
      const idf = Math.log(1 + (N - (df.get(t) ?? 1) + 0.5) / ((df.get(t) ?? 1) + 0.5));
      s += w * idf * ((f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (d.len / avg))));
    }
    if (s && places.some((re) => re.test(d.name))) s += 7;
    // Whole-phrase bonus: "о чём написать эссе", "need blind", "el-yurt umidi".
    const norm = query.toLowerCase().replace(/ё/g, "е");
    for (const tag of d.card.tags) if (tag.length > 3 && tag.includes(" ") && norm.includes(tag.replace(/ё/g, "е"))) s += 6;
    return { card: d.card, score: s };
  });
  return scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
}

export const cardText = (c: KbCard) => `### ${c.title}\n${c.text}${c.links?.length ? `\nОфициальные ссылки: ${c.links.map((l) => `${l.title}: ${l.url}`).join("; ")}` : ""}`;
