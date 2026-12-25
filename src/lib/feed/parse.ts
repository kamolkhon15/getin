/**
 * Turns raw posts from public Telegram channels and RSS feeds into opportunities for the events page.
 * Pure functions, no Next.js imports: the same code runs in the API route and in `scripts/sync-events.mjs`.
 *
 * Telegram: every public channel has a web preview at https://t.me/s/<channel> with the last ~20 posts.
 * We read that page (no bot, no API key), keep posts that announce something with a future date,
 * and pull out the date, the deadline, the kind, the city, the price and the registration link.
 */
import type { EventKind, Opportunity } from "@/data/events";

export interface RawPost {
  /** "tg" or "web" */
  via: "tg" | "web";
  /** Channel username or site host. */
  source: string;
  /** Link to the post itself. */
  url: string;
  /** ISO time the post was published. */
  published: string;
  /** Plain text, line breaks kept. */
  text: string;
  /** Links inside the post, in order. */
  links: string[];
  image?: string;
  /** Title for web posts (RSS). */
  title?: string;
}

/** An opportunity found in a channel or on the web. Same shape as the curated ones, plus where it came from. */
export interface FeedEvent extends Opportunity {
  via: "tg" | "web";
  source: string;
  /** The Telegram post or article it was taken from. */
  postUrl: string;
  published: string;
  image?: string;
}

/* ---------------------------------------------------------------- HTML helpers */

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", laquo: "«", raquo: "»", mdash: "—", ndash: "–", hellip: "…" };

export function decodeEntities(s: string) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => safeChar(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => safeChar(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
}
const safeChar = (n: number) => (n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "");

function htmlToText(html: string) {
  return decodeEntities(
    html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|blockquote|li)>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function hrefs(html: string) {
  const out: string[] = [];
  for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
    const u = decodeEntities(m[1]);
    if (/^https?:\/\//i.test(u) && !out.includes(u)) out.push(u);
  }
  return out;
}

/* ---------------------------------------------------------------- Telegram */

/** Parses the HTML of https://t.me/s/<channel>. Newest post last, as on the page. */
export function parseTelegram(html: string, channel: string): RawPost[] {
  const posts: RawPost[] = [];
  const blocks = html.split(/<div class="tgme_widget_message_wrap/).slice(1);
  for (const b of blocks) {
    const id = b.match(/data-post="([^"]+)"/)?.[1];
    const time = b.match(/<time[^>]*datetime="([^"]+)"/)?.[1];
    if (!id || !time) continue;
    // The text block ends before the footer (views, date). Take the first message_text (not a reply quote).
    const textHtml = b.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>\s*(?:<div class="tgme_widget_message_(?:footer|link_preview|poll|document)|<\/div>)/)?.[1]
      ?? b.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1]
      ?? "";
    const text = htmlToText(textHtml);
    if (text.length < 40) continue; // photo-only posts
    const image = b.match(/tgme_widget_message_photo_wrap[^>]*background-image:url\('([^']+)'\)/)?.[1];
    // Link preview at the bottom of the post often holds the registration page.
    const preview = b.match(/<a class="tgme_widget_message_link_preview" href="([^"]+)"/)?.[1];
    const links = hrefs(textHtml);
    if (preview && !links.includes(decodeEntities(preview))) links.push(decodeEntities(preview));
    posts.push({ via: "tg", source: channel, url: `https://t.me/${id}`, published: time, text, links, image });
  }
  return posts;
}

/* ---------------------------------------------------------------- RSS */

export function parseRss(xml: string, host: string): RawPost[] {
  const posts: RawPost[] = [];
  for (const m of xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)) {
    const it = m[0];
    const tag = (n: string) => {
      const v = it.match(new RegExp(`<${n}\\b[^>]*>([\\s\\S]*?)<\\/${n}>`, "i"))?.[1] ?? "";
      return v.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1");
    };
    const title = htmlToText(tag("title"));
    const link = decodeEntities(tag("link").trim());
    const pub = new Date(tag("pubDate") || tag("dc:date"));
    const body = tag("content:encoded") || tag("description");
    if (!title || !/^https?:\/\//.test(link) || isNaN(pub.getTime())) continue;
    const text = `${title}\n${htmlToText(body)}`.slice(0, 4000);
    const image = body.match(/<img[^>]+src="([^"]+)"/i)?.[1];
    posts.push({ via: "web", source: host, url: link, published: pub.toISOString(), text, links: [link, ...hrefs(body)], image, title });
  }
  return posts;
}

/* ---------------------------------------------------------------- dates */

// Russian (all cases), Uzbek latin/cyrillic, Kazakh, English, with common abbreviations. Whole word only,
// so "Mark" or "Maral" never read as March.
const MONTHS: [number, RegExp][] = [
  [1, /^(январ[ьяе]|янв|yanvar|январ|қаңтар|january|jan)$/],
  [2, /^(феврал[ьяе]|фев|fevral|ақпан|february|feb)$/],
  [3, /^(март[ае]?|мар|mart|наурыз|march|mar)$/],
  [4, /^(апрел[ьяе]|апр|aprel|сәуір|april|apr)$/],
  [5, /^(ма[йяе]|may|mamyr|мамыр)$/],
  [6, /^(июн[ьяе]|iyun|маусым|june|jun)$/],
  [7, /^(июл[ьяе]|iyul|шілде|july|jul)$/],
  [8, /^(август[ае]?|авг|avgust|тамыз|august|aug)$/],
  [9, /^(сентябр[ьяе]|сен|сент|sentabr|sentyabr|қыркүйек|september|sept?)$/],
  [10, /^(октябр[ьяе]|окт|oktabr|oktyabr|қазан|october|oct)$/],
  [11, /^(ноябр[ьяе]|ноя|noyabr|қараша|november|nov)$/],
  [12, /^(декабр[ьяе]|дек|dekabr|желтоқсан|december|dec)$/],
];
const monthOf = (w: string) => {
  const x = w.toLowerCase().replace(/\.$/, "");
  // Uzbek attaches suffixes: "21-dekabrgacha" (until), "5-yanvardan" (from).
  const forms = [x, x.replace(/(gacha|гача|dan|дан|da|да)$/, "")];
  return MONTHS.find(([, re]) => forms.some((f) => re.test(f)))?.[0];
};

const MONTH_WORD = "([A-Za-zА-Яа-яЁёҚқҢңӘәҮүҰұІіӨө']{3,12}\\.?)";
const DASH = "[-–—]";
/** "19–20 декабря", "21-dekabr", "25 December 2026", "December 19", "Dec 19, 2026", "21.12.2026", "21.12" */
const DATE_RES: { re: RegExp; pick: (m: RegExpMatchArray) => { d: number; mo?: number; y?: number; d2?: number } | null }[] = [
  {
    re: new RegExp(`(?<![\\d.,])(\\d{1,2})(?:st|nd|rd|th|-?го|-?е)?(?:\\s*${DASH}\\s*(\\d{1,2})(?:st|nd|rd|th)?)?[ \\t-]*(?:of\\s+)?${MONTH_WORD}(?:,?\\s+(20\\d\\d))?`, "g"),
    pick: (m) => {
      const mo = monthOf(m[3]);
      return mo ? { d: +m[1], d2: m[2] ? +m[2] : undefined, mo, y: m[4] ? +m[4] : undefined } : null;
    },
  },
  {
    re: new RegExp(`${MONTH_WORD}[ \\t]+(\\d{1,2})(?!\\d)(?:st|nd|rd|th)?(?:\\s*${DASH}\\s*(\\d{1,2})(?!\\d))?(?:,?\\s+(20\\d\\d))?`, "g"),
    pick: (m) => {
      const mo = monthOf(m[1]);
      return mo && /^[a-z]/i.test(m[1]) ? { d: +m[2], d2: m[3] ? +m[3] : undefined, mo, y: m[4] ? +m[4] : undefined } : null;
    },
  },
  {
    // 21.12.2026, 21.12, 21/12/26. Month must have two digits so "6.5" (an IELTS band) isn't a date.
    re: /(?<![\d.,$])(\d{1,2})[./](\d{2})(?:[./](20\d\d|\d\d))?(?![\d%+,]|\.\d|\s*(млн|млрд|тыс|mln|million|ming|k\b|%|\$|сум|uzs))/gi,
    pick: (m) => {
      const mo = +m[2];
      if (mo < 1 || mo > 12) return null;
      const y = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : undefined;
      return { d: +m[1], mo, y };
    },
  },
];

export interface FoundDate { iso: string; end?: string; index: number; raw: string; deadline: boolean }

const DEADLINE_BEFORE = /(до|дедлайн|deadline|until|by|закрыва\w*|заканчива\w*|прием\w*|приём\w*|регистраци\w*|заявк\w*|apply|applications?|registration|close[sd]?|due|muddat\w*|ariza\w*|ro'yxat\w*|рўйхат\w*)[^\n.]{0,40}$/i;
const DEADLINE_AFTER = /^\S*(gacha|гача)|^[^\n]{0,6}(включительно)/i;

const iso = (y: number, mo: number, d: number) => `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** All dates in a text. A date without a year gets the year that puts it closest after the post. */
export function findDates(text: string, publishedIso: string): FoundDate[] {
  const pub = new Date(publishedIso);
  const out: FoundDate[] = [];
  for (const { re, pick } of DATE_RES) {
    for (const m of text.matchAll(re)) {
      const p = pick(m);
      if (!p || !p.mo || p.d < 1 || p.d > 31) continue;
      if (p.d2 && (p.d2 < p.d || p.d2 > 31)) p.d2 = undefined;
      let y = p.y ?? pub.getFullYear();
      if (!p.y) {
        // "15 января" posted in December means next January. Allow 45 days back for "was on" mentions.
        const cand = new Date(`${iso(y, p.mo, p.d)}T12:00:00Z`);
        if (cand.getTime() < pub.getTime() - 45 * 864e5) y += 1;
      }
      const s = iso(y, p.mo, p.d);
      if (isNaN(new Date(`${s}T12:00:00Z`).getTime())) continue;
      const idx = m.index ?? 0;
      if (out.some((o) => Math.abs(o.index - idx) < 3)) continue;
      const before = text.slice(Math.max(0, idx - 60), idx);
      const after = text.slice(idx + m[0].length, idx + m[0].length + 14);
      out.push({ iso: s, end: p.d2 ? iso(y, p.mo, p.d2) : undefined, index: idx, raw: m[0], deadline: DEADLINE_BEFORE.test(before) || DEADLINE_AFTER.test(after) || /(gacha|гача)$/i.test(m[0]) });
    }
  }
  return out.sort((a, b) => a.index - b.index);
}

/* ---------------------------------------------------------------- classification */

const KIND_RULES: [EventKind, RegExp][] = [
  ["mun", /\bmun\b|model\s*u\.?n|модел\w*\s+оон|дебат|debate/i],
  ["hackathon", /хакатон|hackathon|xakaton|hackaton|\bhack\b|ideathon|датато?н|datathon|game\s*jam/i],
  ["olympiad", /олимпиад|olympiad|olimpiada|olympics/i],
  ["exam", /\b(sat|ielts|toefl|duolingo|act|gmat|gre)\b[^\n]{0,30}(дата|date|exam|экзамен|тест|test)/i],
  ["volunteer", /волонт[её]р|volunteer|volontyor|ko'ngilli/i],
  ["competition", /конкурс|competition|contest|tanlov|challenge|чемпионат|championship|cup\b|кубок|турнир|tournament|award|премия/i],
  ["talk", /конференц|conference|dev\s*conf|summit|саммит|forum|форум/i],
  ["program", /грант|grant|scholarship|стипенди|fellowship|программ|program|summer\s+school|летн\w+\s+школ|winter\s+school|bootcamp|буткемп|акселератор|accelerator|internship|стажировк|курс\b|course|exchange|обмен|camp\b|лагер/i],
  ["talk", /\btedx?\b|конференц|conference|conf\b|forum|форум|митап|meetup|лекци|lecture|talk|воркшоп|workshop|мастер-класс|masterclass|summit|саммит|networking|нетворкинг|встреч/i],
];

/** Posts that are about something else: ads, jobs, degrees for adults. */
const NOT_FOR_STUDENTS = /#?реклама|#ad\b|вакансия|vacancy|we'?re hiring|ищем\s+(разработчик|дизайнер|менеджер)|\bmaster'?s\b|магистратур|\bphd\b|докторантур|postdoc|инвестор\w*\s+(ищ|ждут)|for investors|kredit|кредит|ипотек/i;
const TEEN = /школьник|ученик|старшеклас|подрост|teen|high[- ]school|secondary school|students?\s+aged|aged\s+1[3-9]|1[3-8]\s*[-–]\s*1[7-9]|maktab|o'quvchi|abituriyent|абитуриент/i;
const REGISTER = /регистрац|заявк|подать|apply|application|register|registration|sign\s*up|ro'yxat|ariza|форм[ау]|form\b|участ|join|deadline|дедлайн/i;

export function classify(text: string): EventKind | null {
  for (const [k, re] of KIND_RULES) if (re.test(text)) return k;
  return null;
}

const FIELD_RULES: [string, RegExp][] = [
  // Case-sensitive on purpose: "IT"/"AI" are acronyms, "it" is an English word.
  ["cs", /\bIT\b|\bAI\b|\bИИ\b|[Аа]йти|[Пп]рограммир|[Cc]oding|[Ss]oftware|[Ии]скусственн|[Mm]achine [Ll]earning|[Dd]ata [Ss]cience|[Кк]ибер|[Cc]yber|[Хх]акатон|[Hh]ackathon|[Xx]akaton|[Рр]азработ|[Dd]eveloper/],
  ["eng", /инженер|engineer|робот|robot|stem|arduino|drone|дрон/i],
  ["bio", /медицин|medic|биолог|biolog|health|здоров|хими|chem|neuro/i],
  ["econ", /эконом|econom|бизнес|business|финанс|financ|маркетинг|marketing|кейс|case\s+(champ|comp)|invest|предприним|entrepreneur|startup|стартап|банк\b|банков|\bbank/i],
  ["eco", /эколог|ecolog|climate|климат|sustainab|устойчив|environment|green|яшил|yashil/i],
  ["law", /\bmun\b|оон|\bun\b|diplom|диплом|право|\blaw\b|полит|polit|international relations|междунар|дебат|debate/i],
  ["psy", /психолог|psycholog|образован|education|педагог|mental/i],
  ["art", /дизайн|design|кино\b|кинемат|\bfilm|фотограф|photograph|искусств|\barts?\b|музык|music|журналист|journalis|creative writing|эссе|essay|видео|video/i],
  ["math", /математ|\bmath|физик|physic|logic|логик/i],
];

const CITY_RULES: [string, RegExp][] = [
  ["tashkent", /ташкент|tashkent|toshkent|тошкент/i],
  ["samarkand", /самарканд|samarkand|samarqand/i],
  ["bukhara", /бухар|bukhara|buxoro/i],
  ["fergana", /фергана|fergana|farg'ona/i],
  ["almaty", /алмат|almaty/i],
];

function cityOf(text: string) {
  for (const [c, re] of CITY_RULES) if (re.test(text)) return c;
  if (/онлайн|online|onlayn|zoom|дистанц|remote|virtual/i.test(text)) return "online";
  return "world";
}

function costOf(text: string): Opportunity["cost"] {
  if (/бесплатн|\bfree\b|bepul|fully[- ]funded|без\s+взноса|0\s*(uzs|сум|so'm)|участие\s+свободн/i.test(text)) return "free";
  // Prize money also has numbers and currencies, so only a word about paying counts.
  if (/взнос|\bfee\b|стоимость\s+участ|стоимость:|оплат[аи]\s+участ|участие\s+платн|ticket|билет|to'lov|narxi|participation:\s*\$?\d/i.test(text)) return "paid";
  return "unknown";
}

/** The best link to act on: a form or the event site, never a social profile. */
function pickLink(links: string[], postUrl: string) {
  const skip = /(^https?:\/\/(www\.)?(instagram|facebook|youtube|youtu\.be|x\.com|twitter|tiktok|linkedin)\b)|t\.me\/(?!.*bot)|maps\.(google|app)|goo\.gl\/maps/i;
  const forms = links.find((l) => /forms\.gle|docs\.google\.com\/forms|typeform|tally\.so|airtable|register|apply|регистр|signup|bit\.ly/i.test(l));
  return forms ?? links.find((l) => !skip.test(l)) ?? links.find((l) => /t\.me\/\w+bot\b/i.test(l)) ?? postUrl;
}

const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F1E6}-\u{1F1FF}]/gu;

function titleOf(p: RawPost) {
  if (p.title) return p.title.slice(0, 110);
  const line = p.text.split("\n").map((l) => l.replace(EMOJI, "").replace(/^[\s\-–—•|#*!:]+/, "").replace(/^(RU|ENG?|UZ|KZ)\s*\|\s*/i, "").trim()).find((l) => l.length >= 6 && !/^(tg exclusive|important announcement|great news|breaking|attention|внимание)\W*\d*$/i.test(l)) ?? p.text;
  return line.length > 110 ? `${line.slice(0, 107).replace(/\s+\S*$/, "")}…` : line;
}

function descOf(p: RawPost, title: string) {
  const body = p.text.replace(EMOJI, "").split("\n").map((l) => l.trim()).filter((l) => l && !title.startsWith(l.slice(0, 30)) && !/^(#|https?:|@|t\.me)/i.test(l)).join(" ");
  return body.length > 260 ? `${body.slice(0, 257).replace(/\s+\S*$/, "")}…` : body;
}

const daysBetween = (a: string, b: string) => Math.round((new Date(`${a}T12:00:00Z`).getTime() - new Date(`${b}T12:00:00Z`).getTime()) / 864e5);

/**
 * One post → one opportunity, or null when it isn't an upcoming thing a student can join.
 * `today` is YYYY-MM-DD.
 */
export function toEvent(p: RawPost, today: string): FeedEvent | null {
  const text = p.text;
  if (NOT_FOR_STUDENTS.test(text) && !TEEN.test(text)) return null;
  const kind = classify(text);
  if (!kind) return null;
  const all = findDates(text, p.published);
  // Registration already closed: every deadline in the post is in the past.
  const dls = all.filter((d) => d.deadline);
  if (dls.length && dls.every((d) => daysBetween(d.iso, today) < 0)) return null;
  const dates = all.filter((d) => daysBetween(d.iso, today) >= 0 && daysBetween(d.iso, today) <= 400);
  const deadline = dates.find((d) => d.deadline);
  const event = dates.find((d) => !d.deadline) ?? null;
  if (!event && !deadline) return null;
  // Web posts must speak to school students; channel posts must at least invite people to join.
  if (p.via === "web" && !TEEN.test(text)) return null;
  if (p.via === "tg" && !REGISTER.test(text) && !event) return null;

  const title = titleOf(p);
  const fields = FIELD_RULES.filter(([, re]) => re.test(text)).map(([f]) => f).slice(0, 3);
  const teen = TEEN.test(text);
  const date = event?.iso ?? deadline!.iso;
  const desc = descOf(p, title) || title;
  const host = (() => { try { return new URL(p.url).hostname.replace(/^www\./, ""); } catch { return p.source; } })();
  const src = p.via === "tg" ? `Telegram · @${p.source}` : host;
  return {
    id: `${p.via}-${p.url.replace(/^https?:\/\/(www\.)?/, "").replace(/[^a-z0-9]+/gi, "-").replace(/-+$/, "").slice(-60)}`,
    via: p.via,
    source: p.source,
    postUrl: p.url,
    published: p.published,
    image: p.image,
    city: cityOf(text),
    kind,
    title,
    org: { ru: src, en: src },
    desc: { ru: desc, en: desc },
    date,
    deadline: deadline && deadline.iso !== date ? deadline.iso : undefined,
    ages: teen ? { ru: "Школьники", en: "School students" } : { ru: "Школьники и студенты", en: "Students" },
    cost: costOf(text),
    fields,
    url: pickLink(p.links, p.url),
    gives: { ru: GIVES[kind].ru, en: GIVES[kind].en },
  };
}

const GIVES: Record<EventKind, { ru: string; en: string }> = {
  exam: { ru: "Балл для заявки", en: "A score for your application" },
  olympiad: { ru: "Награда в Honors, сильная строка для техфака", en: "An Honors entry, strong for STEM" },
  hackathon: { ru: "Проект в портфолио, команда, иногда приз", en: "A portfolio project, a team, maybe a prize" },
  mun: { ru: "Дебаты, публичные выступления, награды делегатов", en: "Debate, public speaking, delegate awards" },
  talk: { ru: "Нетворкинг и идеи для своей ниши", en: "Networking and ideas for your niche" },
  volunteer: { ru: "Часы волонтёрства и строка в Activities", en: "Volunteer hours and an Activities entry" },
  program: { ru: "Программа или грант, который выделит заявку", en: "A program or grant that makes the application stand out" },
  competition: { ru: "Призовое место в Honors", en: "A placing for Honors" },
};

/** Drops repeats: the same event reposted by two channels keeps the earliest post. */
export function dedupe(events: FeedEvent[]) {
  const key = (e: FeedEvent) => `${e.date}|${e.title.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, "").slice(0, 24)}`;
  const seen = new Map<string, FeedEvent>();
  for (const e of [...events].sort((a, b) => a.published.localeCompare(b.published))) {
    const k = key(e);
    if (!seen.has(k) && ![...seen.values()].some((s) => s.url === e.url && s.url !== s.postUrl && s.date === e.date)) seen.set(k, e);
  }
  return [...seen.values()];
}
