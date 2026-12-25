"use client";

import { useState, type FormEvent } from "react";
import { Bug, Frown, KeyRound, Lightbulb, Meh, MessageCircle, Smile, Trash2 } from "lucide-react";
import { Page, PageHead } from "@/components/kit";

interface Item { id: string; kind: "idea" | "bug" | "review"; mood: number | null; message: string; contact: string | null; page: string | null; locale: string | null; created_at: string; email: string | null }

const KIND = { idea: ["Идея", Lightbulb], bug: ["Ошибка", Bug], review: ["Отзыв", MessageCircle] } as const;
const MOOD = [null, <Frown key="1" size={20} className="text-bad" />, <Meh key="2" size={20} className="text-warn" />, <Smile key="3" size={20} className="text-mint" />];
const ERR: Record<number, string> = { 401: "Ключ не подошёл.", 429: "Слишком много попыток. Попробуй завтра.", 503: "На сервере не задан FEEDBACK_KEY (минимум 12 символов) или нет базы данных." };

/** The owner's inbox. Only in Russian: visitors never see it. */
export default function FeedbackInbox() {
  const [key, setKey] = useState("");
  const [items, setItems] = useState<Item[] | null>(null);
  const [kind, setKind] = useState<"all" | Item["kind"]>("all");
  const [err, setErr] = useState("");
  const [asking, setAsking] = useState<string | null>(null);

  const load = async (e: FormEvent) => {
    e.preventDefault();
    const r = await fetch("/api/feedback", { headers: { "x-feedback-key": encodeURIComponent(key.trim()) } }).catch(() => null);
    if (r?.ok) { setItems(((await r.json()) as { items: Item[] }).items); setErr(""); }
    else setErr(ERR[r?.status ?? 0] ?? "Не получилось загрузить отзывы.");
  };
  const remove = async (id: string) => {
    if (asking !== id) return setAsking(id);
    setAsking(null);
    const r = await fetch(`/api/feedback?id=${id}`, { method: "DELETE", headers: { "x-feedback-key": encodeURIComponent(key.trim()) } }).catch(() => null);
    if (r?.ok) setItems((l) => l?.filter((x) => x.id !== id) ?? null);
    else setErr("Не получилось удалить отзыв.");
  };

  if (!items)
    return (
      <Page>
        <PageHead title="Отзывы" lead="Введи ключ, который задан на сервере как FEEDBACK_KEY." />
        <form onSubmit={(e) => void load(e)} className="card mt-6 max-w-md space-y-3 p-5">
          <input className="input" type="password" autoComplete="current-password" value={key} onChange={(e) => setKey(e.target.value)} aria-label="Ключ" />
          {err && <p role="alert" className="text-sm font-semibold text-bad">{err}</p>}
          <button className="btn-primary w-full"><KeyRound size={17} /> Открыть</button>
        </form>
      </Page>
    );

  const shown = items.filter((x) => kind === "all" || x.kind === kind);
  return (
    <Page>
      <PageHead title="Отзывы" lead={`Всего: ${items.length}`} />
      <div className="mt-5 flex flex-wrap gap-2">
        {(["all", "review", "idea", "bug"] as const).map((k) => (
          <button key={k} onClick={() => setKind(k)} className={`chip ${kind === k ? "!border-ink bg-ink text-paper" : "text-muted"}`}>{k === "all" ? "Все" : KIND[k][0]}</button>
        ))}
      </div>
      {err && <p role="alert" className="mt-4 text-sm font-semibold text-bad">{err}</p>}
      <ul className="mt-5 space-y-3">
        {shown.map((x) => {
          const [name, Icon] = KIND[x.kind];
          return (
            <li key={x.id} className="card p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-muted">
                <Icon size={15} /> {name} {x.mood && MOOD[x.mood]}
                <span className="ml-auto font-medium">{new Date(x.created_at).toLocaleString("ru-RU", { dateStyle: "medium", timeStyle: "short" })}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words">{x.message}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                {x.contact && <span className="font-semibold text-pink">{x.contact}</span>}
                {x.email && <span>{x.email}</span>}
                <span>{x.page} · {x.locale}</span>
                <button onClick={() => void remove(x.id)} onBlur={() => setAsking(null)} className="ml-auto flex items-center gap-1 py-1 font-bold hover:text-bad"><Trash2 size={14} /> {asking === x.id ? "Точно удалить?" : "Удалить"}</button>
              </div>
            </li>
          );
        })}
      </ul>
      {!shown.length && <p className="card mt-5 p-8 text-center text-muted">Отзывов пока нет.</p>}
    </Page>
  );
}
