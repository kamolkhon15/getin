import { bump, checkLimit, checkOrigin, clientIp, currentUser, handle, HttpError, readJson } from "@/server/auth";
import { aiConfig } from "@/server/claude";
import { dbConfigured } from "@/server/db";
import { aiReview, aiTopics, type EssayInput } from "@/server/essay";
import { aiScore } from "@/server/essayAi";
import { grammarMarks } from "@/server/essayGrammar";
import { cleanText, looksEnglish } from "@/lib/essayDetect";

export const maxDuration = 300;

const KINDS = ["common_app", "ucas", "supplement", "other"] as const;
const LOCALES = ["ru", "en", "uz"] as const;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const pick = <T extends string>(v: unknown, all: readonly T[], or: T): T => (all.includes(v as T) ? (v as T) : or);

/**
 * Essay checks. Answers with one JSON object per line as parts get ready:
 * {t:"grammar",marks} and {t:"net",z} (our own engines, for everyone; z is how much it reads like AI), then {t:"review",review,provider} or {t:"topics",ideas} (AI, signed-in),
 * (the review repeats with part:true while it grows) or {t:"error",code,why} when the AI part is unavailable. Always ends with {t:"done"}.
 */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const b = await readJson(req, 80_000);
  const s = (b.student && typeof b.student === "object" ? b.student : {}) as Record<string, unknown>;
  const x: EssayInput = {
    kind: pick(b.kind, KINDS, "other"), locale: pick(b.locale, LOCALES, "ru"),
    prompt: text(b.prompt, 1500), limit: Math.max(1, Math.min(20000, Number(b.limit) || 650)), text: text(b.text, 14000),
    student: { grade: text(s.grade, 20), country: text(s.country, 60), major: text(s.major, 160), project: text(s.project, 200), activities: text(s.activities, 600), values: text(s.values, 300) },
  };
  const topics = b.task === "topics";
  if (!topics && x.text.trim().length < 60) throw new HttpError(400, "too_short");
  // Grammar needs no account and no database.
  if (dbConfigured()) await bump(`essay:${clientIp(req)}`, 200);
  const user = dbConfigured() ? await currentUser() : null;
  const cfg = aiConfig();

  const enc = new TextEncoder();
  const stop = new AbortController();
  req.signal.addEventListener("abort", () => stop.abort());
  const body = new ReadableStream({
    async start(c) {
      const send = (o: object) => { try { c.enqueue(enc.encode(`${JSON.stringify(o)}\n`)); } catch { /* the reader left */ } };
      if (!topics) {
        try { send({ t: "grammar", marks: await grammarMarks(x.text, x.locale) }); } catch (e) { console.error("essay grammar", e); send({ t: "grammar", marks: null }); }
        if (looksEnglish(x.text)) try { send({ t: "net", z: await aiScore(cleanText(x.text)) }); } catch (e) { console.error("essay ai check", e); }
      }
      try {
        if (!cfg.enabled) throw new Error("ai_disabled");
        if (!user) throw new Error("not_signed_in");
        const key = `ai:${user.id}`;
        await checkLimit(key, cfg.aiDaily);
        if (topics) {
          const r = await aiTopics({ ...x, notes: text(b.notes, 2000) }, user.id, stop.signal);
          send({ t: "topics", ideas: r.data, provider: r.provider });
        } else {
          const r = await aiReview(x, user.id, stop.signal, (part) => send({ t: "review", review: part, part: true }));
          send({ t: "review", review: r.data, provider: r.provider });
        }
        // A failed answer does not cost the student one of today's checks.
        await bump(key, cfg.aiDaily).catch(() => {});
      } catch (e) {
        send({ t: "error", code: e instanceof HttpError ? "daily_limit" : (e as Error).message, why: (e as Error).cause });
      }
      send({ t: "done" });
      try { c.close(); } catch { /* already closed */ }
    },
    cancel() { stop.abort(); },
  });
  return new Response(body, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
});
