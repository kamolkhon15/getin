"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getDict, type Dict } from "./i18n";
import type { EssayDoc, FieldChange, Locale, NicheState, PastNiche, StudentProfile, TestType } from "./types";
import type { FieldOffer } from "./fieldChange";
import { resetAI } from "./ai";
import { dropDevice } from "./push";
import { isLocale, setCurrentLocale } from "./lang";
import { READINESS_VERSION } from "./readiness";
import type { Opportunity } from "@/data/events";
import { emptyExtra, emptyProfile, hasProgress, mergeSnapshots, normExtra, normProfile, normSnapshot, editedSince, rebaseSnapshot } from "./snapshot";

export { emptyProfile };

const PROFILE_KEY = "getin.profile.v1";
const LOCALE_KEY = "getin.locale";
const DONE_KEY = "getin.done.v1";
const COMPARE_KEY = "getin.compare.v1";
const EXTRA_KEY = "getin.extra.v1";
/** Which account the data in this browser belongs to, the server revision it is based on, and whether it has unsent changes. */
const SYNC_KEY = "getin.sync.v1";
interface SyncMark { user: AccountUser; rev: number; dirty: boolean }

/** localStorage can be missing or throw (private mode, sandboxed frames): never let that break the page. */
const store = {
  get: (k: string) => {
    try { return localStorage.getItem(k); } catch { return null; }
  },
  set: (k: string, v: string) => {
    try { localStorage.setItem(k, v); } catch { /* keep working in memory */ }
  },
  del: (k: string) => {
    try { localStorage.removeItem(k); } catch { /* ignore */ }
  },
};

/** Local calendar date as YYYY-MM-DD (never UTC). */
export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export interface ScoreEntry { id: string; test: TestType; score: number; date: string }
export interface CustomTask { id: string; title: string; minutes: number; date: string }
export interface ChatMsg { role: "user" | "assistant"; text: string; /** A change of field the mentor suggested with this answer. */ offer?: FieldOffer }
export interface Settings { reminder: boolean; weekly: boolean }
export interface Extra {
  tasksDone: Record<string, string[]>; // date -> task ids
  customTasks: CustomTask[];
  scoreLog: ScoreEntry[];
  history: { date: string; value: number; /** Formula version, see READINESS_VERSION. */ v?: number }[]; // daily readiness snapshots
  /** How far the student is with steps the site cannot see (recommendations, interviews, admissions tests), 0..3. */
  prep?: Record<string, number>;
  settings: Settings;
  chat: ChatMsg[];
  /** City for the "near me" opportunities. */
  city: string;
  /** Planned exam dates, YYYY-MM-DD. */
  examDates: Partial<Record<TestType, string>>;
  niche: NicheState | null;
  essays: EssayDoc[];
  savedEvents: string[];
  /** Tasks shown to the student per day: lets the coach see what gets skipped. */
  offered: Record<string, string[]>;
  /** Coach notes the student dismissed (id -> date). */
  dismissed: Record<string, string>;
  /** Copies of saved events that came from Telegram or the web (the post can scroll out of the feed). */
  savedFeed?: Opportunity[];
  /** The last change of the field of study. */
  fieldChange?: FieldChange | null;
  /** Projects put away when the field changed. */
  pastNiches?: PastNiche[];
}
export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

interface Ctx {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Dict;
  profile: StudentProfile | null;
  saveProfile: (p: StudentProfile) => void;
  toggleTarget: (id: string) => void;
  addTargets: (add: StudentProfile["targets"]) => void;
  done: string[];
  toggleDone: (id: string) => void;
  compare: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  extra: Extra;
  toggleTask: (id: string, date?: string) => void;
  addCustomTask: (title: string, minutes: number) => void;
  removeCustomTask: (id: string) => void;
  addScore: (test: TestType, score: number, date: string) => void;
  removeScore: (id: string) => void;
  recordReadiness: (value: number) => void;
  setSettings: (s: Partial<Settings>) => void;
  setChat: (c: ChatMsg[]) => void;
  /** Generic update for the newer sections (niche, essays, events, exam dates). */
  updateExtra: (fn: (e: Extra) => Extra) => void;
  exportData: () => string;
  importData: (json: string) => boolean;
  resetAll: () => void;
  ready: boolean;
  /** Signed-in account (null for guests). Guests keep everything in this browser only. */
  user: AccountUser | null;
  /** True once we know whether someone is signed in. */
  authReady: boolean;
  hasServer: boolean;
  /** "Sign in with Google" is set up on the server. */
  googleOn: boolean;
  /** Marks that a password was set for the current account. */
  passwordSet: () => void;
  /** Server-side AI availability (needs an account). */
  serverAi: { enabled: boolean; search: boolean; provider?: string | null };
  signIn: (email: string, password: string) => Promise<string | null>;
  /** Sets a new password from an emailed link and signs in. */
  resetPassword: (token: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string, name: string, consent: { accepted: boolean; minor: boolean; version: string }) => Promise<string | null>;
  /** False when the server could not be reached and the user is still signed in. */
  signOut: () => Promise<boolean>;
  /** Forgets the account in this browser (after it was deleted). */
  clearAccount: () => void;
  /** Sends unsaved changes to the server now (before the mentor reads them). */
  flush: () => Promise<void>;
  /** Adopts state the server changed (mentor actions). */
  applyServer: (data: Snapshot, rev: number) => void;
  syncState: "idle" | "saving" | "error";
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** True on the real Next.js site, false in the static preview (which has no backend). */
const realSite = () => !!document.querySelector('script[src*="/_next/"]');

export interface AccountUser { id: string; email: string; name: string; /** False for accounts opened with Google. */ hasPassword?: boolean }
export interface Snapshot { profile: StudentProfile | null; done: string[]; compare: string[]; extra: Extra; locale?: Locale }

async function api<T = Record<string, unknown>>(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: T }> {
  try {
    const r = await fetch(url, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) }, credentials: "same-origin" });
    const data = (await r.json().catch(() => ({}))) as T;
    return { ok: r.ok, status: r.status, data };
  } catch {
    return { ok: false, status: 0, data: {} as T };
  }
}

export const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ru");
  setCurrentLocale(locale);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [extra, setExtraState] = useState<Extra>(emptyExtra);
  const [user, setUser] = useState<AccountUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  /** False in the static preview (no backend): account features are hidden there. */
  const [hasServer, setHasServer] = useState(false);
  const [googleOn, setGoogleOn] = useState(false);
  const [serverAi, setServerAi] = useState<{ enabled: boolean; search: boolean; provider?: string | null }>({ enabled: false, search: false });
  const [syncState, setSyncState] = useState<"idle" | "saving" | "error">("idle");
  const rev = useRef(0);
  const dirty = useRef(false);
  /** Set while state from the server is being applied, so it isn't sent straight back. */
  const applying = useRef(false);
  const saving = useRef<Promise<void> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fails = useRef(0);
  const latest = useRef<Snapshot | null>(null);
  const account = useRef<AccountUser | null>(null);
  const lastPull = useRef(0);
  /** What the page opened with, until the account's state arrives. Null when this browser already had unsent edits. */
  const opened = useRef<Snapshot | null>(null);
  const [stamp, setStamp] = useState(0);

  const mark = useCallback(() => {
    if (account.current) store.set(SYNC_KEY, JSON.stringify({ user: account.current, rev: rev.current, dirty: dirty.current } satisfies SyncMark));
    else store.del(SYNC_KEY);
  }, []);
  const readMark = (): SyncMark | null => {
    try {
      const m = JSON.parse(store.get(SYNC_KEY) ?? "null") as SyncMark | null;
      return m?.user?.id ? m : null;
    } catch { return null; }
  };
  const setAccount = useCallback((u: AccountUser | null) => { account.current = u; setUser(u); }, []);

  /** Puts a snapshot on screen. The effects below save it in this browser. */
  const show = useCallback((d: Snapshot) => {
    setProfile(d.profile);
    setDone(d.done);
    setCompare(d.compare);
    setExtraState(d.extra);
    if (isLocale(d.locale)) setLocaleState(d.locale);
    latest.current = d;
    setStamp((n) => n + 1);
  }, []);
  /** Shows state that the server already has. */
  const adopt = useCallback((d: Snapshot) => { applying.current = true; show(d); }, [show]);

  useEffect(() => {
    // Read saved state once on the client (localStorage is not available on the server).
    const read = (k: string): unknown => { try { return JSON.parse(store.get(k) ?? "null"); } catch { return null; } };
    const l = store.get(LOCALE_KEY);
    const ex = read(EXTRA_KEY);
    // Getin used to have a sample student. A browser where it is still open starts clean, and its data must never reach an account.
    const sample = !!(ex as { demo?: boolean } | null)?.demo;
    if (sample) store.del(SYNC_KEY);
    const snap = normSnapshot({ ...(sample ? {} : { profile: read(PROFILE_KEY), done: read(DONE_KEY), extra: ex }), compare: read(COMPARE_KEY), locale: isLocale(l) ? l : undefined });
    if (!readMark()?.dirty) opened.current = { ...snap, locale: snap.locale ?? "ru" };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    show(snap);
    setReady(true);
  }, [show]);

  useEffect(() => {
    document.documentElement.lang = locale === "uz" ? "uz-Latn" : locale;
  }, [locale]);

  // This browser always keeps the current state, so nothing depends on the network.
  useEffect(() => { if (ready) store.set(LOCALE_KEY, locale); }, [ready, locale]);
  useEffect(() => { if (ready) { if (profile) store.set(PROFILE_KEY, JSON.stringify(profile)); else store.del(PROFILE_KEY); } }, [ready, profile]);
  useEffect(() => { if (ready) store.set(DONE_KEY, JSON.stringify(done)); }, [ready, done]);
  useEffect(() => { if (ready) store.set(COMPARE_KEY, JSON.stringify(compare)); }, [ready, compare]);
  useEffect(() => { if (ready) store.set(EXTRA_KEY, JSON.stringify(extra)); }, [ready, extra]);

  /** Sends unsaved changes. One request at a time: overlapping saves would conflict with each other. */
  const push = useCallback(async (keepalive = false): Promise<void> => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    while (saving.current) await saving.current;
    if (!latest.current || !dirty.current || !account.current) return;
    const run = async () => {
      const snap = latest.current!;
      const who = account.current!.id;
      dirty.current = false;
      setSyncState("saving");
      const body = JSON.stringify({ data: snap, rev: rev.current });
      // Browsers cap keepalive bodies at 64 KB; a longer one goes as a normal request.
      const r = await api<{ rev?: number; data?: unknown }>("/api/state", { method: "PUT", body, keepalive: keepalive && body.length < 20_000 });
      if (account.current?.id !== who) return; // signed out meanwhile
      if (r.ok && typeof r.data.rev === "number") {
        rev.current = r.data.rev;
        fails.current = 0;
        setSyncState("idle");
      } else if (r.status === 409) {
        // Another device saved first: combine both and send the result.
        rev.current = r.data.rev ?? 0;
        dirty.current = true;
        show(r.data.data ? mergeSnapshots(normSnapshot(r.data.data), latest.current ?? snap) : snap);
      } else if (r.status === 401) {
        // The session ended. Everything stays in this browser and is sent after the next sign-in.
        dirty.current = true;
        mark();
        setAccount(null);
        setSyncState("idle");
        return;
      } else {
        dirty.current = true;
        fails.current++;
        setSyncState("error");
        timer.current ??= setTimeout(() => void pushRef.current(), Math.min(60_000, 3000 * 2 ** (fails.current - 1)));
      }
      mark();
    };
    saving.current = run().finally(() => { saving.current = null; });
    await saving.current;
  }, [mark, setAccount, show]);
  const pushRef = useRef(push);

  /** Loads the account's state and reconciles it with what this browser has. False when the server can't be reached. */
  const pull = useCallback(async (u: AccountUser, how: "open" | "sign-in"): Promise<boolean> => {
    let st = await api<{ data?: unknown; rev?: number }>("/api/state");
    for (let i = 0; i < 2 && !st.ok && st.status !== 401; i++) { await wait(700 * (i + 1)); st = await api("/api/state"); }
    if (!st.ok) return false;
    const m = readMark();
    const local = latest.current;
    const mine = m?.user.id === u.id;
    rev.current = st.data.rev ?? 0;
    lastPull.current = Date.now();
    const server = st.data.data ? normSnapshot(st.data.data) : null;
    // Guest data joins the account; another account's data never does.
    const guest = !m && !!local && hasProgress(local);
    const base = how === "open" ? opened.current : null;
    opened.current = null;
    setAccount(u);
    if (server && mine && base && local) {
      // Edits made while the answer was on its way go on top of the server's state.
      const next = rebaseSnapshot(base, local, server);
      dirty.current = JSON.stringify(next) !== JSON.stringify(server);
      if (dirty.current) show(next); else adopt(server);
    } else if (server && mine && m.dirty && local) {
      dirty.current = true;
      show(m.rev === rev.current ? local : mergeSnapshots(server, local));
    } else if (server && how === "sign-in" && guest && !hasProgress(server)) {
      dirty.current = true;
      show(mergeSnapshots(server, local));
    } else if (server) {
      dirty.current = false;
      adopt(server);
    } else {
      dirty.current = true;
      show((mine || guest) && local ? local : { ...normSnapshot(null), locale: local?.locale });
    }
    mark();
    return true;
  }, [adopt, mark, setAccount, show]);

  // Who is signed in, and their saved state.
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    void (async () => {
      const known = readMark();
      type Me = { user: AccountUser | null; accounts?: boolean; google?: boolean; ai?: { enabled: boolean; search: boolean; provider?: string | null } };
      let me = await api<Me>("/api/auth/me");
      // A sleeping database or a weak mobile connection must not look like "signed out".
      for (let i = 0; i < 3 && realSite() && !me.ok; i++) { await wait(600 * (i + 1)); if (!alive) return; me = await api("/api/auth/me"); }
      if (!alive) return;
      if (me.ok && me.data && "user" in me.data) {
        setHasServer(me.data.accounts !== false);
        setGoogleOn(!!me.data.google);
        setServerAi(me.data.ai ?? { enabled: false, search: false });
        if (me.data.user) {
          if (!(await pull(me.data.user, "open")) && known?.user.id === me.data.user.id) offline(readMark() ?? known);
        }
      } else {
        setHasServer(realSite());
        if (known && realSite()) offline(readMark() ?? known);
      }
      if (alive) setAuthReady(true);
    })();
    /** No connection: keep working with this browser's copy and send it later. */
    function offline(m: SyncMark) {
      rev.current = m.rev;
      dirty.current = m.dirty;
      setAccount(m.user);
      if (m.dirty) { setSyncState("error"); timer.current ??= setTimeout(() => void pushRef.current(), 5000); }
    }
    return () => { alive = false; };
  }, [ready, pull, setAccount]);

  // Any change while signed in is saved to the server (debounced).
  useEffect(() => {
    if (!ready) return;
    latest.current = { profile, done, compare, extra, locale };
    if (applying.current) { applying.current = false; return; }
    if (!authReady) {
      // The account isn't loaded yet. Remember that there is something to send, even if the page closes now.
      const m = opened.current && editedSince(opened.current, latest.current) ? readMark() : null;
      if (m && !m.dirty) store.set(SYNC_KEY, JSON.stringify({ ...m, dirty: true }));
      return;
    }
    if (!user) {
      // The session ended but the student keeps working: remember to send this after the next sign-in.
      const m = readMark();
      if (m && !m.dirty) store.set(SYNC_KEY, JSON.stringify({ ...m, dirty: true }));
      return;
    }
    dirty.current = true;
    mark();
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void push(), 1200);
  }, [profile, done, compare, extra, locale, user, ready, authReady, push, mark, stamp]);

  // Leaving the page saves at once; coming back picks up changes from other devices.
  useEffect(() => {
    if (!user) return;
    const onVisible = async () => {
      if (document.visibilityState === "hidden") { void push(true); return; }
      if (dirty.current) { void push(); return; }
      if (Date.now() - lastPull.current < 20_000) return;
      lastPull.current = Date.now();
      const r = await api<{ data?: unknown; rev?: number; unchanged?: boolean }>(`/api/state?rev=${rev.current}`);
      if (!r.ok || r.data.unchanged || !r.data.data || dirty.current || saving.current || account.current?.id !== user.id || (r.data.rev ?? 0) <= rev.current) return;
      rev.current = r.data.rev!;
      adopt(normSnapshot(r.data.data));
      mark();
    };
    const onOnline = () => void push();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onOnline);
    return () => { document.removeEventListener("visibilitychange", onVisible); window.removeEventListener("online", onOnline); };
  }, [user, push, adopt, mark]);

  const enter = async (u: AccountUser) => {
    resetAI();
    return (await pull(u, "sign-in")) ? null : "network";
  };

  const signIn = async (email: string, password: string) => {
    const r = await api<{ user?: AccountUser; error?: string }>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    if (!r.ok || !r.data.user) return r.data.error ?? "network";
    return enter(r.data.user);
  };

  const resetPassword = async (token: string, password: string) => {
    const r = await api<{ user?: AccountUser; error?: string }>("/api/auth/reset", { method: "POST", body: JSON.stringify({ token, password }) });
    if (!r.ok || !r.data.user) return r.data.error ?? "network";
    return enter(r.data.user);
  };

  const signUp = async (email: string, password: string, name: string, consent: { accepted: boolean; minor: boolean; version: string }) => {
    const local: Snapshot = { profile, done, compare, extra, locale };
    // A new account takes over what the guest did here, but not another account's data.
    const carry = !readMark() && hasProgress(local);
    const r = await api<{ user?: AccountUser; error?: string; rev?: number }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, name, acceptTerms: consent.accepted, minor: consent.minor, legalVersion: consent.version, state: carry ? local : undefined }),
    });
    if (!r.ok || !r.data.user) {
      // The answer to an earlier try may have been lost on the way: the account is there and the password fits.
      if (r.data.error === "email_taken" && (await signIn(email, password)) === null) return null;
      return r.data.error ?? "network";
    }
    rev.current = r.data.rev ?? 0;
    lastPull.current = Date.now();
    setAccount(r.data.user);
    resetAI();
    if (carry) { dirty.current = false; adopt(local); }
    else { dirty.current = true; show({ ...normSnapshot(null), locale }); }
    mark();
    return null;
  };

  const signOut = async () => {
    await push();
    if (dirty.current && account.current) return false; // unsaved work: don't throw it away
    await dropDevice();
    const r = await api("/api/auth/logout", { method: "POST" });
    // Offline, the session cookie would survive and sign the user back in on reload.
    if (!r.ok && r.status !== 401 && realSite()) { setSyncState("error"); return false; }
    clearAccount();
    return true;
  };

  /** The account's data stays on the server; this browser goes back to a clean guest state. */
  const clearAccount = () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    rev.current = 0;
    dirty.current = false;
    setAccount(null);
    setSyncState("idle");
    resetAI();
    mark();
    adopt({ ...normSnapshot(null), locale });
  };

  const applyServer = (d: Snapshot, r: number) => { rev.current = r; dirty.current = false; adopt(normSnapshot(d)); mark(); };

  const passwordSet = () => { if (user) { setAccount({ ...user, hasPassword: true }); mark(); } };

  const setLocale = (l: Locale) => setLocaleState(l);
  const writeExtra = (fn: (e: Extra) => Extra) => setExtraState(fn);
  const saveProfile = (p: StudentProfile) => setProfile(p);

  const addTargets = (add: StudentProfile["targets"]) => {
    const p = profile ?? emptyProfile();
    saveProfile({ ...p, targets: [...p.targets, ...add.filter((x) => !p.targets.some((y) => y.universityId === x.universityId))] });
  };
  const toggleTarget = (id: string) => {
    const p = profile ?? emptyProfile();
    const has = p.targets.some((t) => t.universityId === id);
    saveProfile({
      ...p,
      targets: has ? p.targets.filter((t) => t.universityId !== id) : [...p.targets, { universityId: id, tier: "dream" }],
    });
  };

  const toggleDone = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next);
  };

  const writeCompare = (next: string[]) => setCompare(next);
  const toggleCompare = (id: string) =>
    writeCompare(compare.includes(id) ? compare.filter((x) => x !== id) : [...compare, id].slice(-3));
  const clearCompare = () => writeCompare([]);

  const toggleTask = (id: string, date = today()) =>
    writeExtra((e) => {
      const list = e.tasksDone[date] ?? [];
      const on = !list.includes(id);
      // A project step ticked in the daily list is the same step on the project page.
      const step = id.split(":project:")[1];
      const niche = step && e.niche ? { ...e.niche, doneTasks: on ? [...new Set([...e.niche.doneTasks, step])] : e.niche.doneTasks.filter((x) => x !== step) } : e.niche;
      return { ...e, niche, tasksDone: { ...e.tasksDone, [date]: on ? [...list, id] : list.filter((x) => x !== id) } };
    });
  const addCustomTask = (title: string, minutes: number) =>
    writeExtra((e) => ({ ...e, customTasks: [...e.customTasks, { id: `c-${newId()}`, title, minutes, date: today() }] }));
  const removeCustomTask = (id: string) => writeExtra((e) => ({ ...e, customTasks: e.customTasks.filter((c) => c.id !== id) }));

  const addScore = (test: TestType, score: number, date: string) => {
    writeExtra((e) => ({ ...e, scoreLog: [...e.scoreLog, { id: newId(), test, score, date }] }));
    // The newest result also becomes the profile's current score, so the gap analysis updates.
    const p = profile ?? emptyProfile();
    const latest = [...extra.scoreLog, { test, score, date }].filter((s) => s.test === test).sort((a, b) => a.date.localeCompare(b.date)).pop();
    if (latest) saveProfile({ ...p, tests: [...p.tests.filter((x) => x.type !== test), { type: test, score: latest.score }] });
  };
  const removeScore = (id: string) => writeExtra((e) => ({ ...e, scoreLog: e.scoreLog.filter((s) => s.id !== id) }));

  const recordReadiness = (value: number) =>
    writeExtra((e) => {
      const d = today();
      const last = e.history[e.history.length - 1];
      if (last?.date === d && last.value === value && last.v === READINESS_VERSION) return e;
      return { ...e, history: [...e.history.filter((h) => h.date !== d), { date: d, value, v: READINESS_VERSION }].slice(-120) };
    });

  const setSettings = (s: Partial<Settings>) => writeExtra((e) => ({ ...e, settings: { ...e.settings, ...s } }));
  const setChat = (c: ChatMsg[]) => writeExtra((e) => ({ ...e, chat: c.slice(-40) }));

  const exportData = () => JSON.stringify({ app: "getin", version: 1, profile, done, compare, extra }, null, 2);
  const importData = (json: string) => {
    try {
      const d = JSON.parse(json);
      if (d?.app !== "getin") return false;
      const n = normSnapshot(d);
      if (!hasProgress(n)) return false;
      show({ ...n, profile: normProfile(d.profile) ?? profile, extra: normExtra(d.extra), locale });
      return true;
    } catch {
      return false;
    }
  };

  const resetAll = () => {
    setProfile(null);
    setDone([]);
    setCompare([]);
    setExtraState(emptyExtra());
  };

  return (
    <AppContext.Provider
      value={{
        locale, setLocale, t: getDict(locale), profile, saveProfile, toggleTarget, addTargets, done, toggleDone, compare, toggleCompare, clearCompare,
        extra, toggleTask, addCustomTask, removeCustomTask, addScore, removeScore, recordReadiness, setSettings, setChat, updateExtra: writeExtra, exportData, importData,
        resetAll, ready,
        user, authReady, hasServer, googleOn, passwordSet, serverAi, signIn, signUp, resetPassword, signOut, clearAccount, flush: push, applyServer, syncState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp outside AppProvider");
  return c;
}
