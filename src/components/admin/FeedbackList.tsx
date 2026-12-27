"use client";

import { useState } from "react";
import { Bug, Frown, Lightbulb, Meh, MessageCircle, Smile, Trash2 } from "lucide-react";
import { FEEDBACK_STATUS, type FeedbackItem, type FeedbackStatus } from "@/lib/admin";
import { ago, num } from "./format";

const KIND = { idea: ["Идея", Lightbulb], bug: ["Ошибка", Bug], review: ["Отзыв", MessageCircle] } as const;
const STATUS: Record<FeedbackStatus, string> = { new: "Новый", doing: "В работе", done: "Решено" };
const TABS = { new: "Новые", doing: "В работе", done: "Решённые", all: "Все" } as const;
const MOOD = [null, <Frown key="1" size={20} className="text-bad" />, <Meh key="2" size={20} className="text-warn" />, <Smile key="3" size={20} className="text-mint" />];

export function FeedbackList({ items, onChange, onUser }: { items: FeedbackItem[]; onChange: (items: FeedbackItem[]) => void; onUser: (id: string) => void }) {
  const [status, setStatus] = useState<keyof typeof TABS>(() => (items.some((x) => x.status === "new") ? "new" : "all"));
  const [kind, setKind] = useState<"" | FeedbackItem["kind"]>("");
  const [asking, setAsking] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const send = async (id: string, init: RequestInit, url = "/api/feedback") => {
    setBusy(id);
    const r = await fetch(url, init).catch(() => null);
    setBusy(null);
    setErr(r?.ok ? "" : "Не получилось сохранить. Попробуй ещё раз.");
    return !!r?.ok;
  };
  const mark = async (id: string, to: FeedbackStatus) => {
    if (await send(id, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, status: to }) })) onChange(items.map((x) => (x.id === id ? { ...x, status: to } : x)));
  };
  const remove = async (id: string) => {
    if (asking !== id) return setAsking(id);
    setAsking(null);
    if (await send(id, { method: "DELETE" }, `/api/feedback?id=${id}`)) onChange(items.filter((x) => x.id !== id));
  };
  const ofKind = items.filter((x) => !kind || x.kind === kind);
  const shown = ofKind.filter((x) => status === "all" || x.status === status);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(TABS) as (keyof typeof TABS)[]).map((k) => (
          <button key={k} onClick={() => setStatus(k)} aria-pressed={status === k} className={`chip ${status === k ? "!border-ink bg-ink text-paper" : "text-muted"}`}>{TABS[k]} <b>{num(k === "all" ? ofKind.length : ofKind.filter((x) => x.status === k).length)}</b></button>
        ))}
        <select className={`chip bg-transparent ${kind ? "!border-pink" : "text-muted"}`} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} aria-label="Тип">
          <option value="">Все типы</option>
          {Object.entries(KIND).map(([k, [v]]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      {err && <p role="alert" className="mt-4 text-sm font-semibold text-bad">{err}</p>}
      <ul className="mt-4 space-y-3">
        {shown.map((x) => {
          const [name, Icon] = KIND[x.kind];
          return (
            <li key={x.id} className="card p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-muted">
                <Icon size={15} /> {name} {x.mood && MOOD[x.mood]}
                <span className="ml-auto font-medium">{ago(x.created_at)}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words">{x.message}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                {x.contact && <span className="select-all font-semibold text-pink">{x.contact}</span>}
                {x.user_id && <button onClick={() => onUser(x.user_id!)} className="py-1 underline decoration-line underline-offset-4 hover:text-ink">{x.email}</button>}
                <span>{[x.page, x.locale].filter(Boolean).join(" · ")}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                <div className="flex rounded-full border border-line p-0.5 text-xs font-bold" role="group" aria-label="Статус">
                  {FEEDBACK_STATUS.map((s) => (
                    <button key={s} disabled={busy === x.id} aria-pressed={x.status === s} onClick={() => x.status !== s && void mark(x.id, s)} className={`rounded-full px-3 py-1.5 transition ${x.status === s ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}>{STATUS[s]}</button>
                  ))}
                </div>
                <button disabled={busy === x.id} onClick={() => void remove(x.id)} onBlur={() => setAsking(null)} className="flex items-center gap-1 py-1 text-xs font-bold text-muted hover:text-bad"><Trash2 size={14} /> {asking === x.id ? "Точно удалить?" : "Удалить"}</button>
              </div>
            </li>
          );
        })}
      </ul>
      {!shown.length && <p className="card mt-4 p-8 text-center text-muted">{items.length ? "Здесь пусто." : "Отзывов пока нет."}</p>}
    </div>
  );
}
