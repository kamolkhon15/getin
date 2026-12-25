/**
 * AI providers behind one interface. Claude (paid, best) when ANTHROPIC_API_KEY is set; otherwise free
 * OpenAI-compatible providers: Groq, Cerebras, OpenRouter, Cloudflare, or any custom endpoint. Several can be set at once:
 * when one hits its free limit, the next one answers.
 */
export type ProviderId = "anthropic" | "groq" | "cerebras" | "openrouter" | "cloudflare" | "custom";
export interface Provider {
  id: ProviderId;
  kind: "anthropic" | "openai";
  label: string;
  baseURL: string;
  apiKey: string;
  model: string;
  /** Free tiers have small per-minute token limits: send fewer knowledge cards and less history. */
  compact: boolean;
  /** The model thinks before it answers, and the thinking counts as output: leave room for it. */
  thinks?: boolean;
}

/** Free OpenRouter models that call tools and whose hosts do not train on requests (checked December 2026). */
const OPENROUTER_DEFAULTS = ["z-ai/glm-5.3:free", "recursive/flint-v1.1:free"];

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
    all.push({ id: "openrouter", kind: "openai", label: env("OPENROUTER_MODEL") ? "OpenRouter" : "GLM", baseURL: "https://openrouter.ai/api/v1", apiKey: env("OPENROUTER_API_KEY"), model: env("OPENROUTER_MODEL") || OPENROUTER_DEFAULTS[0], compact: false, thinks: true });
  // 10,000 free "neurons" a day: roughly 40 mentor answers on this model. Cloudflare does not train on requests.
  if (env("CLOUDFLARE_ACCOUNT_ID") && env("CLOUDFLARE_API_TOKEN"))
    all.push({ id: "cloudflare", kind: "openai", label: "Cloudflare AI", baseURL: `https://api.cloudflare.com/client/v4/accounts/${env("CLOUDFLARE_ACCOUNT_ID")}/ai/v1`, apiKey: env("CLOUDFLARE_API_TOKEN"), model: env("CLOUDFLARE_MODEL") || "@cf/openai/gpt-oss-120b", compact: true });
  if (env("AI_BASE_URL") && env("AI_API_KEY"))
    all.push({ id: "custom", kind: "openai", label: env("AI_LABEL") || "AI", baseURL: env("AI_BASE_URL").replace(/\/$/, ""), apiKey: env("AI_API_KEY"), model: env("AI_MODEL") || "gpt-oss-120b", compact: env("AI_COMPACT") !== "0" });
  const order = env("AI_PROVIDERS").split(",").map((s) => s.trim()).filter(Boolean);
  return order.length ? order.map((id) => all.find((p) => p.id === id)).filter((p): p is Provider => !!p) : all;
}

export class LlmError extends Error {
  constructor(public code: "rate_limited" | "auth" | "bad_request" | "upstream" | "cancelled", message: string, public retryAfter = 0) { super(message); }
  /** Short reason for logs and the error event: the provider's own message without ids or keys. */
  get reason() {
    const m = this.message.match(/"message"\s*:\s*"([^"]{1,200})/)?.[1] ?? this.message;
    return `${this.code}: ${m.replace(/sk-[\w-]+|user_\w+|org_\w+/g, "…").slice(0, 200)}`;
  }
}

/** OpenAI chat format (the common denominator of free providers). */
export type OaMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: OaToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };
export interface OaToolCall { id: string; type: "function"; function: { name: string; arguments: string } }
export interface OaTool { type: "function"; function: { name: string; description: string; parameters: object } }

const shared = globalThis as unknown as { __getinFreeModels?: { at: number; ids: string[] }; __getinBusy?: Map<string, number> };

/**
 * Free models come and go within weeks, so the list is read from OpenRouter's public catalogue (cached for 6 hours).
 * The newest GLM goes first, then Flint, then other known open models. Google-hosted ones are left out: Google's terms exclude apps for under-18s.
 */
async function openrouterModels(): Promise<string[]> {
  const pinned = env("OPENROUTER_MODEL");
  if (pinned) return pinned.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3);
  const hit = shared.__getinFreeModels;
  if (hit && Date.now() - hit.at < 6 * 3600_000) return hit.ids;
  let ids = OPENROUTER_DEFAULTS;
  try {
    const r = await fetch("https://openrouter.ai/api/v1/models", { signal: AbortSignal.timeout(5_000) });
    const d = (await r.json()) as { data: { id: string; context_length?: number; supported_parameters?: string[] }[] };
    const rank = [/^z-ai\/glm-\d/, /^recursive\/flint-v?\d/, /^(openai\/gpt-oss-120b|deepseek\/|qwen\/|moonshotai\/|mistralai\/|meta-llama\/)/];
    const place = (id: string) => rank.findIndex((re) => re.test(id));
    const found = d.data
      .filter((m) => m.id.endsWith(":free") && (m.context_length ?? 0) >= 64_000 && m.supported_parameters?.includes("tools") && place(m.id) >= 0)
      .map((m) => m.id)
      .sort((a, b) => place(a) - place(b) || b.localeCompare(a, "en", { numeric: true }));
    if (found.length) ids = found.slice(0, 3);
  } catch (e) {
    console.error("openrouter model list", (e as Error)?.message);
  }
  shared.__getinFreeModels = { at: Date.now(), ids };
  return ids;
}

/** Providers whose daily free quota is used up, until when. Saves every student a pointless wait. */
const busy = () => (shared.__getinBusy ??= new Map<string, number>());

/** Drops reasoning some open models print inline. */
const stripThink = (s: string) => s.replace(/<think>[\s\S]*?<\/think>\s*/g, "").replace(/^<think>[\s\S]*$/, "");

/** One streamed chat completion. Calls onText with visible text deltas; returns text and tool calls. */
export async function openaiChat(p: Provider, req: { messages: OaMessage[]; tools?: OaTool[]; maxTokens?: number; json?: boolean; onText?: (d: string) => void; signal?: AbortSignal; effort?: "low" | "medium" | "high" }) {
  const until = busy().get(p.id) ?? 0;
  if (until > Date.now()) throw new LlmError("rate_limited", "free quota used up for today", Math.ceil((until - Date.now()) / 1000));
  const models = p.id === "openrouter" ? await openrouterModels() : null;
  const body: Record<string, unknown> = {
    model: models?.[0] ?? p.model, messages: req.messages, stream: true, max_tokens: (req.maxTokens ?? 2500) + (p.thinks ? 6000 : 0), temperature: 0.6,
    // Students are minors: only hosts that do not collect or train on requests. The next model answers when the first is down.
    ...(models ? { ...(models.length > 1 ? { models } : {}), provider: { data_collection: "deny" }, reasoning: { effort: req.effort ?? "low" } } : {}),
    ...(req.tools?.length ? { tools: req.tools, tool_choice: "auto" } : {}),
    ...(req.json ? { response_format: { type: "json_object" } } : {}),
    ...(env("AI_REASONING_EFFORT") ? { reasoning_effort: env("AI_REASONING_EFFORT") } : {}),
  };
  let r: Response;
  try {
    r = await fetch(`${p.baseURL}/chat/completions`, {
      method: "POST", signal: req.signal ? AbortSignal.any([req.signal, AbortSignal.timeout(150_000)]) : AbortSignal.timeout(150_000),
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
    if (r.status === 429) {
      // OpenRouter sends the reset time of the daily quota in milliseconds; per-minute limits reset too soon to matter here.
      const reset = Number(r.headers.get("x-ratelimit-reset")) || Number(text.match(/"X-RateLimit-Reset":\s*"?(\d{13})/)?.[1]) || 0;
      if (/per-day|daily free allocation|neurons/i.test(text) || reset - Date.now() > 10 * 60_000) busy().set(p.id, Math.min(reset > Date.now() ? reset : Date.now() + 3600_000, Date.now() + 6 * 3600_000));
    }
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
