"use client";

import { uzOn } from "@/lib/lang";
import { useEffect, useState } from "react";

/**
 * Claude for the page. Signed-in users get Claude through Getin's server (/api/ai, the API key never reaches the browser).
 * In the claude.ai preview `window.claude.use("sample")` lends the page Claude on the viewer's account.
 * Otherwise this resolves to null and every feature falls back to the built-in engine, so the site never breaks without AI.
 */
export type SampleOpts = {
  onText?: (u: { text: string; delta: string }) => void;
  signal?: AbortSignal;
  cache?: boolean | { gcTime?: number; refresh?: boolean };
  modelTier?: "quick" | "default" | "complex";
  webSearch?: boolean;
  tools?: { name: string; description: string; inputSchema?: object; execute: (input: Record<string, unknown>) => unknown }[];
};
type Msg = { role: "user" | "assistant"; content: string };
export type Sample = ((input: string | Msg[], opts?: SampleOpts) => Promise<{ text: string; truncated: boolean; sources?: { url: string; title: string }[] }>) & {
  json: <T = unknown>(input: string | Msg[], opts?: SampleOpts) => Promise<T>;
  limits: () => Promise<{ tools?: { maxCount: number }; webSearch?: boolean }>;
};

let pending: Promise<Sample | null> | null = null;
let blocked = false;

class AIError extends Error {
  constructor(public code: string, public text?: string) { super(code); }
}

/** Claude through Getin's own server (signed-in users). Same shape as the claude.ai sampler, so pages don't care which one runs. */
function serverSample(): Sample {
  const call = async (input: string | Msg[], opts?: SampleOpts) => {
    let r: Response;
    try {
      r = await fetch("/api/ai", {
        method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", signal: opts?.signal,
        body: JSON.stringify({ input, webSearch: !!opts?.webSearch }),
      });
    } catch (e) {
      throw new AIError((e as Error)?.name === "AbortError" ? "cancelled" : "upstream_error");
    }
    const data = (await r.json().catch(() => ({}))) as { text?: string; sources?: { url: string; title: string }[]; error?: string };
    if (!r.ok) throw new AIError(r.status === 429 ? "rate_limited" : data.error ?? "upstream_error");
    const text = data.text ?? "";
    opts?.onText?.({ text, delta: text });
    return { text, truncated: false, sources: data.sources ?? [] };
  };
  const json = async <T,>(input: string | Msg[], opts?: SampleOpts) => {
    const { text } = await call(input, opts);
    const m = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    const raw = (m ? m[1] : text).trim();
    const start = raw.search(/[[{]/);
    const end = Math.max(raw.lastIndexOf("}"), raw.lastIndexOf("]"));
    if (start < 0 || end < start) throw new AIError("bad_json");
    return JSON.parse(raw.slice(start, end + 1)) as T;
  };
  return Object.assign(call, { json, limits: async () => ({ webSearch: true }) }) as Sample;
}

type ServerInfo = { signedIn: boolean; enabled: boolean; search: boolean };
let serverInfo: Promise<ServerInfo> | null = null;
function server(): Promise<ServerInfo> {
  if (!serverInfo) {
    serverInfo = fetch("/api/auth/me", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => ({ signedIn: !!d?.user, enabled: !!d?.ai?.enabled, search: !!d?.ai?.search }))
      .catch(() => ({ signedIn: false, enabled: false, search: false }));
  }
  return serverInfo;
}
/** Call after sign-in / sign-out so the next page asks the server again. */
export const resetAI = () => { serverInfo = null; pending = null; blocked = false; };

function load(): Promise<Sample | null> {
  if (pending) return pending;
  pending = server().then((s) => {
    if (s.signedIn && s.enabled) return serverSample();
    // Inside the claude.ai preview the page can borrow Claude from the viewer.
    const c = typeof window !== "undefined" ? (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude : undefined;
    return c?.use ? c.use("sample").then((x) => (x as Sample) ?? null).catch(() => null) : null;
  });
  return pending;
}

/** The shared Claude handle, or null when this view has no AI (guest without the preview, AI not configured). */
export function useAI() {
  const [sample, setSample] = useState<Sample | null>(null);
  const [tools, setTools] = useState(false);
  const [search, setSearch] = useState(false);
  const [server_, setServer] = useState(false);
  useEffect(() => {
    let alive = true;
    void load().then(async (s) => {
      if (!alive || !s || blocked) return;
      setSample(() => s);
      const info = await server();
      if (info.signedIn && info.enabled) {
        if (!alive) return;
        setServer(true);
        setSearch(info.search);
        return;
      }
      const lim = await s.limits().catch(() => null);
      if (!alive) return;
      setTools(!!lim?.tools);
      setSearch(!!lim?.webSearch);
    });
    return () => { alive = false; };
  }, []);
  /** Call after an error: hides AI for the rest of the visit when access is refused. */
  const fail = (e: unknown) => {
    const code = (e as { code?: string })?.code;
    if (code && ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed", "ai_disabled", "not_signed_in"].includes(code)) {
      blocked = true;
      setSample(null);
    }
    return code ?? "upstream_error";
  };
  return { sample, tools, search, fail, server: server_ };
}

export const aiErrorText = (code: string, ru: boolean) =>
  code === "rate_limited"
    ? ru ? "Лимит ИИ-запросов на сегодня исчерпан или слишком много запросов подряд. Попробуй позже." : uzOn() ? "Bugungi AI limitiga yetding yoki juda koʻp soʻrov yubording. Keyinroq urinib koʻr." : "You've hit today's AI limit or sent too many requests. Try again later."
    : code === "cancelled"
      ? ""
      : ru ? "ИИ сейчас не ответил, показываю ответ встроенного движка." : uzOn() ? "AI javob bermadi, ichki mexanizm javobini koʻrsatyapman." : "AI didn't answer, showing the built-in engine's answer.";
