"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { KeyRound, LogOut, RefreshCw } from "lucide-react";
import { FeedbackList } from "@/components/admin/FeedbackList";
import { Overview } from "@/components/admin/Overview";
import { People, UserSheet } from "@/components/admin/People";
import { Page, PageHead } from "@/components/kit";
import type { FeedbackItem, OverviewData } from "@/lib/admin";

const TABS = [["overview", "Обзор"], ["people", "Ученики"], ["feedback", "Отзывы"]] as const;
type Tab = (typeof TABS)[number][0];
const ERR: Record<number, string> = {
  401: "Пароль не подошёл.", 429: "Слишком много попыток. Попробуй завтра.", 503: "На сервере не задан FEEDBACK_KEY (минимум 12 символов) или нет базы данных.",
};
/** The newest feedback already read in this browser. */
const READ_KEY = "getin.admin.read";
const readUpTo = () => { try { return Number(localStorage.getItem(READ_KEY)) || 0; } catch { return 0; } };

/** The owner's page: students, what they use, and feedback. Only in Russian: visitors never see it. */
export default function Admin() {
  const [state, setState] = useState<"loading" | "locked" | "open" | "failed">("loading");
  const [data, setData] = useState<OverviewData | null>(null);
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [tab, setTab] = useState<Tab>("overview");
  const [user, setUser] = useState<string | null>(null);
  const [read, setRead] = useState(0);
  /** What counted as read when the feedback tab was opened: new ones stay marked while it is on screen. */
  const [newAfter, setNewAfter] = useState(0);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const last = useRef(0);

  const load = useCallback(async () => {
    last.current = Date.now();
    const [a, f] = await Promise.all([fetch("/api/admin").catch(() => null), fetch("/api/feedback").catch(() => null)]);
    if (a?.ok && f?.ok) {
      setData((await a.json()) as OverviewData);
      setItems(((await f.json()) as { items: FeedbackItem[] }).items);
      setRead(readUpTo());
      setErr("");
      setState("open");
    } else if (a?.status === 401 || a?.status === 503) {
      if (a.status === 503) setErr(ERR[503]);
      setState("locked");
    } else {
      setErr("Не получилось загрузить данные.");
      setState((s) => (s === "open" ? s : "failed"));
    }
  }, []);
  const refresh = async () => { setBusy(true); await load(); setBusy(false); };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const back = () => { if (document.visibilityState === "visible" && Date.now() - last.current > 60_000) void load(); };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [load]);

  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await fetch("/api/admin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) }).catch(() => null);
    if (r?.ok) { setPassword(""); setErr(""); await load(); }
    else setErr(ERR[r?.status ?? 0] ?? "Не получилось войти.");
    setBusy(false);
  };
  const signOut = async () => {
    const r = await fetch("/api/admin", { method: "DELETE" }).catch(() => null);
    if (!r?.ok) return setErr("Не получилось выйти.");
    setData(null); setItems([]); setUser(null); setErr(""); setState("locked");
  };
  const open = (t: Tab) => {
    setTab(t);
    if (t !== "feedback") return;
    const newest = Math.max(read, ...items.map((x) => Number(x.id)));
    setNewAfter(read);
    setRead(newest);
    try { localStorage.setItem(READ_KEY, String(newest)); } catch { /* the badge comes back next time */ }
  };

  if (state === "loading") return <Page><p className="py-20 text-center text-muted" role="status">Загружаю…</p></Page>;
  if (state === "failed") return <Page><div className="py-20 text-center"><p role="alert" className="text-muted">{err}</p><button onClick={() => void refresh()} disabled={busy} className="btn-ghost mt-5">Ещё раз</button></div></Page>;
  if (state === "locked" || !data)
    return (
      <Page>
        <PageHead title="Панель владельца" lead="Введи пароль, который задан на сервере как FEEDBACK_KEY." />
        <form onSubmit={(e) => void signIn(e)} className="card mt-6 max-w-md space-y-3 p-5">
          <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-label="Пароль" />
          {err && <p role="alert" className="text-sm font-semibold text-bad">{err}</p>}
          <button className="btn-primary w-full" disabled={busy || !password}><KeyRound size={17} /> Войти</button>
        </form>
      </Page>
    );

  const fresh = items.filter((x) => Number(x.id) > read).length;
  return (
    <Page wide>
      <PageHead title="Панель владельца">
        <button onClick={() => void refresh()} disabled={busy} className="chip"><RefreshCw size={15} className={busy ? "animate-spin" : ""} /> Обновить</button>
        <button onClick={() => void signOut()} className="chip text-muted"><LogOut size={15} /> Выйти</button>
      </PageHead>
      <div className="mt-6 flex gap-1 border-b border-line" role="tablist">
        {TABS.map(([id, name]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => open(id)} className={`-mb-px flex items-center gap-2 border-b-2 px-3 py-3 text-[15px] font-bold transition sm:px-4 ${tab === id ? "border-pink text-ink" : "border-transparent text-muted hover:text-ink"}`}>
            {name}
            {id === "people" && <span className="text-sm font-semibold text-muted">{data.totals.users}</span>}
            {id === "feedback" && (fresh > 0 ? <span className="rounded-full bg-pink px-2 text-xs leading-5 text-on-primary">{fresh}</span> : <span className="text-sm font-semibold text-muted">{data.totals.feedback}</span>)}
          </button>
        ))}
      </div>
      {err && <p role="alert" className="mt-4 text-sm font-semibold text-bad">{err}</p>}
      <div className="mt-5" role="tabpanel">
        {tab === "overview" && <Overview data={data} onUser={setUser} onFeedback={() => open("feedback")} />}
        {tab === "people" && <People users={data.users} total={data.totals.users} onUser={setUser} />}
        {tab === "feedback" && <FeedbackList items={items} newAfter={newAfter} onRemoved={(id) => { setItems((l) => l.filter((x) => x.id !== id)); setData((d) => d && { ...d, totals: { ...d.totals, feedback: d.totals.feedback - 1 } }); }} />}
      </div>
      <UserSheet id={user} onClose={() => setUser(null)} />
    </Page>
  );
}
