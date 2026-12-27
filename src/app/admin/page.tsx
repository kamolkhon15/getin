"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { KeyRound, LogOut, RefreshCw } from "lucide-react";
import { Analytics } from "@/components/admin/Analytics";
import { FeedbackList } from "@/components/admin/FeedbackList";
import { Overview } from "@/components/admin/Overview";
import { NO_FILTERS, People, UserSheet, type Filters } from "@/components/admin/People";
import { Page, PageHead } from "@/components/kit";
import { PERIODS, type FeedbackItem, type OverviewData, type Period } from "@/lib/admin";

const TABS = [["overview", "Обзор"], ["analytics", "Аналитика"], ["people", "Ученики"], ["feedback", "Отзывы"]] as const;
type Tab = (typeof TABS)[number][0];
const ERR: Record<number, string> = {
  401: "Пароль не подошёл.", 429: "Слишком много попыток. Попробуй завтра.", 503: "На сервере не задан FEEDBACK_KEY (минимум 12 символов) или нет базы данных.",
};
/** The owner's page: students, what they use, and feedback. Only in Russian: visitors never see it. */
export default function Admin() {
  const [state, setState] = useState<"loading" | "locked" | "open" | "failed">("loading");
  const [data, setData] = useState<OverviewData | null>(null);
  const [items, setItems] = useState<FeedbackItem[]>([]);
  /** Kept in the address, so a reload stays on the same tab. Nothing depends on it until the data arrives. */
  const [tab, setTab] = useState<Tab>(() => (typeof window !== "undefined" && TABS.find(([id]) => id === window.location.hash.slice(1))?.[0]) || "overview");
  const [user, setUser] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [period, setPeriod] = useState<Period>(30);
  /** The period of the latest request: an older answer that comes late is dropped. */
  const wanted = useRef<Period>(30);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const last = useRef(0);

  const load = useCallback(async () => {
    last.current = Date.now();
    const days = wanted.current;
    const [a, f] = await Promise.all([fetch(`/api/admin?days=${days}`).catch(() => null), fetch("/api/feedback").catch(() => null)]);
    if (days !== wanted.current) return;
    if (a?.ok && f?.ok) {
      const [d, l] = (await Promise.all([a.json(), f.json()])) as [OverviewData, { items: FeedbackItem[] }];
      if (days !== wanted.current) return;
      setData(d);
      setItems(l.items);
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
    window.history.replaceState(null, "", t === "overview" ? window.location.pathname : `#${t}`);
  };
  const pick = (p: Period) => { setPeriod(p); wanted.current = p; void refresh(); };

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

  const fresh = items.filter((x) => x.status === "new").length;
  return (
    <Page wide>
      <PageHead title="Панель владельца">
        <div className="flex rounded-full border border-line p-1 text-sm font-bold" role="group" aria-label="Период">
          {PERIODS.map((p) => <button key={p} onClick={() => pick(p)} aria-pressed={period === p} className={`rounded-full px-3 py-1 transition ${period === p ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}>{p} дней</button>)}
        </div>
        <button onClick={() => void refresh()} disabled={busy} className="chip"><RefreshCw size={15} className={busy ? "animate-spin" : ""} /> Обновить</button>
        <button onClick={() => void signOut()} className="chip text-muted"><LogOut size={15} /> Выйти</button>
      </PageHead>
      <div className="no-scrollbar bleed mt-6 flex gap-1 overflow-x-auto border-b border-line sm:mx-0 sm:px-0" role="tablist">
        {TABS.map(([id, name]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => open(id)} className={`flex shrink-0 items-center gap-2 border-b-2 px-2 py-3 text-sm font-bold transition sm:px-4 sm:text-[15px] ${tab === id ? "border-pink text-ink" : "border-transparent text-muted hover:text-ink"}`}>
            {name}
            {id === "people" && <span className="hidden text-sm font-semibold text-muted sm:inline">{data.users}</span>}
            {id === "feedback" && (fresh > 0 ? <span className="rounded-full bg-pink px-2 text-xs leading-5 text-on-primary">{fresh}</span> : <span className="text-sm font-semibold text-muted">{items.length}</span>)}
          </button>
        ))}
      </div>
      {err && <p role="alert" className="mt-4 text-sm font-semibold text-bad">{err}</p>}
      <div className={`mt-5 transition-opacity ${data.period !== period ? "opacity-50" : ""}`} role="tabpanel">
        {tab === "overview" && <Overview data={data} onUser={setUser} onFeedback={() => { open("feedback"); window.scrollTo(0, 0); }} onPeople={(f) => { setFilters({ ...NO_FILTERS, ...f }); open("people"); window.scrollTo(0, 0); }} />}
        {tab === "analytics" && <Analytics data={data} />}
        {tab === "people" && <People users={data.list} total={data.users} filters={filters} onFilters={setFilters} onUser={setUser} />}
        {tab === "feedback" && <FeedbackList items={items} onUser={setUser} onChange={(l) => { setItems(l); setData((d) => d && { ...d, feedbackNew: l.filter((x) => x.status === "new").length }); }} />}
      </div>
      <UserSheet id={user} onClose={() => setUser(null)} />
    </Page>
  );
}
