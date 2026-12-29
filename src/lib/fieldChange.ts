/**
 * Changing the field of study: noticing it in the student's words, applying it to the whole profile, and taking it back.
 * Nothing here is saved by itself: the app shows a dialog first (components/FieldSwitch.tsx).
 */
import { cleanExtra, majorName, MAJORS, majorOf, trackOf, UNDECIDED } from "./fields";
import { tierFor } from "./subjects";
import { universityById } from "@/data/universities";
import type { Extra } from "./store";
import type { FieldChange, Locale, NicheState, StudentProfile } from "./types";

/** What the mentor (or a button) suggests. The student sees it in the dialog and decides. */
export interface FieldOffer {
  /** Id from MAJORS. Missing: the student picks it in the dialog. */
  to?: string;
  /** Further fields next to the main one. */
  also?: string[];
  /** Catalogue ids of universities named together with the new field. */
  unis?: string[];
}

/** Reads an offer that came from the network or from saved history. */
export function normOffer(v: unknown): FieldOffer | undefined {
  const o = (v ?? {}) as FieldOffer;
  if (typeof o.to !== "string" || !majorOf({ major: o.to })?.track) return undefined;
  const ids = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === "string") : []);
  return { to: o.to, also: cleanExtra(o.to, o.also), unis: ids(o.unis).filter((id) => !!universityById(id)).slice(0, 4) };
}

// ---------- noticing it in a message ----------

/** Beginnings of the words people use for a field, in the three languages. */
const STEMS: Record<string, string> = {
  cs: "информатик|программирован|программист|айти|it(?![\\p{L}])|computer science|cs(?![\\p{L}])|software|dasturlash|dasturchi",
  ai: "искусственн\\p{L}* интеллект|машинн\\p{L}* обучен|artificial intelligence|machine learning|suniy intellekt",
  data: "наук\\p{L}* о данных|анализ\\p{L}* данных|data scien|data analy|malumotlar ilmi", cyber: "кибербез|cyber ?sec|kiberxavf", games: "разработк\\p{L}* игр|геймдев|game dev|gamedev|oyin yaratish",
  mech: "машиностроен|mechanical eng|mashinasoz", ee: "электротех|электроник|electrical eng|elektrotex", robotics: "робототех|robotic|robototex", civil: "строительств|civil eng|qurilish",
  chemeng: "химическ\\p{L}* инженер|chemical eng|kimyo muhandis", aero: "авиаци|аэрокосм|aerospace|aviatsiya", biomedeng: "биомедицинск\\p{L}* инженер|биоинженер|biomedical eng", industrial: "логистик|промышленн\\p{L}* инженер|industrial eng|logistic|logistika",
  maths: "математик|math|matematika", stats: "статистик|statistic|statistika", actuarial: "актуар|actuar|aktuar", physics: "физик|physics|fizika", astro: "астроном|астрофиз|astro",
  biology: "биологи|biolog", chemistry: "хими(?:я|ю|и|ей)(?![\\p{L}])|chemistry|kimyo", biotech: "биотех|генетик|biotech|genetic|biotex", neuro: "нейро(?:наук|био)|neurosci|neyrofan", biomed: "биомедицин|biomedical|biotibbiyot",
  medicine: "медицин|врач|medicine|doctor|tibbiyot|shifokor", dentistry: "стоматолог|dentist|stomatolog", pharmacy: "фармац|pharmac|farmatsiya", nursing: "сестринск|медсестр|nursing|hamshira", publichealth: "общественн\\p{L}* здоров|здравоохран|public health|jamoat salomat", vet: "ветеринар|veterinar",
  economics: "экономи(?:к|ст)|economics|iqtisod", econometrics: "эконометр|econometric|ekonometr", finance: "финанс|инвестици|банковск|finance|banking|investment|moliya",
  business: "бизнес|менеджмент|business|management|biznes|menejment", marketing: "маркетинг|marketing", accounting: "бухгалт|аудит|accounting|buxgalter", entrepreneurship: "предпринимател|entrepreneur|tadbirkor", tourism: "туризм|гостиничн|tourism|hospitality|turizm",
  law: "прав(?:о|а)(?![\\p{L}])|юри(?:ст|сп|д)|адвокат|law(?![\\p{L}])|lawyer|huquq|yurist", politics: "политолог|political sci|siyosatshunos", ir: "международн\\p{L}* отношен|дипломат|international relations|diplomacy|xalqaro munosabat", ppe: "ppe(?![\\p{L}])", publicpolicy: "госуправлен|государственн\\p{L}* управлен|public policy|davlat boshqaruv", sociology: "социолог|sociolog|sotsiolog",
  psychology: "психолог|psycholog|psixolog", education: "педагогик|education(?![\\p{L}])|pedagogika", environment: "эколог|environmental|ekologiya", geography: "географ|geograph|geograf", geology: "геолог|geolog", agriculture: "сельск\\p{L}* хозяйств|агроном|agricultur|qishloq xojalig",
  architecture: "архитектур|architecture|arxitektura", designer: "дизайн|design|dizayn", fashion: "мод(?:а|у|ы)(?![\\p{L}])|fashion", fineart: "изобразительн\\p{L}* искусств|fine art|tasviriy", film: "кинематограф|анимаци|film|animatsiya", music: "музык|music|musiqa", theatre: "театр|актерск|theatre|acting(?![\\p{L}])|teatr",
  journalism: "журналист|journalis|jurnalist", history: "истори|history|tarix(?![\\p{L}])", literature: "литератур|literature|adabiyot", languages: "иняз|переводчик|translation|tarjimon", linguistics: "лингвист|linguistic|lingvist", philosophy: "философ|philosoph|falsafa",
};
let rules: { id: string; re: RegExp }[] | null = null;
const plain = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/[ʻʼ’`‘']/g, "");
/** "с кибербезопасности", "не дизайн", "instead of law": the field the student leaves. Uzbek puts it after the word. */
const LEFT = /(?:^|[\s,(«"])(?:с|со|из|не|вместо|от|from|not|instead of|than|leave|leaving|quit|брос\p{L}*|больше не)\s+(?:the\s+|my\s+)?$/u;
const LEFT_UZ = /^\p{L}*(?:dan|emas)(?![\p{L}])|^\p{L}*\s+(?:emas|orniga)(?![\p{L}])/u;

/** Fields named in the text as something the student wants, in the order they appear. */
export function majorsIn(text: string): string[] {
  const s = plain(text);
  rules ??= Object.entries(STEMS).map(([id, r]) => ({ id, re: new RegExp(`(?<![\\p{L}\\d])(?:${r})`, "gu") }));
  const hits = rules.flatMap(({ id, re }) => [...s.matchAll(re)].map((m) => ({ id, from: m.index, to: m.index + m[0].length })));
  const left = new Set<string>();
  const found = hits
    // "Химическая инженерия" is not chemistry: the longer name wins.
    .filter((h) => !hits.some((x) => x !== h && x.from <= h.from && x.to >= h.to && x.to - x.from > h.to - h.from))
    .sort((a, b) => a.from - b.from)
    .filter((h) => { const gone = LEFT.test(s.slice(0, h.from)) || LEFT_UZ.test(s.slice(h.to)); if (gone) left.add(h.id); return !gone; })
    .map((h) => h.id);
  return [...new Set(found)].filter((id) => !left.has(id));
}

const SWITCH = /(?:с|по)мен[яи]|измени|меняю|переключ|переш|перехожу|перей|передумал|(?:теперь|уже) (?:хочу|интерес|мне|буду|моя|мое)|решил[аи]? (?:идти|пойти|поступать|выбрать)|выбрал|больше не (?:хочу|интерес)|switch|chang(?:e|ed|ing)|moved? to|now (?:want|interested)|decided on|ozgartir|almashtir|endi .{0,40}(?:xohla|qiziq|boraman)|(?:ga|ka|qa) otdim|tanladim/;
const FIELD_WORD = /сфер|направлени|специальност|професси|ниш[ауеи]|факультет|major|field|career|yonalish|soha|mutaxassis|kasb/;
/** Other things people change, and requests for advice where nothing is decided yet. */
const OTHER = /эссе|essay|esse(?![\p{L}])|тем[ауые](?![\p{L}])|topic|mavzu|пробник|репетитор|парол|password|parol|дат[ауы]/u;
const UNSURE = /стоит ли|не знаю|сомнева|может(?: быть)?[, ]|а если|что если|что будет|лучше ли|думаю[, ] ?(?:не|ли)|should i|what if|not sure|maybe|kerakmi|bilmayman|balki|agar /;

/** Without the word "field" the new one must be where the change goes: "на финансы", "to finance", "moliyaga". */
const GOAL = /(?:^|[\s,(«"])(?:на|в|во|хочу|хочется|to|into|want|study|do)\s+(?:\p{L}+\s+)?$/u;
const GOAL_UZ = /^\p{L}*(?:ga|ka|qa)(?![\p{L}])/u;

/** The student says in so many words that the field is different now. Null when it is only a question or a passing mention. */
export function saysSwitch(text: string, profile: Pick<StudentProfile, "major"> | null): string | null {
  const s = plain(text);
  if (!SWITCH.test(s) || UNSURE.test(s) || (OTHER.test(s) && !FIELD_WORD.test(s))) return null;
  const to = majorsIn(text).find((id) => id !== profile?.major);
  if (!to || FIELD_WORD.test(s)) return to ?? null;
  return [...s.matchAll(new RegExp(`(?<![\\p{L}\\d])(?:${STEMS[to]})`, "gu"))].some((m) => GOAL.test(s.slice(0, m.index)) || GOAL_UZ.test(s.slice(m.index + m[0].length))) ? to : null;
}

// ---------- applying it ----------

export interface SwitchChoice {
  /** Universities to put on the list. */
  add: string[];
  /** Universities to take off the list. */
  drop: string[];
  /** Put the current project away and look for a new one. */
  newNiche: boolean;
}

const emptyNiche = (field: string | undefined, seen: string[]): NicheState => ({ answers: field ? { field: [field] } : {}, ideas: [], chosen: null, milestones: [], doneTasks: [], log: [], startedAt: null, source: "local", seen });

/** Steps are numbered the same way in every project, so ticks of a project that is put away must not count for the next one. */
const closeSteps = (days: Record<string, string[]>) =>
  Object.fromEntries(Object.entries(days).map(([d, ids]) => [d, ids.map((x) => x.replace(/:project:(?!old-)/, ":project:old-"))]));

/** Swaps the project on the Niche page and keeps the old one, so that nothing the student did is lost. */
function putAway(extra: Extra, major: string, at: string, date: string, next: NicheState): Extra {
  const n = extra.niche;
  if (!n?.chosen) return { ...extra, niche: next };
  return {
    ...extra, niche: next, tasksDone: closeSteps(extra.tasksDone), offered: closeSteps(extra.offered),
    pastNiches: [{ at, date, major, niche: n }, ...(extra.pastNiches ?? [])].slice(0, 6),
  };
}

/** Everything that follows from a new field. `before` is the saved profile, `next` the same profile with the new field. */
export function switchField(before: StudentProfile, next: StudentProfile, extra: Extra, c: SwitchChoice, date: string, at = new Date().toISOString()): { profile: StudentProfile; extra: Extra } {
  const field = trackOf(next)?.niche;
  const kept = next.targets.filter((t) => !c.drop.includes(t.universityId));
  const added = c.add.filter((id) => !kept.some((t) => t.universityId === id)).flatMap((id) => universityById(id) ?? []);
  const profile: StudentProfile = {
    ...next, extraMajors: cleanExtra(next.major, next.extraMajors),
    targets: [...kept, ...added.map((u) => ({ universityId: u.id, tier: tierFor(next, u) }))],
  };
  const n = extra.niche;
  const fresh = c.newNiche || !n?.chosen;
  const seen = [...new Set([...(n?.seen ?? []), ...(n?.ideas ?? []).flatMap((i) => [i.title, ...(i.key ? [i.key] : [])])])].slice(-60);
  const change: FieldChange = {
    at, date, from: before.major, fromAlso: cleanExtra(before.major, before.extraMajors), to: next.major, added: added.map((u) => u.id),
    dropped: next.targets.filter((t) => c.drop.includes(t.universityId)), ...(n?.chosen && c.newNiche ? { project: n.chosen.title } : {}),
  };
  const moved = !n ? extra : fresh ? putAway(extra, before.major, at, date, emptyNiche(field, seen)) : extra;
  return { profile, extra: { ...moved, fieldChange: change } };
}

/** Brings a project that was put away back; the current one takes its place on the shelf. */
export function restoreNiche(extra: Extra, at: string, major: string, date: string): Extra {
  const past = extra.pastNiches?.find((x) => x.at === at);
  if (!past) return extra;
  const rest = { ...extra, pastNiches: extra.pastNiches!.filter((x) => x.at !== at) };
  return putAway(rest, major, new Date().toISOString(), date, past.niche);
}

/** Takes the last change back. Work done since then stays. */
export function undoSwitch(profile: StudentProfile, extra: Extra, date: string): { profile: StudentProfile; extra: Extra } {
  const c = extra.fieldChange;
  if (!c) return { profile, extra };
  const targets = profile.targets.filter((t) => !c.added.includes(t.universityId));
  const back = restoreNiche(extra, c.at, profile.major, date);
  return {
    profile: { ...profile, major: c.from, extraMajors: cleanExtra(c.from, c.fromAlso), targets: [...targets, ...c.dropped.filter((d) => !targets.some((t) => t.universityId === d.universityId))] },
    extra: { ...back, fieldChange: null },
  };
}

/** For the AI mentor: old chats and memories still speak about the previous field. */
export function changeNote(extra: Pick<Extra, "fieldChange"> | null | undefined): string {
  const c = extra?.fieldChange;
  if (!c?.from || !c.to || c.from === UNDECIDED) return "";
  const name = (id: string) => majorName({ major: id }, "en");
  return `On ${c.date} the student changed their field from ${name(c.from)} to ${name(c.to)}, and the profile, tasks and roadmap already follow it. Memories and older messages that name ${name(c.from)} as the goal are out of date: advise for ${name(c.to)}, treat the old field as useful background, and correct such memories with update_memory.${c.project ? ` The project "${c.project}" is put away; a new one is not chosen unless listed below.` : ""}`;
}

/** The mentor without AI answers a change of field with this, next to the dialog. */
export function switchReply(to: string, l: Locale) {
  const m = MAJORS.find((x) => x.id === to)!;
  return l === "ru"
    ? `Понял, теперь твоя сфера: **${m.label.ru}**. В окне видно, что поменяется: задачи, дорожная карта, проект и вузы. Подтверди, и я всё перестрою. Пока ты не подтвердишь, профиль остаётся прежним.`
    : l === "uz"
      ? `Tushundim, endi sohang: **${m.label.uz}**. Oynada nima oʻzgarishi koʻrinadi: vazifalar, reja, loyiha va universitetlar. Tasdiqlasang, hammasini qayta tuzaman. Tasdiqlamaguningcha profil avvalgidek qoladi.`
      : `Got it, your field is now **${m.label.en}**. The window shows what will change: tasks, roadmap, project and universities. Confirm it and I'll rebuild everything. Until then your profile stays as it was.`;
}
