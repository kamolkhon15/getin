"use client";

import { uzOn } from "@/lib/lang";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Bot, Brain, CalendarDays, CheckCircle2, Copy, Globe2, ListChecks, LogIn, Mic, RefreshCw, Repeat2, RotateCcw, ScanSearch, Send, Square, Trash2, TriangleAlert } from "lucide-react";
import { useApp, today, newId, type ChatMsg } from "@/lib/store";
import { usePlan } from "@/lib/usePlan";
import { useAI, aiErrorText, type SampleOpts } from "@/lib/ai";
import { agentPrompt, agentQuick, mentorContext } from "@/lib/mentor";
import { readyAnswer } from "@/lib/skills";
import { offlineAnswer, offlineTask } from "@/lib/offline";
import { takePending } from "@/lib/mentorBus";
import { splitNext } from "@/lib/mentorText";
import { EVENTS } from "@/data/events";
import { Page } from "@/components/kit";
import { homeName } from "@/lib/countries";
import { MAJORS, majorName, majorNames } from "@/lib/fields";
import { normOffer, saysSwitch, switchReply, type FieldOffer } from "@/lib/fieldChange";
import { unisIn } from "@/lib/uniFind";
import { openFieldSwitch } from "@/components/FieldSwitch";
import { PlanEmpty } from "@/components/PlanEmpty";
import type { TestType } from "@/lib/types";

interface Line { role: "user" | "assistant"; text: string; actions?: string[]; sources?: { url: string; title: string }[]; next?: string[]; offer?: FieldOffer }
interface Memory { id: number; category: string; fact: string }

const ERR = {
  ru: { rate_limited: "Лимит ИИ на сегодня закончился, завтра он обновится. Пока отвечаю из базы знаний Getin и по твоему плану:", ai_disabled: "ИИ-ключ ещё не подключён: ментор отвечает из базы знаний Getin и по твоему плану.", not_signed_in: "Сессия закончилась, войди снова.", def: "Ментор сейчас не ответил. Попробуй ещё раз через минуту." },
  en: { rate_limited: "You've used today's AI messages, they reset tomorrow. For now, from Getin's knowledge base and your plan:", ai_disabled: "No AI key connected yet: the mentor answers from Getin's knowledge base and your plan.", not_signed_in: "Your session ended, please sign in again.", def: "The mentor didn't answer. Try again in a minute." },
  uz: { rate_limited: "Bugungi AI limiti tugadi, ertaga yangilanadi. Hozircha Getin bilimlar bazasi va rejang asosida:", ai_disabled: "AI kaliti hali ulanmagan: mentor Getin bilimlar bazasi va rejang asosida javob beradi.", not_signed_in: "Sessiya tugadi, qaytadan kir.", def: "Mentor hozir javob bermadi. Bir daqiqadan keyin yana urinib koʻr." },
};

const WORDS = {
  ru: { copy: "Скопировать", copied: "Скопировано", again: "Спросить ещё раз", modes: "Что умеет ментор", list: [["Подводные камни для меня", "Какие подводные камни есть у меня?"], ["Разбор профиля", "Разбери мой профиль честно"], ["Список вузов", "Проверь мой список вузов"], ["План недели", "Составь мне план на неделю"], ["Пробное интервью", "Проведи пробное интервью"]] },
  en: { copy: "Copy", copied: "Copied", again: "Ask again", modes: "What the mentor can do", list: [["Pitfalls for me", "What pitfalls do I have?"], ["Profile review", "Review my profile honestly"], ["University list", "Check my university list"], ["Week plan", "Plan my week"], ["Mock interview", "Do a mock interview with me"]] },
  uz: { copy: "Nusxalash", copied: "Nusxalandi", again: "Yana soʻrash", modes: "Mentor nimalar qila oladi", list: [["Men uchun yashirin qoidalar", "Menda qanday yashirin qoidalar bor?"], ["Profil tahlili", "Profilimni halol tahlil qil"], ["Universitetlar", "Universitetlar roʻyxatimni tekshir"], ["Haftalik reja", "Haftalik reja tuz"], ["Sinov intervyu", "Sinov intervyu oʻtkaz"]] },
} as const;
const MODE_ICON = [TriangleAlert, ScanSearch, ListChecks, CalendarDays, Mic];

export default function Mentor() {
  const { t, locale, profile, ready, done, extra, setChat, updateExtra, addCustomTask, user, authReady, hasServer, serverAi, flush, applyServer } = useApp();
  const plan = usePlan();
  const M = t.mentor;
  const ai = useAI();
  const ru = locale === "ru";
  /** Without AI, still carry out "add a task" requests so the mentor's promise in its greeting holds. */
  const offline = (question: string, before: Line[]): { text: string; offer?: FieldOffer } => {
    const to = saysSwitch(question, profile);
    if (to) return { text: switchReply(to, locale), offer: normOffer({ to, unis: unisIn(question).map((u) => u.id) }) };
    const task = offlineTask(question);
    if (task) {
      addCustomTask(task.title, task.minutes);
      return { text: ru ? `Готово, добавил в задачи на сегодня: «${task.title}» (${task.minutes} мин).` : uzOn() ? `Tayyor, bugungi vazifalarga qoʻshildi: "${task.title}" (${task.minutes} daq).` : `Done, added to today's tasks: "${task.title}" (${task.minutes} min).` };
    }
    return { text: offlineAnswer(question, profile!, plan.unis, extra, plan.date, plan.open, plan.nudges, locale, done, before) };
  };
  const serverMode = !!user && serverAi.enabled;
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [acts, setActs] = useState<string[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [memory, setMemory] = useState<Memory[] | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const ctl = useRef<AbortController | null>(null);
  const sentPending = useRef(false);
  /** Set by the in-browser AI when it opens the window for a change of field. */
  const offered = useRef<FieldOffer | undefined>(undefined);
  const chat: Line[] = serverMode ? lines : extra.chat;

  const loadMemory = useCallback(async () => {
    const r = await fetch("/api/mentor/memory", { credentials: "same-origin" }).catch(() => null);
    if (r?.ok) setMemory(((await r.json()) as { memory: Memory[] }).memory);
  }, []);

  useEffect(() => {
    if (!serverMode) return;
    let alive = true;
    void (async () => {
      const r = await fetch("/api/mentor/history", { credentials: "same-origin" }).catch(() => null);
      if (alive && r?.ok) setLines(((await r.json()) as { messages: Line[] }).messages);
      if (alive) await loadMemory();
    })();
    return () => { alive = false; };
  }, [serverMode, loadMemory]);

  // Tools for the in-browser (claude.ai preview) mode; the server mentor has its own.
  const tools: NonNullable<SampleOpts["tools"]> = [
    {
      name: "add_task",
      description: "Add a task to the student's task list for today. Returns 'ok'. Use for concrete actions the student agreed to do today.",
      inputSchema: { type: "object", properties: { title: { type: "string" }, minutes: { type: "number" } }, required: ["title"] },
      execute: (i) => {
        const title = String(i.title ?? "").slice(0, 120);
        const minutes = Math.min(240, Math.max(5, Number(i.minutes) || 30));
        if (!title) throw new Error("empty title");
        updateExtra((e) => ({ ...e, customTasks: [...e.customTasks, { id: `c-${newId()}`, title, minutes, date: today() }] }));
        setActs((a) => [...a, `${ru ? "Задача добавлена" : uzOn() ? "Vazifa qoʻshildi" : "Task added"}: ${title} · ${minutes} ${ru ? "мин" : uzOn() ? "daq" : "min"}`]);
        return "ok";
      },
    },
    {
      name: "propose_field_change",
      description: `The student's field of study is now a different one: open the window that shows what will change in the profile and lets them confirm. Saves nothing by itself. field: one of ${MAJORS.filter((m) => m.track).map((m) => m.id).join(", ")}. universities: names that came up for the new field.`,
      inputSchema: { type: "object", properties: { field: { type: "string" }, universities: { type: "array", items: { type: "string" } } }, required: ["field"] },
      execute: (i) => {
        const o = normOffer({ to: i.field, unis: (Array.isArray(i.universities) ? i.universities : []).flatMap((x) => unisIn(String(x), 1).map((u) => u.id)) });
        if (!o) throw new Error("unknown field id");
        if (o.to === profile?.major) return "already the field in the profile";
        offered.current = o;
        return "the window opens after your answer; nothing is saved until the student confirms";
      },
    },
    {
      name: "save_event",
      description: "Bookmark an event from the 'Events near them' list by its id. Returns 'ok'.",
      inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
      execute: (i) => {
        const ev = EVENTS.find((e) => e.id === String(i.id));
        if (!ev) throw new Error(`unknown id; valid: ${EVENTS.map((e) => e.id).join(", ")}`);
        updateExtra((e) => ({ ...e, savedEvents: [...new Set([...(e.savedEvents ?? []), ev.id])] }));
        setActs((a) => [...a, `${ru ? "Сохранено событие" : uzOn() ? "Saqlangan tadbir" : "Saved event"}: ${ev.title}`]);
        return "ok";
      },
    },
    {
      name: "set_exam_date",
      description: "Set the date the student plans to take an exam (SAT, IELTS, ACT, TOEFL), format YYYY-MM-DD. Returns 'ok'.",
      inputSchema: { type: "object", properties: { test: { type: "string", enum: ["SAT", "IELTS", "ACT", "TOEFL"] }, date: { type: "string" } }, required: ["test", "date"] },
      execute: (i) => {
        const test = String(i.test) as TestType;
        const d = String(i.date);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new Error("date must be YYYY-MM-DD");
        updateExtra((e) => ({ ...e, examDates: { ...e.examDates, [test]: d } }));
        setActs((a) => [...a, `${ru ? "Дата экзамена" : uzOn() ? "Imtihon sanasi" : "Exam date"}: ${test} · ${d}`]);
        return "ok";
      },
    },
    {
      name: "log_project",
      description: "Add a short note to the student's niche project log. Returns 'ok' or an error if they have no project.",
      inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] },
      execute: (i) => {
        if (!extra.niche?.chosen) throw new Error("no project chosen yet");
        const text = String(i.text ?? "").slice(0, 300);
        updateExtra((e) => (e.niche ? { ...e, niche: { ...e.niche, log: [...e.niche.log, { date: today(), text }] } } : e));
        setActs((a) => [...a, `${ru ? "Запись в дневник проекта" : uzOn() ? "Loyiha kundaligi" : "Project log"}: ${text}`]);
        return "ok";
      },
    },
  ];

  /** Signed in: the real mentor on the server, with memory, web search and actions. */
  const sendServer = async (question: string, again = false) => {
    if (!profile) return;
    const before = lines;
    const ready = again || saysSwitch(question, profile) ? null : readyAnswer(question, { profile, unis: plan.unis, extra, date: plan.date, open: plan.open, done, l: locale }, before);
    if (ready) {
      setLines((l) => [...l, { role: "user", text: question }, { role: "assistant", text: ready }]);
      await fetch("/api/mentor", { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ message: question, ready }) }).catch(() => null);
      return;
    }
    setLines((l) => [...l, { role: "user", text: question }]);
    setLive("");
    setStatus(M.thinking);
    ctl.current = new AbortController();
    await flush();
    let text = "";
    let final: Line | null = null;
    let err: string | null = null;
    try {
      const r = await fetch("/api/mentor", {
        method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", signal: ctl.current.signal,
        body: JSON.stringify({ message: question, locale, date: today(), ...(again ? { skip: 1 } : {}), context: mentorContext(profile, plan.unis, extra, plan.date, plan.open, done) }),
      });
      if (!r.ok || !r.body) {
        const d = (await r.json().catch(() => ({}))) as { error?: string };
        err = d.error ?? (r.status === 429 ? "rate_limited" : "def");
      } else {
        const reader = r.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let i: number;
          while ((i = buf.indexOf("\n")) >= 0) {
            const raw = buf.slice(0, i);
            buf = buf.slice(i + 1);
            if (!raw.trim()) continue;
            const ev = JSON.parse(raw) as { t: string; d?: unknown; text?: string; actions?: string[]; sources?: Line["sources"]; next?: string[]; offer?: unknown; state?: unknown; rev?: number };
            if (ev.t === "text") { text += String(ev.d); setLive(splitNext(text).text); setStatus(null); }
            else if (ev.t === "status") setStatus(String(ev.d));
            else if (ev.t === "memory") void loadMemory();
            else if (ev.t === "error") err = String(ev.d);
            else if (ev.t === "done") {
              final = { role: "assistant", text: ev.text ?? text, actions: ev.actions ?? [], sources: ev.sources ?? [], next: ev.next ?? [], offer: normOffer(ev.offer) };
              if (ev.state && typeof ev.rev === "number") applyServer(ev.state as never, ev.rev);
            }
          }
        }
      }
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") err = "def";
    }
    const fin = final as Line | null;
    if (fin) { setLines((l) => [...l, fin]); if (fin.offer) openFieldSwitch(fin.offer); }
    else if (splitNext(text).text) setLines((l) => [...l, { role: "assistant", ...splitNext(text) }]);
    else if (err && ["ai_unavailable", "rate_limited_upstream", "ai_disabled", "def", "server_error", "rate_limited"].includes(err)) {
      // The AI is out of free quota or unreachable: answer from the knowledge base instead of failing.
      const note = err === "rate_limited" ? ERR[locale].rate_limited : ru ? "ИИ сейчас перегружен, поэтому отвечаю из базы знаний Getin:" : uzOn() ? "AI hozir band, shuning uchun Getin bilimlar bazasidan javob:" : "The AI is busy right now, so here's the answer from Getin's knowledge base:";
      const off = offline(question, before);
      setLines((l) => [...l, { role: "assistant", text: `${note}\n\n${off.text}`, offer: off.offer }]);
      if (off.offer) openFieldSwitch(off.offer);
    } else if (err && err !== "cancelled") {
      const E = ERR[locale] as Record<string, string>;
      const code = err;
      setLines((l) => [...l, { role: "assistant", text: E[code] ?? E.def }]);
    }
    setLive(null);
    setStatus(null);
  };

  /** Guest or preview: in-browser Claude when available, otherwise the built-in engine. */
  const sendLocal = async (question: string) => {
    if (!profile) return;
    const history: ChatMsg[] = [...extra.chat, { role: "user", text: question }];
    setChat(history);
    let answer = "";
    offered.current = undefined;
    if (ai.sample) {
      ctl.current = new AbortController();
      try {
        const sys = agentPrompt(profile, plan.unis, extra, plan.date, plan.open, locale, ai.tools, done);
        const msgs = [{ role: "user" as const, content: sys }, ...history.slice(-16).map((m) => ({ role: m.role, content: m.text }))];
        while (msgs.length > 1 && msgs[1].role !== "user") msgs.splice(1, 1);
        setLive(M.thinking);
        const r = await ai.sample(msgs, { cache: false, signal: ctl.current.signal, onText: ({ text: tx }) => setLive(splitNext(tx).text), ...(ai.tools ? { tools } : {}) });
        answer = splitNext(r.text).text;
      } catch (e) {
        const code = ai.fail(e);
        const partial = (e as { text?: string }).text;
        if (code === "cancelled" && partial) answer = partial;
        else if (code === "rate_limited") answer = aiErrorText(code, ru);
      }
    }
    if (!answer) { const off = offline(question, history.slice(0, -1)); answer = off.text; offered.current = off.offer; }
    const offer = offered.current;
    setLive(null);
    setChat([...history, { role: "assistant", text: answer, ...(offer ? { offer } : {}) }]);
    if (offer) openFieldSwitch(offer);
  };

  /** `again`: the student was not happy with the answer, so another model gives the next one. */
  const send = async (text: string, again = false) => {
    const question = text.trim();
    if (!question || busy || !profile) return;
    setQ("");
    if (boxRef.current) boxRef.current.style.height = "";
    setActs([]);
    setBusy(true);
    if (serverMode) await sendServer(question, again);
    else await sendLocal(question);
    setBusy(false);
  };

  const clear = async () => {
    if (serverMode) {
      await fetch("/api/mentor/history", { method: "DELETE", credentials: "same-origin" }).catch(() => null);
      setLines([]);
    } else setChat([]);
  };

  const forget = async (id?: number) => {
    await fetch(`/api/mentor/memory${id ? `?id=${id}` : ""}`, { method: "DELETE", credentials: "same-origin" }).catch(() => null);
    void loadMemory();
  };

  useEffect(() => {
    if (!ready || !authReady || !profile || sentPending.current) return;
    sentPending.current = true;
    const p = takePending();
    if (p) { const id = setTimeout(() => void send(p), 500); return () => clearTimeout(id); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, authReady, profile]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chat.length, live, status]);

  if (!ready) return null;
  if (!profile) return <PlanEmpty text={t.dashboard.empty} />;

  const W = WORDS[locale];
  const n = extra.niche?.chosen;
  const knows = [
    `${profile.grade} ${ru ? "класс" : uzOn() ? "sinf" : "grade"}${profile.country ? ` · ${homeName(profile.country, locale)}` : ""}`,
    ...(majorNames(profile, locale) ? [`${ru ? "Направление" : uzOn() ? "Yoʻnalish" : "Field"}: ${majorNames(profile, locale)}`] : []),
    profile.tests.filter((x) => x.score !== null).map((x) => `${x.type} ${x.score}`).join(" · ") || "—",
    plan.unis.map((u) => u.name.replace(/ \(.*\)/, "")).join(", ") || "—",
    n ? `${ru ? "Проект" : uzOn() ? "Loyiha" : "Project"}: ${n.title}` : ru ? "Ниша ещё не выбрана" : uzOn() ? "Hali nisha yoʻq" : "No niche yet",
    `${ru ? "Эссе" : uzOn() ? "Esselar" : "Essays"}: ${extra.essays?.length ?? 0}${extra.essays?.[0]?.review ? ` · ${extra.essays[0].review.score}/100` : ""}`,
    `${ru ? "Серия" : uzOn() ? "Ketma-ket" : "Streak"}: ${plan.streakDays} ${ru ? "дн." : uzOn() ? "kun" : "days"}`,
  ];
  const badge = serverMode
    ? `${serverAi.provider ?? "AI"} · ${ru ? `память${serverAi.search ? " · поиск" : ""} · действия` : uzOn() ? `xotira${serverAi.search ? " · qidiruv" : ""} · amallar` : `memory${serverAi.search ? " · search" : ""} · actions`}`
    : ai.sample ? (ai.tools ? (ru ? "Claude · может действовать" : uzOn() ? "Claude · harakat qila oladi" : "Claude · can act") : M.ai) : (ru ? "База знаний Getin" : uzOn() ? "Getin bilimlar bazasi" : "Getin knowledge base");

  return (
    <Page fill>
      <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <h1 className="font-display text-xl font-bold lg:text-3xl">{M.title}</h1>
        <div className="flex min-w-0 items-center gap-1.5">
          <span className={`truncate text-xs font-semibold ${serverMode || ai.sample ? "text-mint" : "text-muted"}`}>{badge}</span>
          {chat.length > 0 && <button onClick={() => void clear()} aria-label={M.clear} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-muted"><RotateCcw size={15} /></button>}
        </div>
      </div>

      {authReady && hasServer && !user && (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-lilac/40 bg-accent-soft/50 p-3 text-sm sm:mt-4 sm:p-4">
          <Brain size={18} className="shrink-0 text-lilac max-sm:hidden" />
          <span className="flex-1 leading-snug max-sm:line-clamp-3 max-sm:text-[13px]">{ru ? "Войди в аккаунт, и ментор станет полноценным ИИ: запомнит тебя, будет сам вносить задачи и даты и сохранит прогресс на всех устройствах." : uzOn() ? "Toʻliq AI mentorni ochish uchun hisobingga kir: u seni eslaydi, vazifa va sanalarni oʻzi qoʻshadi va natijalarni qurilmalar orasida sinxronlaydi." : "Sign in to unlock the full AI mentor: it remembers you, adds tasks and dates itself and syncs progress across devices."}</span>
          <Link href="/login?next=/mentor" className="btn-primary shrink-0 !px-4 !py-2 text-sm"><LogIn size={16} /> {ru ? "Войти" : uzOn() ? "Kirish" : "Sign in"}</Link>
        </div>
      )}
      {user && authReady && !serverAi.enabled && (
        <p className="mt-4 rounded-2xl border border-line p-4 text-sm text-muted">{ERR[locale].ai_disabled}</p>
      )}

      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-4 lg:mt-4 lg:grid lg:grid-cols-[1fr_300px] lg:grid-rows-[minmax(0,1fr)]">
        <section className="flex min-h-0 flex-1 flex-col lg:rounded-[22px] lg:border lg:border-line lg:bg-card lg:p-5">
          <div className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain">
            <Bubble role="assistant" text={ru ? `Привет${profile.name ? `, ${profile.name}` : ""}! Я вижу твой профиль, план и${n ? ` проект «${n.title}»` : " что ниши пока нет"}. Спрашивай что угодно: стратегия, вузы, гранты, проект, эссе, экзамены, события. Скажи «добавь» или «напомни», и я сам внесу это в план.` : uzOn() ? `Salom${profile.name ? `, ${profile.name}` : ""}! Men profiling, rejang va${n ? ` "${n.title}" loyihangni` : " hali nishang yoʻqligini"} koʻryapman. Xohlagan narsani soʻra: strategiya, universitetlar, grantlar, loyiha, esselar, imtihonlar, tadbirlar. "Qoʻsh" yoki "eslat" desang, rejangga kiritib qoʻyaman.` : `Hi${profile.name ? `, ${profile.name}` : ""}! I can see your profile, plan and${n ? ` project "${n.title}"` : " that you don't have a niche yet"}. Ask anything: strategy, universities, scholarships, project, essays, exams, events. Say "add" or "remind me" and I'll put it in your plan.`} />
            {chat.length === 0 && !busy && (
              <div className="ml-11 grid max-w-md grid-cols-2 gap-2" aria-label={W.modes}>
                {W.list.map(([label, ask], i) => {
                  const Icon = MODE_ICON[i];
                  return (
                    <button key={label} onClick={() => void send(ask)} className="flex items-center gap-2 rounded-2xl border border-line bg-card p-3 text-left first:col-span-2 text-sm font-semibold transition hover:border-pink/50 hover:bg-soft">
                      <Icon size={17} className="shrink-0 text-lilac" /> {label}
                    </button>
                  );
                })}
              </div>
            )}
            {chat.map((m, i) => (
              <Fragment key={i}>
                <Bubble role={m.role} text={m.text} sources={(m as Line).sources} />
                {m.offer?.to && (m.offer.to === profile.major
                  ? <Action text={`${ru ? "Сфера в профиле" : uzOn() ? "Profildagi soha" : "Field in your profile"}: ${majorName(profile, locale)}`} />
                  : <button onClick={() => openFieldSwitch(m.offer)} className="btn-primary ml-11 !py-2.5 text-sm"><Repeat2 size={16} /> {ru ? "Сменить сферу" : uzOn() ? "Sohani oʻzgartirish" : "Change field"}: {majorName({ major: m.offer.to }, locale)}</button>)}
                {(m as Line).actions?.map((a) => <Action key={a} text={a} />)}
                {m.role === "assistant" && i === chat.length - 1 && !busy && (
                  <div className="ml-11 flex flex-wrap items-center gap-2">
                    {((m as Line).next ?? []).map((x) => (
                      <button key={x} onClick={() => void send(x)} className="rounded-full border border-lilac/50 px-3 py-1.5 text-left text-[13px] font-semibold transition hover:bg-soft">{x}</button>
                    ))}
                    <CopyButton text={m.text} label={W.copy} done={W.copied} />
                    {chat[i - 1]?.role === "user" && (
                      <button onClick={() => void send(chat[i - 1].text, true)} aria-label={W.again} title={W.again} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:text-ink"><RefreshCw size={14} /></button>
                    )}
                  </div>
                )}
              </Fragment>
            ))}
            {live && <Bubble role="assistant" text={live} />}
            {busy && !live && <Bubble role="assistant" text={status ?? M.thinking} pulse />}
            {busy && live && status && <p className="ml-11 text-xs font-semibold text-muted">{status}</p>}
            {acts.map((a) => <Action key={a} text={a} />)}
            <div ref={endRef} />
          </div>
          <div className="bleed no-scrollbar mt-3 flex shrink-0 gap-2 overflow-x-auto lg:hidden">
            {agentQuick(plan.unis, extra, locale, profile).map((p) => (
              <button key={p} onClick={() => void send(p)} disabled={busy} className="shrink-0 whitespace-nowrap rounded-full border border-line bg-card px-3.5 py-2 text-[13px] font-semibold disabled:opacity-50">{p}</button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); void send(q); }} className="mt-3 flex shrink-0 items-end gap-2 lg:mt-4">
            <textarea
              ref={boxRef} rows={1} className="input no-scrollbar max-h-36 resize-none !rounded-[22px] leading-snug" value={q} placeholder={M.ph} aria-label={M.ph} enterKeyHint="send" maxLength={4000}
              onChange={(e) => { setQ(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${e.target.scrollHeight + 2}px`; }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(q); } }}
            />
            {busy && (serverMode || ai.sample) ? (
              <button type="button" onClick={() => ctl.current?.abort()} className="btn-ghost !px-4" aria-label="Stop"><Square size={16} /></button>
            ) : (
              <button className="btn-primary !px-4" disabled={busy || !q.trim()} aria-label={M.send}><Send size={18} /></button>
            )}
          </form>
        </section>
        <aside className="no-scrollbar hidden min-h-0 space-y-4 overflow-y-auto overscroll-contain lg:block">
          <section className="card p-5">
            <h2 className="eyebrow">{W.modes}</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {W.list.map(([label, ask], i) => {
                const Icon = MODE_ICON[i];
                return (
                  <button key={label} onClick={() => void send(ask)} disabled={busy} className="flex flex-col gap-2 rounded-2xl border border-line p-3 text-left first:col-span-2 text-[13px] font-semibold leading-tight transition hover:border-pink/50 hover:bg-soft disabled:opacity-50">
                    <Icon size={17} className="text-lilac" /> {label}
                  </button>
                );
              })}
            </div>
          </section>
          <section className="card p-5">
            <h2 className="eyebrow">{M.quick}</h2>
            <div className="mt-3 flex flex-col gap-2">
              {agentQuick(plan.unis, extra, locale, profile).map((p) => (
                <button key={p} onClick={() => void send(p)} disabled={busy} className="rounded-2xl border border-line px-3 py-2.5 text-left text-sm font-semibold transition hover:border-pink/50 hover:bg-soft disabled:opacity-50">{p}</button>
              ))}
            </div>
          </section>
          {serverMode && (
            <section className="card p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="eyebrow">{ru ? "Что ментор помнит" : uzOn() ? "Mentor nimani eslab qolgan" : "What the mentor remembers"}</h2>
                {!!memory?.length && <button onClick={() => void forget()} className="text-xs font-bold text-muted hover:text-bad">{ru ? "Стереть всё" : uzOn() ? "Hammasini unutish" : "Forget all"}</button>}
              </div>
              {!memory?.length ? (
                <p className="mt-3 text-sm text-muted">{ru ? "Пока ничего. Расскажи о целях, сильных сторонах и ограничениях, и я запомню." : uzOn() ? "Hozircha hech narsa. Maqsadlaring, kuchli tomonlaring va cheklovlaringni aytib ber, eslab qolaman." : "Nothing yet. Tell me your goals, strengths and constraints and I'll remember."}</p>
              ) : (
                <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1 text-sm">
                  {memory.map((m) => (
                    <li key={m.id} className="group flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint" />
                      <span className="flex-1">{m.fact}</span>
                      <button onClick={() => void forget(m.id)} aria-label={ru ? "Забыть" : uzOn() ? "Unutish" : "Forget"} className="shrink-0 text-muted opacity-60 hover:text-bad group-hover:opacity-100"><Trash2 size={14} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
          <section className="card p-5">
            <h2 className="eyebrow">{M.knows}</h2>
            <ul className="mt-3 space-y-2 text-sm">{knows.map((k) => <li key={k} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lilac" />{k}</li>)}</ul>
          </section>
        </aside>
      </div>
      </div>
    </Page>
  );
}

function Action({ text }: { text: string }) {
  return <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="ml-11 flex w-fit items-center gap-2 rounded-full bg-good-soft px-3 py-1.5 text-xs font-bold text-good"><CheckCircle2 size={14} /> {text}</motion.p>;
}

/** Bold (**word**) and links; the mentor's lists already read well as plain lines. */
function Rich({ text }: { text: string }) {
  const clean = text.replace(/^#{1,4}\s+(.+)$/gm, "**$1**").replace(/^(\s*)[*-]\s+/gm, "$1• ");
  return <>{clean.split(/\*\*([^*\n]+)\*\*/g).map((p, i) => (i % 2 ? <strong key={i} className="font-bold">{p}</strong> : <Linked key={i} text={p} />))}</>;
}

function CopyButton({ text, label, done }: { text: string; label: string; done: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={() => void navigator.clipboard?.writeText(text.replace(/\*\*/g, "")).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); }).catch(() => null)}
      aria-label={ok ? done : label} title={ok ? done : label} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:text-ink"
    >
      {ok ? <CheckCircle2 size={14} className="text-good" /> : <Copy size={14} />}
    </button>
  );
}

/** Turns bare https links in the mentor's text into clickable links. */
function Linked({ text }: { text: string }) {
  const parts = text.split(/(https:\/\/[^\s)»"]+)/g);
  return <>{parts.map((p, i) => (p.startsWith("https://") ? <a key={i} href={p} target="_blank" rel="noopener noreferrer" className="break-all font-semibold text-pink underline underline-offset-2">{p.replace(/^https:\/\/(www\.)?/, "").slice(0, 48)}</a> : <Fragment key={i}>{p}</Fragment>))}</>;
}

const host = (u: string) => { try { return new URL(u).hostname; } catch { return u; } };

function Bubble({ role, text, sources, pulse }: { role: "user" | "assistant"; text: string; sources?: { url: string; title: string }[]; pulse?: boolean }) {
  const me = role === "user";
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${me ? "justify-end" : ""}`}>
      {!me && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lilac text-on-primary"><Bot size={17} /></span>}
      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${me ? "rounded-br-md bg-pink text-on-primary" : "rounded-tl-md bg-soft"} ${pulse ? "animate-pulse" : ""}`}>
        <p className="whitespace-pre-wrap">{me ? text : <Rich text={text} />}</p>
        {!!sources?.length && (
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-2">
            {sources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 rounded-full border border-line px-2 py-0.5 text-xs font-semibold text-muted hover:text-ink">
                <Globe2 size={11} /> <span className="truncate">{s.title || host(s.url)}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
