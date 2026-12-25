"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Bug, CheckCircle2, Frown, Lightbulb, Loader2, Meh, MessageCircle, Send, Smile } from "lucide-react";
import { useApp } from "@/lib/store";
import { feedbackCopy, type FeedbackKind } from "@/lib/i18n-feedback";
import { PREVIEW } from "@/lib/site";
import { Sheet } from "./Sheet";

const OPEN = "getin:feedback";
/** Opens the feedback form from anywhere (menu, sidebar, footer). It never opens by itself. */
export const openFeedback = () => window.dispatchEvent(new Event(OPEN));

const MOODS = [
  { Icon: Frown, on: "border-bad bg-bad-soft text-bad" },
  { Icon: Meh, on: "border-warn bg-warn-soft text-warn" },
  { Icon: Smile, on: "border-mint bg-good-soft text-mint" },
];
const KINDS: { id: FeedbackKind; Icon: typeof Bug }[] = [
  { id: "review", Icon: MessageCircle }, { id: "idea", Icon: Lightbulb }, { id: "bug", Icon: Bug },
];

export function FeedbackDialog() {
  const { locale } = useApp();
  const F = feedbackCopy(locale);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<FeedbackKind>("review");
  const [mood, setMood] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"edit" | "sending" | "sent">("edit");
  const [err, setErr] = useState<"short" | "limit" | "fail" | null>(null);

  useEffect(() => {
    const show = () => { setState((s) => (s === "sent" ? "edit" : s)); setErr(null); setOpen(true); };
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (PREVIEW || state === "sending") return;
    if (message.trim().length < 3) return setErr("short");
    setErr(null);
    setState("sending");
    const r = await fetch("/api/feedback", {
      method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, mood, message, contact, page: path, locale, website: trap }),
    }).catch(() => null);
    if (r?.ok) {
      setMessage(""); setContact(""); setMood(null);
      setState("sent");
    } else {
      setErr(r?.status === 429 ? "limit" : "fail");
      setState("edit");
    }
  };

  return (
    <Sheet open={open} onClose={() => setOpen(false)} title={F.title} closeLabel={F.close}>
      {state === "sent" ? (
        <div className="py-8 text-center" role="status">
          <CheckCircle2 size={44} className="mx-auto text-mint" />
          <p className="mt-4 font-display text-lg font-bold">{F.thanks}</p>
          <p className="mt-1 text-sm text-muted">{F.thanksSub}</p>
          <div className="mt-6 flex justify-center gap-2">
            <button onClick={() => setState("edit")} className="btn-ghost !px-5 text-sm">{F.another}</button>
            <button onClick={() => setOpen(false)} className="btn-primary !px-5 text-sm">{F.close}</button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => void submit(e)} className="space-y-4">
          <p className="text-sm text-muted">{F.lead}</p>
          {PREVIEW && <p className="rounded-2xl border border-warn bg-warn-soft px-4 py-3 text-sm font-semibold text-warn" role="note">{F.previewNote}</p>}
          <div className="grid grid-cols-3 gap-2">
            {MOODS.map(({ Icon, on }, i) => (
              <button key={i} type="button" aria-pressed={mood === i + 1} onClick={() => setMood(mood === i + 1 ? null : i + 1)}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border py-3 text-xs font-bold transition ${mood === i + 1 ? on : "border-line text-muted hover:text-ink"}`}>
                <Icon size={26} /> {F.moods[i]}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {KINDS.map(({ id, Icon }) => (
              <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}
                className={`flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border text-sm font-semibold transition ${kind === id ? "border-pink bg-accent-soft text-ink" : "border-line text-muted hover:text-ink"}`}>
                <Icon size={15} /> {F.kinds[id]}
              </button>
            ))}
          </div>
          <textarea className="input min-h-28 resize-y" rows={4} maxLength={2000} value={message} onChange={(e) => { setMessage(e.target.value); setErr(null); }} placeholder={F.placeholder[kind]} aria-label={F.message} />
          <label className="block">
            <span className="label">{F.contact} <span className="font-normal opacity-70">· {F.optional}</span></span>
            <input className="input" value={contact} maxLength={120} onChange={(e) => setContact(e.target.value)} placeholder="@username" autoCapitalize="none" autoCorrect="off" />
          </label>
          {/* Bots fill every field; people never see this one. */}
          <input value={trap} onChange={(e) => setTrap(e.target.value)} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px" />
          {err && <p role="alert" className="text-sm font-semibold text-bad">{F[err]}</p>}
          <button className="btn-primary w-full" disabled={PREVIEW || state === "sending"}>
            {state === "sending" ? <><Loader2 size={17} className="animate-spin" /> {F.sending}</> : <><Send size={17} /> {PREVIEW ? F.previewSend : F.send}</>}
          </button>
          <p className="text-xs leading-relaxed text-muted">{F.note} <Link href="/legal/privacy" onClick={() => setOpen(false)} className="underline hover:text-ink">{F.privacy}</Link></p>
        </form>
      )}
    </Sheet>
  );
}
