import { bump, checkLimit, checkOrigin, handle, HttpError, readJson, requireUser } from "@/server/auth";
import { aiConfig } from "@/server/claude";
import { ideasToday, makeIdeas } from "@/server/niche";
import { universityById } from "@/data/universities";
import type { Feedback } from "@/lib/nicheIdeas";
import { normProfile } from "@/lib/snapshot";
import type { Locale, NicheState } from "@/lib/types";

export const maxDuration = 180;

/** Answers of the consultation -> 3 project ideas that nobody else on Getin got. Falls back to the idea bank when the AI is busy. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const user = await requireUser();
  const b = await readJson(req, 60_000);
  const raw = b.answers && typeof b.answers === "object" ? (b.answers as Record<string, unknown>) : {};
  const answers: NicheState["answers"] = Object.fromEntries(Object.entries(raw).slice(0, 30).flatMap(([k, v]): [string, string | string[]][] =>
    typeof v === "string" ? [[k, v.slice(0, 1000)]] : Array.isArray(v) ? [[k, v.filter((x): x is string => typeof x === "string").slice(0, 6).map((x) => x.slice(0, 40))]] : []));
  if (!answers.field) throw new HttpError(400, "bad_input");
  if ((await ideasToday(user.id)) >= 60) throw new HttpError(429, "rate_limited");
  const profile = normProfile(b.profile);
  const cfg = aiConfig();
  const key = `ai:${user.id}`;
  const useAi = cfg.enabled && (await checkLimit(key, cfg.aiDaily).then(() => true, () => false));
  const r = await makeIdeas({
    answers, profile,
    unis: (profile?.targets ?? []).slice(0, 8).flatMap((t) => universityById(t.universityId) ?? []),
    locale: (["ru", "en", "uz"] as const).find((l) => l === b.locale) ?? ("ru" as Locale),
    city: typeof b.city === "string" ? b.city.slice(0, 40) : "",
    seen: Array.isArray(b.seen) ? b.seen.filter((x): x is string => typeof x === "string").slice(-60).map((x) => x.slice(0, 120)) : [],
    feedback: (["common", "hard", "notme"] as const).find((f) => f === b.feedback) as Feedback | undefined,
  }, user.id, req.signal, useAi);
  // Only ideas the AI really made count towards today's limit.
  if (r.source === "ai") await bump(key, cfg.aiDaily).catch(() => {});
  return Response.json({ ...r, limited: cfg.enabled && !useAi });
});
