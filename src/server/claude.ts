import Anthropic from "@anthropic-ai/sdk";
import { providers } from "./llm";

/** Server-side Claude settings. Everything is driven by env vars, so prod/dev/cost tuning needs no code change. */
export function aiConfig() {
  // These free quotas give some 50 answers a day for the whole site, so one student must not use them all.
  const scarce = providers().every((p) => p.id === "openrouter" || p.id === "cloudflare");
  return {
    /** Any AI provider configured (Claude or a free one). */
    enabled: providers().length > 0,
    /** Claude is configured: the only provider with built-in web search. */
    claude: !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN),
    provider: providers()[0]?.label ?? null,
    model: process.env.MENTOR_MODEL || "claude-opus-5-5",
    effort: (process.env.MENTOR_EFFORT || "medium") as "low" | "medium" | "high",
    webSearch: process.env.MENTOR_WEB_SEARCH !== "0" && !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN),
    mentorDaily: Number(process.env.MENTOR_DAILY_LIMIT || (scarce ? 12 : 40)),
    aiDaily: Number(process.env.AI_DAILY_LIMIT || (scarce ? 6 : 30)),
  };
}

const g = globalThis as unknown as { __getinClaude?: Anthropic };
export function claude() {
  if (!g.__getinClaude) g.__getinClaude = new Anthropic({ maxRetries: 2, timeout: 180_000 });
  return g.__getinClaude;
}

/** Beta flags: server-side refusal fallback (a declined request is re-run on Anthropic's recommended fallback model). */
export const BETAS = ["server-side-fallback-2026-07-01"];

export const webTools = (searches = 4, fetches = 3): Anthropic.Beta.BetaToolUnion[] => [
  { type: "web_search_20260318", name: "web_search", max_uses: searches },
  { type: "web_fetch_20260318", name: "web_fetch", max_uses: fetches },
];

/** Maps SDK errors to the short codes the client understands. */
export function aiErrorCode(e: unknown) {
  if (e instanceof Anthropic.RateLimitError) return "rate_limited";
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return "ai_misconfigured";
  if (e instanceof Anthropic.BadRequestError) return "bad_request";
  if (e instanceof Anthropic.APIError) return "upstream_error";
  if (e instanceof Error && e.name === "AbortError") return "cancelled";
  return "upstream_error";
}

/** Text and web sources of a finished message. */
export function textOf(content: Anthropic.Beta.BetaContentBlock[]) {
  let text = "";
  const sources = new Map<string, string>();
  for (const b of content) {
    if (b.type === "text") {
      text += b.text;
      for (const c of b.citations ?? []) if (c.type === "web_search_result_location") sources.set(c.url, c.title ?? c.url);
    }
  }
  return { text: text.trim(), sources: [...sources].map(([url, title]) => ({ url, title })) };
}
