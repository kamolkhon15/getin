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

/** Cloudflare models included in the free plan (checked December 2026). In live tests Gemma was the most accurate, used the tools and wrote the best Uzbek; GLM is faster but mixes up facts. */
const CLOUDFLARE_DEFAULTS = ["@cf/google/gemma-4-26b-a4b-it", "@cf/zai-org/glm-4.7-flash", "@cf/openai/gpt-oss-120b"];

const env = (k: string) => process.env[k]?.trim() || "";

export function providers(): Provider[] {
  const all: Provider[] = [];
  if (env("ANTHROPIC_API_KEY") || env("ANTHROPIC_AUTH_TOKEN"))
    all.push({ id: "anthropic", kind: "anthropic", label: "Claude", baseURL: "", apiKey: "", model: env("MENTOR_MODEL") || "claude-opus-5-5", compact: false });
  if (env("GROQ_API_KEY"))
    all.push({ id: "groq", kind: "openai", label: "Groq", baseURL: "https://api.groq.com/openai/v1", apiKey: env("GROQ_API_KEY"), model: env("GROQ_MODEL") || "openai/gpt-oss-120b", compact: true });
  if (env("CEREBRAS_API_KEY"))
    all.push({ id: "cerebras", kind: "openai", label: "Cerebras", baseURL: "https://api.cerebras.ai/v1", apiKey: env("CEREBRAS_API_KEY"), model: env("CEREBRAS_MODEL") || "gpt-oss-120b", compact: true });
  // 10,000 free "neurons" a day: some 130 answers on Gemma 4 or 190 on GLM Flash (measured: about 7,000 tokens in, 350 out). It does not store or train on requests, and it answers in seconds, so it goes before OpenRouter.
  if (env("CLOUDFLARE_ACCOUNT_ID") && env("CLOUDFLARE_API_TOKEN"))
    all.push({ id: "cloudflare", kind: "openai", label: "Cloudflare AI", baseURL: `https://api.cloudflare.com/client/v4/accounts/${env("CLOUDFLARE_ACCOUNT_ID")}/ai/v1`, apiKey: env("CLOUDFLARE_API_TOKEN"), model: env("CLOUDFLARE_MODEL") || CLOUDFLARE_DEFAULTS[0], compact: true });
  if (env("OPENROUTER_API_KEY"))
    all.push({ id: "openrouter", kind: "openai", label: env("OPENROUTER_MODEL") ? "OpenRouter" : "GLM", baseURL: "https://openrouter.ai/api/v1", apiKey: env("OPENROUTER_API_KEY"), model: env("OPENROUTER_MODEL") || OPENROUTER_DEFAULTS[0], compact: false, thinks: true });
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

const shared = globalThis as unknown as { __getinFreeModels?: { at: number; ids: string[] }; __getinBusy?: Map<string, number>; __getinSlow?: Map<string, number> };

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
export const stripThink = (s: string) => s.replace(/<think>[\s\S]*?<\/think>\s*/g, "").replace(/^<think>[\s\S]*$/, "")
  // Gemma leaves an empty "thought <channel|>" block before its text.
  .replace(/^\s*(?:<\|channel>\s*)?thought\s*(?:\n[\s\S]*?<channel\|>\s*|<channel\|>\s*|\n[\s\S]*$|$)/, "").replace(/^\s*<\|?c?h?a?n?n?e?l?\|?>?$/, "");

/** Where a text starts to repeat itself (a line of 60+ characters seen before), or -1. */
export function loopStart(s: string) {
  const seen = new Set<string>();
  let at = 0;
  for (const line of s.split("\n").slice(0, -1)) {
    const key = line.trim();
    if (key.length >= 60) { if (seen.has(key)) return at; seen.add(key); }
    at += line.length + 1;
  }
  return -1;
}

/** What happened on each try, for the logs and the live check: "model: 3s first, 11s, stop". */
export type Trace = string[];

interface ChatReq { messages: OaMessage[]; tools?: OaTool[]; /** The answer must be a tool call. */ mustCall?: boolean; maxTokens?: number; json?: boolean; onText?: (d: string) => void; signal?: AbortSignal; effort?: "none" | "minimal" | "low" | "medium" | "high"; trace?: Trace; /** Start from a later model of the list: "ask again" should not hit the same slow one. */ skip?: number; /** Higher for inventing ideas. */ temperature?: number; /** How long the reader can wait for the first visible word. */ visibleMs?: number }

/** Free models that were silent a moment ago, until when to try others first. */
const slow = () => (shared.__getinSlow ??= new Map<string, number>());

/** One streamed chat completion. Calls onText with visible text deltas; returns text and tool calls. */
export async function openaiChat(p: Provider, req: ChatReq) {
  const until = busy().get(p.id) ?? 0;
  if (until > Date.now()) throw new LlmError("rate_limited", "free quota used up for today", Math.ceil((until - Date.now()) / 1000));
  if (p.id !== "openrouter" && p.id !== "cloudflare") return chatOnce(p, p.model, req);
  // A free host may accept the request and then stay silent, and OpenRouter's own fallback does not cover that. So the models are tried here one by one.
  let models = p.id === "openrouter" ? await openrouterModels() : [...new Set([p.model, ...CLOUDFLARE_DEFAULTS])];
  if (req.skip) models = [...models.slice(req.skip % models.length), ...models.slice(0, req.skip % models.length)];
  else models = [...models].sort((a, b) => Number((slow().get(a) ?? 0) > Date.now()) - Number((slow().get(b) ?? 0) > Date.now()));
  let last: LlmError | null = null;
  for (const model of models.slice(0, 3)) {
    let said = false;
    try {
      // The free models on OpenRouter refuse to answer without thinking, so "none" becomes the least they accept.
      const effort = req.effort === "none" && p.id === "openrouter" ? "minimal" : req.effort;
      const r = await chatOnce(p, model, { ...req, effort, onText: (d) => { said = true; req.onText?.(d); } });
      if (r.text || r.toolCalls.length) return r;
      last = new LlmError("upstream", `${model} gave an empty answer (${r.finish || "no finish"})`);
    } catch (e) {
      if (!(e instanceof LlmError)) throw e;
      // The daily quota and the key are shared by all models; and a half-shown answer must not be started over.
      if (e.code === "cancelled" || e.code === "auth" || said || (busy().get(p.id) ?? 0) > Date.now()) throw e;
      last = e;
    }
    slow().set(model, Date.now() + 10 * 60_000);
  }
  throw last ?? new LlmError("upstream", "no free model is available");
}

/** Silence limits: until the first sign of life, until the first visible word (thinking counts as life, not as an answer), and between two chunks. */
const WAIT = { start: 20_000, visible: 100_000, gap: 25_000 };

async function chatOnce(p: Provider, model: string, req: ChatReq) {
  const router = p.id === "openrouter";
  const effort = req.effort ?? "low";
  const body: Record<string, unknown> = {
    model, messages: req.messages, stream: true, ...(p.id === "cloudflare" ? { stream_options: { include_usage: true } } : {}), max_tokens: (req.maxTokens ?? 2500) + (p.thinks && effort !== "none" ? 6000 : 0), temperature: req.temperature ?? (p.id === "cloudflare" ? 0.4 : 0.6), ...(p.id === "cloudflare" ? { frequency_penalty: 0.3 } : {}),
    // Students are minors: only hosts that do not collect or train on requests.
    ...(router ? { provider: { data_collection: "deny" }, reasoning: effort === "none" ? { enabled: false } : { effort } } : {}),
    // GLM and Gemma think for a long time unless told not to; gpt-oss takes the usual effort setting.
    ...(p.id === "cloudflare" ? (/\/(?:glm|gemma)-/.test(model) ? { chat_template_kwargs: { enable_thinking: false } } : { reasoning_effort: "low" }) : {}),
    ...(req.tools?.length ? { tools: req.tools, tool_choice: req.mustCall ? "required" : "auto" } : {}),
    ...(req.json ? { response_format: { type: "json_object" } } : {}),
    ...(env("AI_REASONING_EFFORT") ? { reasoning_effort: env("AI_REASONING_EFFORT") } : {}),
  };
  const t0 = Date.now();
  const sec = () => `${((Date.now() - t0) / 1000).toFixed(1)}s`;
  let first = "", thought = 0, used = "";
  const note = (end: string) => req.trace?.push(`${model}: ${first ? `first ${first}, ` : ""}${thought ? `${thought} thinking chars, ` : ""}${sec()}${used}, ${end}`);
  // One timer that is wound again on every sign of life.
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;
  const wind = (ms: number) => { clearTimeout(timer); timer = setTimeout(() => { timedOut = true; ctl.abort(); }, ms); };
  const signal = req.signal ? AbortSignal.any([req.signal, ctl.signal]) : ctl.signal;
  const quick = router || p.compact;
  wind(quick ? WAIT.start : 60_000);
  let shown = "";
  try {
    const r = await fetch(`${p.baseURL}/chat/completions`, {
      method: "POST", signal,
      headers: { "content-type": "application/json", authorization: `Bearer ${p.apiKey}`, ...(router ? { "x-title": "Getin" } : {}) },
      body: JSON.stringify(body),
    });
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
    let buf = "", raw = "", finish = "";
    const calls: OaToolCall[] = [];
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i: number;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        // Keep-alive comments (": OPENROUTER PROCESSING") are not a sign of life: the model may still be queued.
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") continue;
        let ev: { usage?: { prompt_tokens?: number; completion_tokens?: number } | null; choices?: { delta?: { content?: string | null; reasoning?: string | null; reasoning_content?: string | null; tool_calls?: { index: number; id?: string; function?: { name?: string; arguments?: string } }[] }; finish_reason?: string | null }[]; error?: { message?: string } };
        try { ev = JSON.parse(data); } catch { continue; }
        if (ev.error) throw new LlmError("upstream", ev.error.message ?? "stream error");
        if (ev.usage) used = `, ${ev.usage.prompt_tokens}+${ev.usage.completion_tokens} tokens`;
        const ch = ev.choices?.[0];
        if (!ch) continue;
        const think = ch.delta?.reasoning ?? ch.delta?.reasoning_content ?? "";
        thought += think.length;
        if (think || ch.delta?.content || ch.delta?.tool_calls?.length) {
          first ||= sec();
          // Thinking may go on for a while, but not forever: the student is looking at an empty bubble.
          const left = shown || calls.length || !quick ? WAIT.gap : Math.min(WAIT.gap, (req.visibleMs ?? WAIT.visible) - (Date.now() - t0));
          wind(Math.max(1, left));
        }
        if (ch.delta?.content) {
          raw += ch.delta.content;
          const vis = stripThink(raw);
          if (vis.length > shown.length && vis.startsWith(shown)) { req.onText?.(vis.slice(shown.length)); shown = vis; }
          // Small models sometimes start writing the same list over and over: stop at the first full repeat.
          const cut = p.compact ? loopStart(raw) : -1;
          if (cut > 0) { note("repeats itself"); void reader.cancel().catch(() => null); return { text: raw.slice(0, cut).trim(), toolCalls: [], finish: "loop", model }; }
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
    note(finish || "no finish");
    return { text: stripThink(raw).trim(), toolCalls: calls.filter(Boolean), finish, model };
  } catch (e) {
    if (req.signal?.aborted) throw new LlmError("cancelled", "cancelled");
    const err = e instanceof LlmError ? e : new LlmError("upstream", timedOut ? `no answer in time after ${sec()}` : String((e as Error)?.message ?? e));
    note(err.reason);
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
