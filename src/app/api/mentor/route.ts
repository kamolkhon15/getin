import { bump, checkOrigin, handle, HttpError, readJson, requireUser } from "@/server/auth";
import { aiConfig } from "@/server/claude";
import { runMentor, saveTurn } from "@/server/mentor";

export const maxDuration = 300;

/** One mentor turn, streamed as NDJSON lines: {t:"text"|"status"|"memory"|"done"|"error", ...}. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const user = await requireUser();
  const cfg = aiConfig();
  if (!cfg.enabled) throw new HttpError(503, "ai_disabled");
  const b = await readJson<{ message?: string; context?: string; locale?: string; date?: string; skip?: number; ready?: string }>(req, 200_000);
  const question = String(b.message ?? "").trim().slice(0, 4000);
  if (!question) throw new HttpError(400, "empty_message");
  // The app had a ready answer from its own knowledge base: only keep it in the history. No AI, so a separate and larger limit.
  const ready = typeof b.ready === "string" ? b.ready.trim().slice(0, 6000) : "";
  if (ready) {
    await bump(`mentor-ready:${user.id}`, 100);
    await saveTurn(user.id, question, ready);
    return Response.json({ ok: true });
  }
  await bump(`mentor:${user.id}`, cfg.mentorDaily);

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctl) {
      const emit = (e: Record<string, unknown>) => {
        try { ctl.enqueue(enc.encode(`${JSON.stringify(e)}\n`)); } catch { /* client went away */ }
      };
      try {
        await runMentor({
          userId: user.id, question, context: String(b.context ?? ""), date: typeof b.date === "string" ? b.date : undefined,
          locale: b.locale === "en" || b.locale === "uz" ? b.locale : "ru", skip: Math.max(0, Math.min(5, Math.round(Number(b.skip) || 0))), emit, signal: req.signal,
        });
      } catch (e) {
        console.error(e);
        emit({ t: "error", d: "server_error" });
      }
      try { ctl.close(); } catch { /* already closed */ }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
});
