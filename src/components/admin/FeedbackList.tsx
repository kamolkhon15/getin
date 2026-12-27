"use client";

import { useState } from "react";
import { Bug, Frown, Lightbulb, Meh, MessageCircle, Smile, Trash2 } from "lucide-react";
import type { FeedbackItem } from "@/lib/admin";
import { ago } from "./format";

const KIND = { idea: ["Идея", Lightbulb], bug: ["Ошибка", Bug], review: ["Отзыв", MessageCircle] } as const;
const MOOD = [null, <Frown key="1" size={20} className="text-bad" />, <Meh key="2" size={20} className="text-warn" />, <Smile key="3" size={20} className="text-mint" />];

export function FeedbackList({ items, newAfter, onRemoved }: { items: FeedbackItem[]; /** Items with a bigger id are marked as new. */ newAfter: number; onRemoved: (id: string) => void }) {
  const [kind, setKind] = useState<"all" | FeedbackItem["kind"]>("all");
  const [asking, setAsking] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const remove = async (id: string) => {
    if (asking !== id) return setAsking(id);
    setAsking(null);
    const r = await fetch(`/api/feedback?id=${id}`, { method: "DELETE" }).catch(() => null);
    if (r?.ok) { setErr(""); onRemoved(id); } else setErr("Не получилось удалить отзыв.");
  };
  const shown = items.filter((x) => kind === "all" || x.kind === kind);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(["all", "review", "idea", "bug"] as const).map((k) => (
          <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={`chip ${kind === k ? "!border-ink bg-ink text-paper" : "text-muted"}`}>{k === "all" ? "Все" : KIND[k][0]}</button>
        ))}
      </div>
      {err && <p role="alert" className="mt-4 text-sm font-semibold text-bad">{err}</p>}
      <ul className="mt-4 space-y-3">
        {shown.map((x) => {
          const [name, Icon] = KIND[x.kind];
          return (
            <li key={x.id} className="card p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-muted">
                <Icon size={15} /> {name} {x.mood && MOOD[x.mood]}
                {Number(x.id) > newAfter && <span className="rounded-full bg-pink px-2 py-0.5 text-on-primary">новый</span>}
                <span className="ml-auto font-medium">{ago(x.created_at)}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words">{x.message}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                {x.contact && <span className="font-semibold text-pink">{x.contact}</span>}
                {x.email && <span>{x.email}</span>}
                <span>{[x.page, x.locale].filter(Boolean).join(" · ")}</span>
                <button onClick={() => void remove(x.id)} onBlur={() => setAsking(null)} className="ml-auto flex items-center gap-1 py-1 font-bold hover:text-bad"><Trash2 size={14} /> {asking === x.id ? "Точно удалить?" : "Удалить"}</button>
              </div>
            </li>
          );
        })}
      </ul>
      {!shown.length && <p className="card mt-4 p-8 text-center text-muted">Отзывов пока нет.</p>}
    </div>
  );
}
