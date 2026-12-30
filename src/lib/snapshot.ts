import type { Extra, Snapshot } from "./store";
import { normHome } from "./countries";
import { cleanExtra, normMajor } from "./fields";
import type { EssayDoc, FieldChange, NicheState, PastNiche, StudentProfile } from "./types";

/** Reading and merging saved progress. Everything here accepts old, partial or damaged data and never throws. */

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v.filter((x) => x !== null && x !== undefined) as T[]) : []);
const strings = (v: unknown) => arr<unknown>(v).filter((x): x is string => typeof x === "string");
const dayLists = (v: unknown) => Object.fromEntries(Object.entries(obj(v)).map(([k, l]) => [k, strings(l)]));

export const emptyExtra = (): Extra => ({
  tasksDone: {}, customTasks: [], scoreLog: [], history: [], settings: { reminder: true, weekly: true }, chat: [],
  city: "tashkent", examDates: {}, niche: null, essays: [], savedEvents: [], offered: {}, dismissed: {},
});

function normNiche(v: unknown): NicheState {
  const n = obj(v) as Partial<NicheState>;
  return { ...n, answers: obj(n.answers) as NicheState["answers"], ideas: arr(n.ideas), chosen: n.chosen ?? null, milestones: arr(n.milestones), doneTasks: strings(n.doneTasks), log: arr(n.log), startedAt: n.startedAt ?? null, source: n.source ?? "local" };
}
function normChange(v: unknown): FieldChange | null {
  const c = obj(v) as Partial<FieldChange>;
  if (!c.at || !c.to) return null;
  return { at: String(c.at), date: String(c.date ?? ""), from: String(c.from ?? ""), fromAlso: strings(c.fromAlso), to: String(c.to), added: strings(c.added), dropped: arr(c.dropped), ...(c.project ? { project: String(c.project) } : {}), ...(c.hidden ? { hidden: true } : {}) };
}

export function normExtra(v: unknown): Extra {
  // "demo" marked the sample student that Getin used to have. It must not stick to real data: a marked browser is wiped on load.
  const e = { ...obj(v) } as Partial<Extra> & { demo?: unknown };
  delete e.demo;
  const base = emptyExtra();
  return {
    ...base,
    ...e,
    tasksDone: dayLists(e.tasksDone),
    offered: dayLists(e.offered),
    customTasks: arr(e.customTasks),
    scoreLog: arr(e.scoreLog),
    history: arr(e.history),
    chat: arr(e.chat),
    essays: arr<EssayDoc>(e.essays).map((d) => ({ ...d, text: d.text ?? "", history: arr(d.history) })),
    savedEvents: strings(e.savedEvents),
    ...(e.savedFeed ? { savedFeed: arr(e.savedFeed) } : {}),
    settings: { ...base.settings, ...obj(e.settings) },
    examDates: obj(e.examDates),
    ...(e.prep ? { prep: Object.fromEntries(Object.entries(obj(e.prep)).filter((x): x is [string, number] => typeof x[1] === "number")) } : {}),
    dismissed: obj(e.dismissed) as Extra["dismissed"],
    city: typeof e.city === "string" ? e.city : base.city,
    niche: e.niche ? normNiche(e.niche) : null,
    ...(e.fieldChange ? { fieldChange: normChange(e.fieldChange) } : {}),
    ...(e.pastNiches ? { pastNiches: arr<PastNiche>(e.pastNiches).filter((x) => obj(x).niche).map((x) => ({ at: String(x.at ?? ""), date: String(x.date ?? ""), major: String(x.major ?? ""), niche: normNiche(x.niche) })) } : {}),
  };
}

export const emptyProfile = (): StudentProfile => ({
  name: "", country: "", grade: 10, graduationYear: new Date().getFullYear() + 2, curriculum: "national", gpa: null, nativeEnglish: false,
  tests: [], activities: [], awards: [], major: "", needsFinancialAid: false, hoursPerWeek: 8, targets: [],
});

export function normProfile(v: unknown): StudentProfile | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const p = v as Partial<StudentProfile>;
  const major = normMajor(String(p.major ?? ""));
  return { ...emptyProfile(), ...p, country: normHome(String(p.country ?? "")), major, extraMajors: cleanExtra(major, p.extraMajors), tests: arr(p.tests), activities: arr(p.activities), awards: arr(p.awards), targets: arr(p.targets), ...(p.focus ? { focus: strings(p.focus) } : {}), ...(p.testMajors ? { testMajors: strings(p.testMajors) } : {}) };
}

export function normSnapshot(v: unknown): Snapshot {
  // An early server build could return the state as a JSON string.
  let raw = v;
  if (typeof raw === "string") { try { raw = JSON.parse(raw); } catch { raw = null; } }
  const s = obj(raw) as Partial<Snapshot>;
  return { profile: normProfile(s.profile), done: strings(s.done), compare: strings(s.compare), extra: normExtra(s.extra), locale: s.locale };
}

/** Anything worth keeping besides the defaults. */
export const hasProgress = (s: Snapshot) =>
  !!s.profile || s.done.length > 0 || s.extra.essays.length > 0 || !!s.extra.niche || s.extra.customTasks.length > 0 || s.extra.scoreLog.length > 0 || s.extra.savedEvents.length > 0;

const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];
const byKey = <T,>(a: T[], b: T[], key: (x: T) => string) => [...new Map([...a, ...b].map((x) => [key(x), x])).values()];
const mergeDays = (a: Record<string, string[]>, b: Record<string, string[]>) => {
  const out = { ...a };
  for (const [d, ids] of Object.entries(b)) out[d] = union(out[d] ?? [], ids);
  return out;
};

/**
 * Two devices changed the same account. `mine` holds edits the server has not seen: they win for single values,
 * and lists are united, so a finished task, a score or an essay is never lost.
 */
export function mergeSnapshots(server: Snapshot, mine: Snapshot): Snapshot {
  const a = server.extra;
  const b = mine.extra;
  const essays = new Map(a.essays.map((e) => [e.id, e]));
  for (const e of b.essays) {
    const other = essays.get(e.id);
    if (!other || (e.updatedAt ?? "") >= (other.updatedAt ?? "")) essays.set(e.id, e);
  }
  const sameProject = a.niche?.chosen && b.niche?.chosen && a.niche.chosen.id === b.niche.chosen.id;
  return {
    profile: mine.profile ?? server.profile,
    done: union(server.done, mine.done),
    compare: mine.compare.length ? mine.compare : server.compare,
    locale: mine.locale ?? server.locale,
    extra: {
      ...a,
      ...b,
      tasksDone: mergeDays(a.tasksDone, b.tasksDone),
      offered: mergeDays(a.offered, b.offered),
      customTasks: byKey(a.customTasks, b.customTasks, (x) => x.id),
      scoreLog: byKey(a.scoreLog, b.scoreLog, (x) => x.id),
      history: byKey(a.history, b.history, (x) => x.date).sort((x, y) => x.date.localeCompare(y.date)).slice(-120),
      examDates: { ...a.examDates, ...b.examDates },
      ...(a.prep || b.prep ? { prep: { ...a.prep, ...b.prep } } : {}),
      dismissed: { ...a.dismissed, ...b.dismissed },
      essays: [...essays.values()],
      savedEvents: union(a.savedEvents, b.savedEvents),
      savedFeed: byKey(a.savedFeed ?? [], b.savedFeed ?? [], (x) => x.id),
      ...(a.pastNiches || b.pastNiches ? { pastNiches: byKey(a.pastNiches ?? [], b.pastNiches ?? [], (x) => x.at) } : {}),
      chat: b.chat.length >= a.chat.length ? b.chat : a.chat,
      niche: sameProject ? { ...b.niche!, doneTasks: union(a.niche!.doneTasks, b.niche!.doneTasks), log: byKey(a.niche!.log, b.niche!.log, (x) => `${x.date}|${x.text}`) } : b.niche?.chosen ? b.niche : a.niche ?? b.niche,
    },
  };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
/** What tells list items apart; undefined when they have no usable key. */
const itemKey = (v: unknown): string | undefined => {
  if (typeof v === "string") return v;
  if (!isObj(v)) return undefined;
  const k = v.id ?? v.universityId ?? v.type;
  return typeof k === "string" ? k : undefined;
};

/** Repeats on `theirs` exactly what changed between `base` and `mine`, removals included. */
function replay(base: unknown, mine: unknown, theirs: unknown): unknown {
  if (same(base, mine)) return theirs;
  if (same(base, theirs)) return mine;
  if (isObj(base) && isObj(mine) && isObj(theirs)) {
    const out = { ...theirs };
    for (const k of new Set([...Object.keys(base), ...Object.keys(mine)])) {
      const v = replay(base[k], mine[k], theirs[k]);
      if (v === undefined) delete out[k]; else out[k] = v;
    }
    return out;
  }
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const old = Array.isArray(base) ? base : [];
    const keyed = (l: unknown[]) => { const ks = l.map(itemKey); return ks.every((k) => k !== undefined) && new Set(ks).size === ks.length ? new Map(l.map((x, i) => [ks[i]!, x])) : null; };
    const [b, m, t] = [keyed(old), keyed(mine), keyed(theirs)];
    if (!b || !m || !t) return mine;
    for (const k of b.keys()) if (!m.has(k)) t.delete(k);
    for (const [k, v] of m) if (!b.has(k) || !same(b.get(k), v)) t.set(k, b.has(k) && t.has(k) ? replay(b.get(k), v, t.get(k)) : v);
    return [...t.values()];
  }
  return mine;
}

/**
 * The student changed something after the page opened but before the account's state arrived.
 * `base` is what the page opened with, so only the new edits go on top of the server's state.
 */
export const rebaseSnapshot = (base: Snapshot, mine: Snapshot, server: Snapshot) => normSnapshot(replay(base, mine, server));

/** Did the student change anything? Notes the app writes by itself (offered tasks, readiness history) don't count. */
export const editedSince = (base: Snapshot, now: Snapshot) => {
  const own = (s: Snapshot) => [s.profile, s.done, s.compare, { ...s.extra, offered: null, history: null }];
  return !same(own(base), own(now));
};
