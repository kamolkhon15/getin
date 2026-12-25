import type Anthropic from "@anthropic-ai/sdk";
import { bump, checkOrigin, handle, HttpError, readJson, requireUser } from "@/server/auth";
import { BETAS, aiConfig, aiErrorCode, claude, textOf, webTools } from "@/server/claude";
import { KNOWLEDGE } from "@/server/knowledge";
import { LlmError, openaiChat, providers, type OaMessage } from "@/server/llm";
import { cardText, findCards, kbFullText, KB_REVIEWED } from "@/lib/kb";

export const maxDuration = 300;

type In = string | { role: "user" | "assistant"; content: string }[];

const INSTRUCTIONS = "You are Getin's admissions engine for school students applying to top universities. Follow the task in the user message exactly, including its output format. When asked for JSON, reply with only the JSON, no code fences. Be specific and non-generic; ground advice in the knowledge base. Never write essays for submission.";

const CLAUDE_SYSTEM: Anthropic.Beta.BetaTextBlockParam[] = [
  { type: "text", text: INSTRUCTIONS },
  { type: "text", text: `${KNOWLEDGE}\n\n# GETIN ADVICE CARDS (Russian, reviewed ${KB_REVIEWED})\n\n${kbFullText()}`, cache_control: { type: "ephemeral", ttl: "1h" } },
];

/** Generic single-task AI call used by niche ideas, essay review and event search. Same shape as the old in-browser sampler. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const user = await requireUser();
  const cfg = aiConfig();
  if (!cfg.enabled) throw new HttpError(503, "ai_disabled");
  const b = await readJson<{ input?: In; webSearch?: boolean }>(req, 300_000);
  const input = b.input;
  if (!input || (typeof input !== "string" && !Array.isArray(input))) throw new HttpError(400, "bad_input");
  if (b.webSearch && !cfg.webSearch) throw new HttpError(400, "no_search");
  await bump(`ai:${user.id}`, cfg.aiDaily);

  let turns = typeof input === "string"
    ? [{ role: "user" as const, content: input.slice(0, 60000) }]
    : input.slice(-30).map((m) => ({ role: m.role === "assistant" ? ("assistant" as const) : ("user" as const), content: String(m.content).slice(0, 60000) }));
  while (turns.length && turns[0].role !== "user") turns = turns.slice(1);
  if (!turns.length) throw new HttpError(400, "bad_input");

  let lastCode = "upstream_error";
  for (const p of providers()) {
    try {
      if (p.kind === "anthropic") {
        let messages: Anthropic.Beta.BetaMessageParam[] = turns;
        let text = "";
        let sources: { url: string; title: string }[] = [];
        for (let step = 0; step < 4; step++) {
          const msg = await claude().beta.messages.stream(
            {
              model: p.model, max_tokens: 32000, betas: BETAS, fallbacks: "default",
              thinking: { type: "adaptive" }, output_config: { effort: cfg.effort },
              system: CLAUDE_SYSTEM, messages, ...(b.webSearch ? { tools: webTools(5, 4) } : {}),
              metadata: { user_id: user.id },
            },
            { signal: req.signal },
          ).finalMessage();
          const r = textOf(msg.content);
          text += r.text;
          sources = [...sources, ...r.sources];
          if (msg.stop_reason === "refusal" && !text) throw new HttpError(422, "refused");
          if (msg.stop_reason !== "pause_turn") break;
          messages = [...messages, { role: "assistant", content: msg.content as Anthropic.Beta.BetaContentBlockParam[] }];
        }
        return Response.json({ text, truncated: false, sources, provider: p.label });
      }
      // Free model: only the knowledge cards that match the task fit in its context.
      const topic = turns.map((t) => t.content).join(" ").slice(0, 1500);
      const cards = findCards(topic, p.compact ? 3 : 6).map((c) => cardText(c.card)).join("\n\n").slice(0, p.compact ? 4000 : 12000);
      const messages: OaMessage[] = [{ role: "system", content: `${INSTRUCTIONS}\n\nRelevant Getin knowledge cards (reviewed ${KB_REVIEWED}):\n${cards}` }, ...turns];
      const r = await openaiChat(p, { messages, maxTokens: 6000, json: false, signal: req.signal });
      if (!r.text) throw new LlmError("upstream", "empty answer");
      return Response.json({ text: r.text, truncated: false, sources: [], provider: p.label });
    } catch (e) {
      if (e instanceof HttpError) throw e;
      if (req.signal.aborted) throw new HttpError(499, "cancelled");
      lastCode = e instanceof LlmError ? (e.code === "rate_limited" ? "rate_limited" : "upstream_error") : aiErrorCode(e);
      console.error(`ai ${p.id} error`, e);
    }
  }
  throw new HttpError(lastCode === "rate_limited" ? 429 : 502, lastCode);
});
