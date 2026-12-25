/**
 * AI providers behind one interface. Claude (paid, best) when ANTHROPIC_API_KEY is set; otherwise free
 * OpenAI-compatible providers: Groq, Cerebras, OpenRouter, or any custom endpoint. Several can be set at once:
 * when one hits its free limit, the next one answers.
 */
export type ProviderId = "anthropic" | "groq" | "cerebras" | "openrouter" | "custom";
export interface Provider {
  id: ProviderId;
  kind: "anthropic" | "openai";
  label: string;
  baseURL: string;
  apiKey: string;
  model: string;
  /** Free tiers have small per-minute token limits: send fewer knowledge cards and less history. */
  compact: boolean;
}

const env = (k: string) => process.env[k]?.trim() || "";

export function providers(): Provider[] {
  const all: Provider[] = [];
  if (env("ANTHROPIC_API_KEY") || env("ANTHROPIC_AUTH_TOKEN"))
    all.push({ id: "anthropic", kind: "anthropic", label: "Claude", baseURL: "", apiKey: "", model: env("MENTOR_MODEL") || "claude-opus-5-5", compact: false });
  if (env("GROQ_API_KEY"))
    all.push({ id: "groq", kind: "openai", label: "Groq", baseURL: "https://api.groq.com/openai/v1", apiKey: env("GROQ_API_KEY"), model: env("GROQ_MODEL") || "openai/gpt-oss-120b", compact: true });
  if (env("CEREBRAS_API_KEY"))
    all.push({ id: "cerebras", kind: "openai", label: "Cerebras", baseURL: "https://api.cerebras.ai/v1", apiKey: env("CEREBRAS_API_KEY"), model: env("CEREBRAS_MODEL") || "gpt-oss-120b", compact: true });
  if (env("OPENROUTER_API_KEY"))
    all.push({ id: "openrouter", kind: "openai", label: "OpenRouter", baseURL: "https://openrouter.ai/api/v1", apiKey: env("OPENROUTER_API_KEY"), model: env("OPENROUTER_MODEL") || "openai/gpt-oss-120b:free", compact: true });
  if (env("AI_BASE_URL") && env("AI_API_KEY"))
    all.push({ id: "custom", kind: "openai", label: env("AI_LABEL") || "AI", baseURL: env("AI_BASE_URL").replace(/\/$/, ""), apiKey: env("AI_API_KEY"), model: env("AI_MODEL") || "gpt-oss-120b", compact: env("AI_COMPACT") !== "0" });
  const order = env("AI_PROVIDERS").split(",").map((s) => s.trim()).filter(Boolean);
  return order.length ? order.map((id) => all.find((p) => p.id === id)).filter((p): p is Provider => !!p) : all;
}

export class LlmError extends Error {
  constructor(public code: "rate_limited" | "auth" | "bad_request" | "upstream" | "cancelled", message: string, public retryAfter = 0) { super(message); }
}

/** OpenAI chat format (the common denominator of free providers). */
export type OaMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: OaToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };
export interface OaToolCall { id: string; type: "function"; function: { name: string; arguments: string } }
export interface OaTool { type: "function"; function: { name: string; description: string; parameters: object } }

/** Drops reasoning some open models print inline. */
const stripThink = (s: string) => s.replace(/<think>[\s\S]*?<\/think>\s*/g, "").replace(/^<think>[\s\S]*$/, "");

/** One streamed chat completion. Calls onText with visible text deltas; returns text and tool calls. */
export async function openaiChat(p: Provider, req: { messages: OaMessage[]; tools?: OaTool[]; maxTokens?: number; json?: boolean; onText?: (d: string) => void; signal?: AbortSignal }) {
  const body: Record<string, unknown> = {
    model: p.model, messages: req.messages, stream: true, max_tokens: req.maxTokens ?? 2500, temperature: 0.6,
    ...(req.tools?.length ? { tools: req.tools, tool_choice: "auto" } : {}),
    ...(req.json ? { response_format: { type: "json_object" } } : {}),
    ...(env("AI_REASONING_EFFORT") ? { reasoning_effort: env("AI_REASONING_EFFORT") } : {}),
  };
  let r: Response;
  try {
    r = await fetch(`${p.baseURL}/chat/completions`, {
      method: "POST", signal: req.signal ?? AbortSignal.timeout(120_000),
      headers: { "content-type": "application/json", authorization: `Bearer ${p.apiKey}`, ...(p.id === "openrouter" ? { "x-title": "Getin" } : {}) },
      body: JSON.stringify(body),
    });
  } catch (e) {
    if ((e as Error)?.name === "AbortError" && req.signal?.aborted) throw new LlmError("cancelled", "cancelled");
    throw new LlmError("upstream", String((e as Error)?.message ?? e));
  }
  if (!r.ok) {
    const text = await r.text().catch(() => "");
    const ra = Number(r.headers.get("retry-after")) || 0;
    if (r.status === 429) throw new LlmError("rate_limited", text.slice(0, 300), ra);
    if (r.status === 401 || r.status === 403) throw new LlmError("auth", text.slice(0, 300));
    if (r.status === 400 || r.status === 404 || r.status === 413 || r.status === 422) throw new LlmError("bad_request", text.slice(0, 500));
    throw new LlmError("upstream", `${r.status} ${text.slice(0, 300)}`);
  }
  const reader = r.body!.getReader();
  const dec = new TextDecoder();
  let buf = "", raw = "", shown = "", finish = "";
  const calls: OaToolCall[] = [];
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") continue;
      let ev: { choices?: { delta?: { content?: string | null; tool_calls?: { index: number; id?: string; function?: { name?: string; arguments?: string } }[] }; finish_reason?: string | null }[]; error?: { message?: string } };
      try { ev = JSON.parse(data); } catch { continue; }
      if (ev.error) throw new LlmError("upstream", ev.error.message ?? "stream error");
      const ch = ev.choices?.[0];
      if (!ch) continue;
      if (ch.delta?.content) {
        raw += ch.delta.content;
        const vis = stripThink(raw);
        if (vis.length > shown.length && vis.startsWith(shown)) { req.onText?.(vis.slice(shown.length)); shown = vis; }
      }
      for (const tc of ch.delta?.tool_calls ?? []) {
        const c = (calls[tc.index] ??= { id: tc.id ?? `call_${tc.index}`, type: "function", function: { name: "", arguments: "" } });
        if (tc.id) c.id = tc.id;
        if (tc.function?.name) c.function.name += tc.function.name;
        if (tc.function?.arguments) c.function.arguments += tc.function.arguments;
      }
      if (ch.finish_reason) finish = ch.finish_reason;
    }
  }
  return { text: stripThink(raw).trim(), toolCalls: calls.filter(Boolean), finish };
}
