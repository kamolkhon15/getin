import type Anthropic from "@anthropic-ai/sdk";
import { BETAS, claude } from "./claude";
import { one, q } from "./db";
import { openaiChat, providers, type Trace } from "./llm";
import { sanitizeIdeas } from "@/lib/niche";
import { CORES, NICHE_RULES, conceptsPrompt, coreKey, developPrompt, localIdeas, nicheBrief, pickCores, type Concept, type Feedback } from "@/lib/nicheIdeas";
import { ANGLES, pickAngles } from "@/lib/niche-bank/angles";
import { TOO_CLOSE, isCliche, similarity, stems } from "@/lib/niche-bank/novelty";
import type { Locale, NicheIdea, NicheState, ProjectType, StudentProfile, University } from "@/lib/types";

/** Project ideas that are not repeated between accounts: every idea given out is remembered, and close ones are thrown away. */

export interface NicheInput { answers: NicheState["answers"]; profile: StudentProfile | null; unis: University[]; locale: Locale; city: string; seen: string[]; feedback?: Feedback }

/** Reads a JSON array of objects even when the answer was cut off or has text around it. */
export function looseArray(text: string): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  let depth = 0, start = -1, str = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (str) { if (ch === "\\") i++; else if (ch === '"') str = false; continue; }
    if (ch === '"' && depth) str = true;
    else if (ch === "{") { if (!depth++) start = i; }
    else if (ch === "}" && depth && !--depth) { try { out.push(JSON.parse(text.slice(start, i + 1))); } catch { /* skip a broken object */ } }
  }
  return out;
}

/** Tests of heat, pain, hunger or lost sleep on people are not for a school project, whatever the model thinks. */
const unsafe = (s: string) => /\b(heat|hot|warm\w*|temperature|oven|tandoor|tandir|cold|burn\w*|pain|ice|hunger|fasting|sleep depriv\w*|breath.?hold\w*)\b/i.test(s) && /\b(skin|eyes?|pupils?|nervous|senses?|finger\w*|touch|tactile|hands?|body|bodies|reaction|pulse|heart)\b/i.test(s);

/** One answer from the first provider that gives enough usable objects. */
async function ask<T>(prompt: string, o: { userId: string; signal: AbortSignal; maxTokens: number; temperature: number; /** An answer that came but is no good ends the search: the caller has something better to try than the next provider. */ once?: boolean; /** Start from a later model of the provider. */ skip?: number; /** Gets the whole text so far each time it grows. */ onText?: (text: string) => void; trace?: Trace }, read: (rows: Record<string, unknown>[]) => T[], enough: number): Promise<{ rows: T[]; provider: string }> {
  let last: unknown = new Error("ai_disabled");
  let best: { rows: T[]; provider: string } | null = null;
  for (const p of providers()) {
    try {
      let text = "";
      let soFar = "";
      if (p.kind === "anthropic") {
        const msg = await claude().beta.messages.stream(
          { model: p.model, max_tokens: 16000, betas: BETAS, fallbacks: "default", thinking: { type: "adaptive" }, output_config: { effort: "medium" }, system: NICHE_RULES, messages: [{ role: "user", content: prompt }], metadata: { user_id: o.userId } },
          { signal: o.signal },
        ).finalMessage();
        text = (msg.content as Anthropic.Beta.BetaContentBlock[]).map((b) => (b.type === "text" ? b.text : "")).join("");
      } else {
        text = (await openaiChat(p, { messages: [{ role: "system", content: NICHE_RULES }, { role: "user", content: prompt }], maxTokens: o.maxTokens, temperature: o.temperature, effort: "none", skip: o.skip, trace: o.trace, onText: o.onText && ((d) => o.onText!(soFar += d)), signal: o.signal, visibleMs: 45_000 })).text;
      }
      const rows = read(looseArray(text));
      if (rows.length >= enough) return { rows, provider: p.label };
      if (rows.length > (best?.rows.length ?? 0)) best = { rows, provider: p.label };
      last = new Error(`${p.id}: ${rows.length} usable of ${enough}, ${text.length} characters`);
      if (o.once) break;
    } catch (e) {
      if (o.signal.aborted) throw e;
      last = e;
    }
    console.error("niche", last instanceof Error ? last.message.slice(0, 300) : last);
  }
  if (best) return best;
  throw last;
}

/** Uzbek letters oʻ and gʻ and the sign ʼ, which models write with any quote mark at hand. */
const uzMarks = (r: Record<string, unknown>) => JSON.parse(JSON.stringify(r).replace(/([oOgG])['‘’`ʼ]/g, "$1ʻ").replace(/(\p{L})['’`](?=\p{L})/gu, "$1ʼ")) as Record<string, unknown>;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
/** Free models invent statistics; an idea that leans on a percentage or a year is not shown. */
const invented = (s: string) => /\d\s?%|\b(19|20)\d\d\b/.test(s);

/** Between the draft and the title of the finished card in a saved idea. */
const CARD = " || ";

export async function givenIdeas(userId: string, field: string) {
  const [keys, sigs, angles] = await Promise.all([
    q<{ key: string; n: number }>("select key, count(distinct user_id)::int as n from niche_ideas where key <> 'ai' and user_id <> $1 group by key", [userId]),
    q<{ sig: string }>("select sig from niche_ideas where key = 'ai' order by id desc limit 2000", []),
    // Saved as "field.angle": what counts is what other students of this field got.
    q<{ angle: string; n: number }>("select angle, count(*)::int as n from (select angle from niche_ideas where key = 'ai' and split_part(angle, '.', 1) = $1 order by id desc limit 600) as t group by angle", [field]),
  ]);
  return { used: Object.fromEntries(keys.map((k) => [k.key, k.n])), sigs: sigs.map((s) => stems(s.sig.split(CARD)[0])), titles: sigs.flatMap((s) => (s.sig.includes(CARD) ? [stems(s.sig.split(CARD)[1])] : [])), angles: Object.fromEntries(angles.map((a) => [a.angle.split(".")[1] ?? "", a.n])) };
}

const sigOf = (c: Pick<Concept, "title" | "question">) => `${c.title}. ${c.question}`;
const bank = CORES.map((c) => stems(`${c.title[1]}. ${c.hook[1]}`));

/** Stricter than between ideas of one set: two students must not end up with the same question. */
const GIVEN = 0.5;
/** A draft this close to an example from the prompt was copied from it. */
const COPIED = 0.3;
/** Different drafts can end up as the same card, so finished titles are compared too: nearly all words of both must match, not just those of the shorter one. */
const sameTitle = (a: Set<string>, b: Set<string>) => [...a].filter((w) => b.has(w)).length >= 0.75 * Math.max(a.size, b.size, 1);

/** Concepts that are neither ordinary, nor already given to anyone, nor copies of the bank or of each other. */
export function freshConcepts(all: Concept[], given: Set<string>[]) {
  const kept: { c: Concept; s: Set<string> }[] = [];
  for (const c of all) {
    if (isCliche(`${c.title}. ${c.question} ${c.how}`) || invented(c.question) || unsafe(`${c.title} ${c.question} ${c.how}`)) continue;
    const s = stems(sigOf(c));
    if (given.some((x) => similarity(s, x) >= GIVEN) || [...bank, ...kept.map((k) => k.s)].some((x) => similarity(s, x) >= TOO_CLOSE)) continue;
    kept.push({ c, s });
  }
  return kept.map((k) => k.c);
}

/** Both rest on the same words of the student. */
const sameDetail = (a: Concept, b: Concept) => {
  const x = stems(a.uses), y = stems(b.uses);
  return [...x].filter((w) => [...y].some((v) => v.startsWith(w) || w.startsWith(v))).length >= Math.max(1, Math.min(x.size, y.size) / 2);
};
/** Puts the drafts that differ most from each other first: the model likes to circle around one detail. */
export function varied(all: Concept[]) {
  const left = all.map((c, i) => ({ c, i, s: stems(`${sigOf(c)} ${c.uses} ${c.how}`) }));
  const out: typeof left = left.splice(0, 1);
  while (left.length) {
    const near = (x: (typeof left)[number]) => Math.max(...out.map((o) => similarity(x.s, o.s) + (x.c.place === o.c.place ? 0.5 : 0) + (sameDetail(x.c, o.c) ? 0.5 : 0))) + x.i * 0.02;
    left.sort((a, b) => near(a) - near(b));
    out.push(left.shift()!);
  }
  return out.map((x) => x.c);
}
/** Two ideas do the same thing; titles alone can hide it, so the steps count too. The student's own words (own) are in every idea and prove nothing. */
export function twins(a: NicheIdea, b: NicheIdea, own: Set<string> = new Set()) {
  const about = (...parts: string[]) => new Set([...stems(parts.join(" "))].filter((w) => !own.has(w)));
  // Two cards with nearly the same title look like one idea, whatever is inside.
  if (sameTitle(stems(a.title), stems(b.title))) return true;
  return similarity(about(a.title, a.hook), about(b.title, b.hook)) >= 0.35 || similarity(about(a.title, a.hook, ...a.firstSteps), about(b.title, b.hook, ...b.firstSteps)) >= 0.3;
}

const readConcepts = (rows: Record<string, unknown>[]): Concept[] =>
  rows.map((r) => ({ title: str(r.title, 120), question: str(r.question, 260), uses: str(r.uses, 160), place: str(r.place, 20), how: str(r.how, 260), angle: Object.hasOwn(ANGLES, str(r.angle, 20)) ? str(r.angle, 20) : "" })).filter((c) => c.title && c.question && c.how);

/** Three cards are written at once. A failed or slow one is replaced from the queue of drafts at once, and new drafts are asked for when the queue runs dry. */
const LIMIT = { drafts: 45_000, /** Drafts this late get a rival from another model. */ silent: 17_000, card: 40_000, /** A card this late gets a rival. */ slow: 16_000, all: 80_000 };

async function aiIdeas(x: NicheInput, given: Awaited<ReturnType<typeof givenIdeas>>, userId: string, signal: AbortSignal) {
  const t0 = Date.now();
  let t1 = 0;
  const left = () => LIMIT.all - (Date.now() - t0);
  const brief = nicheBrief(x.answers, x.profile, x.unis, x.city);
  const shown = x.seen.filter((s) => /\s/.test(s));
  const places = [x.answers.world ?? []].flat();
  const own = stems(Object.entries(x.answers).flatMap(([k, v]) => (typeof v === "string" && (k.startsWith("detail.") || k === "notice" || k === "story") ? [v] : [])).join(" "));
  const drafts: Concept[] = [];
  const triedAngles: string[] = [];
  const end = new AbortController();
  const until = (ms: number) => AbortSignal.any([signal, end.signal, AbortSignal.timeout(Math.max(1, Math.min(ms, left())))]);
  const queue: Concept[] = [];
  let wake = () => {};
  /** One round of drafts. They go to the queue while the model is still writing, because a free model can take a minute for all six. */
  const draft = async (skip = 0) => {
    const angles = pickAngles(given.angles, 6, triedAngles);
    triedAngles.push(...angles);
    // Examples come from places the student did not name: a model that copies one is easy to catch, and its details do not get mixed up with theirs.
    const sparks = pickCores(x.answers, x.profile, 3, { seen: [...x.seen, ...CORES.filter((c) => places.includes(c.w)).map(coreKey)], used: given.used });
    const examples = sparks.map((c) => stems(`${c.title[1]}. ${c.hook[1]}`));
    let sent = 0;
    const release = (all: Concept[]) => {
      const next = all.slice(sent);
      if (!next.length) return;
      sent = all.length;
      const own = next.filter((c) => !examples.some((e) => similarity(stems(sigOf(c)), e) >= COPIED));
      const good = varied(freshConcepts(own, [...given.sigs, ...drafts.map((c) => stems(sigOf(c)))]));
      drafts.push(...next);
      if (good.length) t1 ||= Date.now();
      queue.push(...good);
      wake();
    };
    let text = "";
    const trace: Trace = [];
    try {
      const raw = await ask(conceptsPrompt(brief, places, sparks, [...shown, ...drafts.map((c) => c.title)], angles, x.feedback), {
        userId, signal: until(LIMIT.drafts), maxTokens: 1800, temperature: 0.9, skip, trace,
        // Four are enough to choose three that differ.
        onText: (t) => { const grown = t.length > text.length && t.slice(text.length).includes("}"); text = t; if (grown && !sent) { const c = readConcepts(looseArray(t)); if (c.length >= 4) release(c); } },
      }, readConcepts, 3);
      release(raw.rows);
    } catch (e) {
      release(readConcepts(looseArray(text)));
      if (!sent) throw new Error(trace.at(-1) ?? (e instanceof Error ? e.message : "error"));
    }
  };
  const develop = async (concept: Concept, type?: ProjectType, skip = 0) => {
    let bad = "";
    const trace: Trace = [];
    const read = (rows: Record<string, unknown>[]) => rows.slice(0, 1).flatMap((r) => {
      const idea = sanitizeIdeas([x.locale === "uz" ? uzMarks(r) : r])[0];
      if (!idea || !idea.why || !idea.outcome || idea.firstSteps.length < 2) { bad = "unfinished"; return []; }
      const all = [idea.title, idea.hook, idea.why, idea.edge, idea.uniFit, idea.outcome, ...idea.firstSteps].join(" ");
      if (isCliche(`${idea.title}. ${idea.hook}`)) bad = "ordinary"; else if (invented(all)) bad = "numbers";
      return bad ? [] : [idea];
    });
    const limit = until(LIMIT.card);
    try {
      const r = await ask(developPrompt(brief, x.locale, concept, [], shown, x.feedback, type), { userId, signal: limit, maxTokens: 1300, temperature: 0.5, once: true, skip, trace }, read, 1);
      return { idea: r.rows[0], concept, provider: r.provider };
    } catch (e) { throw new Error(bad || (trace.at(-1) ?? (e instanceof Error ? e.message : "error")).slice(0, 90)); }
  };

  const want = [x.answers.type].flat()[0] as ProjectType | undefined;
  const rows: Awaited<ReturnType<typeof develop>>[] = [];
  const lost: string[] = [];
  const running = new Map<Promise<void>, { at: number }>();
  let typed = false, rounds = 0, failed = 0;
  const drafting = new Map<Promise<void>, number>();
  while (rows.length < 3 && left() > 0) {
    const late = [...running.values()].filter((r) => Date.now() - r.at >= LIMIT.slow).length;
    // Late cards keep running, but no more than two rivals for them.
    while (queue.length && left() > 8_000 && running.size - Math.min(late, 2) < 3 - rows.length) {
      const c = queue.shift()!;
      const first = !typed && !!want;
      if (first) typed = true;
      const p: Promise<void> = develop(c, first ? want : undefined, late ? 1 : 0).then(
        (r) => { if (rows.some((o) => twins(o.idea, r.idea, own))) lost.push("twin"); else if (given.titles.some((t) => sameTitle(stems(r.idea.title), t))) lost.push(`given "${r.idea.title.slice(0, 50)}"`); else if (rows.length < 3) rows.push(r); },
        (e) => { lost.push((e as Error).message); if (first) typed = false; },
      ).finally(() => { running.delete(p); });
      running.set(p, { at: Date.now() });
    }
    const short = queue.length + running.size < 3 - rows.length;
    const silent = [...drafting.values()].every((at) => Date.now() - at >= LIMIT.silent);
    if (short && silent && drafting.size < 2 && rounds < 3 && left() > 25_000) {
      const p: Promise<void> = draft(drafting.size + failed).catch((e) => { failed++; lost.push(`drafts: ${(e as Error).message.slice(0, 120)}`); }).finally(() => { drafting.delete(p); });
      drafting.set(p, Date.now());
      rounds++;
    }
    if (!running.size && !drafting.size) break;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const next = Math.min(left(), ...[...[...running.values()].map((r) => r.at + LIMIT.slow - Date.now()), ...[...drafting.values()].map((at) => at + LIMIT.silent - Date.now())].filter((ms) => ms > 0));
    await Promise.race([...running.keys(), ...drafting.keys(), new Promise<void>((ok) => { wake = ok; timer = setTimeout(ok, Math.max(50, next)); })]);
    clearTimeout(timer);
    if (signal.aborted) break;
  }
  end.abort();
  signal.throwIfAborted();
  t1 ||= Date.now();
  const trace = `drafts ${drafts.length} in ${rounds}, ideas ${rows.length}, ${((t1 - t0) / 1000).toFixed(0)}+${((Date.now() - t1) / 1000).toFixed(0)}s${lost.length ? `, lost: ${lost.join("; ")}` : ""}`;
  if (!rows.length) throw new Error(`nothing usable, ${trace}`);
  return { rows: rows.map((r, i) => ({ ...r, idea: { ...r.idea, id: `${r.idea.id}${i}` } })), provider: rows[0].provider, trace };
}

export async function makeIdeas(x: NicheInput, userId: string, signal: AbortSignal, useAi: boolean): Promise<{ ideas: NicheIdea[]; source: NicheState["source"]; provider?: string; why?: string }> {
  const field = ([x.answers.field ?? []].flat()[0] ?? "").slice(0, 20);
  const given = await givenIdeas(userId, field);
  let made: Awaited<ReturnType<typeof aiIdeas>> | null = null;
  let why: string | undefined;
  if (useAi) {
    try { made = await aiIdeas(x, given, userId, signal); } catch (e) {
      if (signal.aborted) throw e;
      why = e instanceof Error ? e.message.slice(0, 200) : "error";
      console.error("niche ai", why);
    }
  }
  const ai = made?.rows ?? [];
  // The bank fills the gap from places the AI ideas have not used.
  const taken = ai.flatMap((r) => (r.concept.place ? CORES.filter((c) => c.w === r.concept.place).map(coreKey) : []));
  const local = ai.length < 3 ? localIdeas(x.answers, x.profile, x.unis, x.locale, { seen: [...x.seen, ...taken], used: given.used, feedback: x.feedback, n: 3 - ai.length }) : [];
  await q(
    "insert into niche_ideas (user_id, key, sig, angle) select $1::text, r->>'key', r->>'sig', r->>'angle' from jsonb_array_elements($2::jsonb) as r",
    [userId, JSON.stringify([...ai.map((r) => ({ key: "ai", sig: `${sigOf(r.concept)}${CARD}${r.idea.title}`, angle: r.concept.angle ? `${field}.${r.concept.angle}` : "" })), ...local.map((i) => ({ key: i.key ?? "", sig: "", angle: "" }))])],
  ).catch((e) => console.error("niche save", e));
  return { ideas: [...ai.map((r) => r.idea), ...local], source: ai.length ? "ai" : "local", provider: made?.provider, why: why ?? made?.trace };
}

/** How many ideas the student got in the last 24 hours. */
export const ideasToday = async (userId: string) => (await one<{ n: number }>("select count(*)::int as n from niche_ideas where user_id = $1 and created_at > now() - interval '1 day'", [userId]))?.n ?? 0;
