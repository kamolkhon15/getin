"use client";

import { fmtDateL, uniCount, uzOn } from "@/lib/lang";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Award, Check, Flame, Heart, Languages, Lock, Map, Plus, Target, Trash2, Trophy, User } from "lucide-react";
import { useApp, today } from "@/lib/store";
import { examPlans, satDates, seasonYear } from "@/lib/plan/exams";
import { CalendarClock } from "lucide-react";
import { usePlan } from "@/lib/usePlan";
import { achievements, areaStrength } from "@/lib/coach";
import { Bar, LineChart, Page, PageHead } from "@/components/kit";
import { ReadinessPanel } from "@/components/ReadinessPanel";
import { Traps } from "@/components/Traps";
import { PlanEmpty } from "@/components/PlanEmpty";
import type { TestType } from "@/lib/types";
import { usePhone } from "@/lib/usePhone";
import { Head } from "@/components/phone/parts";
import { PhoneBadges, PhoneScores, PhoneStrength } from "@/components/phone/PhoneProgress";

const TESTS: { type: TestType; min: number; max: number; step: number; color: string }[] = [
  { type: "SAT", min: 400, max: 1600, step: 10, color: "var(--pink-text)" },
  { type: "IELTS", min: 0, max: 9, step: 0.5, color: "var(--lilac-text)" },
  { type: "TOEFL", min: 0, max: 120, step: 1, color: "var(--mint-text)" },
  { type: "ACT", min: 1, max: 36, step: 1, color: "var(--warn-text)" },
  { type: "DUOLINGO", min: 10, max: 160, step: 5, color: "var(--hot-text)" },
];
const ICONS = { user: User, heart: Heart, check: Check, languages: Languages, target: Target, flame: Flame, map: Map, trophy: Trophy } as const;

export default function Progress() {
  const { t, locale, profile, ready, extra, addScore, removeScore, done, updateExtra } = useApp();
  const plan = usePlan();
  const P = t.progress;
  const [test, setTest] = useState<TestType>("SAT");
  const [score, setScore] = useState("");
  const [date, setDate] = useState("");
  const phone = usePhone();

  if (!ready) return null;
  if (!profile) return <PlanEmpty text={t.dashboard.empty} />;

  const series = TESTS.map((x) => {
    const log = extra.scoreLog.filter((s) => s.test === x.type).sort((a, b) => a.date.localeCompare(b.date));
    const cur = profile.tests.find((s) => s.type === x.type && s.score !== null);
    const points = log.length ? log : cur ? [{ id: "p", test: x.type, score: cur.score as number, date: today() }] : [];
    return { ...x, points };
  }).filter((s) => s.points.length);
  const areas = areaStrength(profile, plan.unis, plan.ready);
  const ach = achievements(profile, extra, done, plan.streakDays);
  const tasksTotal = Object.values(extra.tasksDone).reduce((s, l) => s + l.length, 0);
  const spec = TESTS.find((x) => x.type === test)!;
  const label = (d: string) => fmtDateL(new Date(`${d}T12:00:00`), locale, { month: "short", year: "2-digit" });

  const save = (e: FormEvent) => {
    e.preventDefault();
    const v = Number(score);
    if (!score || Number.isNaN(v) || v < spec.min || v > spec.max) return false;
    addScore(test, v, date || today());
    setScore("");
    return true;
  };
  const fields = (
    <>
      <label><span className="label">{P.test}</span>
        <select className="input" value={test} onChange={(e) => setTest(e.target.value as TestType)}>
          {TESTS.map((x) => <option key={x.type} value={x.type}>{x.type === "DUOLINGO" ? "Duolingo" : x.type}</option>)}
        </select>
      </label>
      <label><span className="label">{P.score} ({spec.min}–{spec.max})</span>
        <input className="input" type="number" min={spec.min} max={spec.max} step={spec.step} value={score} onChange={(e) => setScore(e.target.value)} required />
      </label>
      <label><span className="label">{P.date}</span>
        <input className="input" type="date" value={date || today()} max={today()} onChange={(e) => setDate(e.target.value)} />
      </label>
      <button className="btn-primary"><Plus size={18} /> {P.save}</button>
    </>
  );

  if (phone)
    return (
      <Page>
        <Head title={P.title} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Link href="/dashboard" className="rounded-[22px] bg-pink p-4 text-on-primary"><p className="text-[13px] font-bold opacity-70">{t.hub.readiness}</p><p className="mt-1 font-display text-3xl font-extrabold">{plan.avg}%</p></Link>
          <Link href="/tasks" className="card p-4"><p className="text-[13px] font-bold text-muted">{P.tasksDone}</p><p className="mt-1 font-display text-3xl font-bold">{tasksTotal}</p></Link>
        </div>
        <ReadinessPanel list={plan.ready} className="mt-4" />
        <Traps className="mt-4" />
        <PhoneScores series={series} form={(close) => <form onSubmit={(e) => { if (save(e)) close(); }} className="grid gap-3">{fields}</form>} />
        <ExamDates plans={examPlans(profile, plan.unis, extra, today())} set={(tt, d) => updateExtra((e) => ({ ...e, examDates: { ...e.examDates, [tt]: d } }))} />
        <PhoneStrength rows={areas.map((a) => ({ key: a.key, label: P.area[a.key], value: a.value }))} />
        <PhoneBadges items={ach.map((a) => { const Icon = ICONS[a.icon]; return { id: a.id, name: a[locale][0], desc: a[locale][1], unlocked: a.unlocked, icon: <Icon size={24} /> }; })} />
      </Page>
    );

  return (
    <Page>
      <PageHead title={P.title} lead={P.lead} />
      <ExamDates plans={examPlans(profile, plan.unis, extra, today())} set={(tt, d) => updateExtra((e) => ({ ...e, examDates: { ...e.examDates, [tt]: d } }))} />

      <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4 lg:grid-cols-4">
        {series.slice(0, 2).map((s) => {
          const first = s.points[0].score;
          const last = s.points[s.points.length - 1].score;
          return (
            <div key={s.type} className="card p-4 sm:p-5">
              <p className="eyebrow">{s.type}</p>
              <p className="mt-3 font-display text-3xl font-bold sm:text-4xl">{last}</p>
              <p className={`mt-1 text-sm font-bold ${last >= first ? "text-mint" : "text-bad"}`}>{last - first >= 0 ? "+" : ""}{Math.round((last - first) * 10) / 10} <span className="font-medium text-muted">{P.change}</span></p>
            </div>
          );
        })}
        <div className="card p-4 sm:p-5">
          <p className="eyebrow">{t.hub.readiness}</p>
          <p className="mt-3 font-display text-3xl font-bold sm:text-4xl">{plan.avg}%</p>
          <p className="mt-1 text-sm text-muted">{uniCount(plan.unis.length, locale)}</p>
        </div>
        <div className="card p-4 sm:p-5">
          <p className="eyebrow">{P.tasksDone}</p>
          <p className="mt-3 font-display text-3xl font-bold sm:text-4xl">{tasksTotal}</p>
          <p className="mt-1 text-sm text-muted">{plan.streakDays} {t.shell.streak}</p>
        </div>
      </div>

      <ReadinessPanel list={plan.ready} className="mt-4" />
      <Traps className="mt-4" />

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {series.length ? series.map((s) => (
          <section key={s.type} className="card p-4 sm:p-6">
            <h2 className="font-display text-lg font-bold">{s.type}</h2>
            <div className="mt-3">
              <LineChart points={s.points.map((p) => ({ label: label(p.date), value: p.score }))} color={s.color} min={s.points.length > 1 ? undefined : s.min} max={s.points.length > 1 ? undefined : s.max} />
            </div>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {s.points.filter((p) => p.id !== "p").map((p) => (
                <li key={p.id} className="flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-xs font-semibold">
                  {p.score} · {label(p.date)}
                  <button onClick={() => removeScore(p.id)} aria-label={P.remove} className="-my-2 -mr-2 p-2 text-muted hover:text-bad"><Trash2 size={14} /></button>
                </li>
              ))}
            </ul>
          </section>
        )) : <p className="card p-4 sm:p-6 text-muted lg:col-span-2">{P.noScores}</p>}
      </div>

      <form
        onSubmit={save}
        className="card mt-4 grid gap-3 p-5 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
      >
        <p className="eyebrow sm:col-span-4">{P.addScore}</p>
        {fields}
      </form>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-4 sm:p-6">
          <h2 className="font-display text-lg font-bold">{P.strength}</h2>
          <ul className="mt-5 space-y-4">
            {areas.map((a) => (
              <li key={a.key}>
                <div className="mb-1.5 flex justify-between text-sm font-semibold"><span>{P.area[a.key]}</span><span className="text-muted">{a.value}%</span></div>
                <Bar value={a.value} color={a.value >= 75 ? "bg-mint" : a.value >= 45 ? "bg-warn" : "bg-pink"} />
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-4 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Award size={20} className="text-pink" /> {P.achievements}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3">
            {ach.map((a) => {
              const Icon = ICONS[a.icon];
              const [name, desc] = a[locale];
              return (
                <li key={a.id} className={`rounded-2xl border p-4 ${a.unlocked ? "border-pink/40 bg-accent-soft/50" : "border-line opacity-60"}`}>
                  <span className={`grid h-10 w-10 place-items-center rounded-xl ${a.unlocked ? "bg-pink text-on-primary" : "bg-soft text-muted"}`}>
                    {a.unlocked ? <Icon size={19} /> : <Lock size={17} />}
                  </span>
                  <p className="mt-3 text-sm font-bold">{name}</p>
                  <p className="mt-0.5 text-xs text-muted">{desc}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </Page>
  );
}

function ExamDates({ plans, set }: { plans: ReturnType<typeof examPlans>; set: (t: TestType, d: string) => void }) {
  const { locale, profile } = useApp();
  const ru = locale === "ru";
  if (!plans.length || !profile) return null;
  // Sittings still ahead; a date that is no longer open for registration stays visible while it is the chosen one.
  const now = today();
  const sats = satDates(seasonYear(profile, now)).filter((d) => d.reg >= now || plans.some((p) => p.date === d.date));
  return (
    <section className="card mt-6 p-4 sm:p-6">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold leading-tight sm:text-xl"><CalendarClock size={20} className="shrink-0 text-pink" /> {ru ? "Даты экзаменов и темп" : uzOn() ? "Imtihon sanalari va surʼat" : "Exam dates & pace"}</h2>
      <p className="mt-1 text-sm text-muted">{ru ? "Поставь дату, и Getin сам рассчитает, сколько заниматься каждый день." : uzOn() ? "Sanani belgila, Getin har kuni qancha oʻqish kerakligini hisoblab beradi." : "Set a date and Getin works out how much to study each day."}</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {plans.map((p) => (
          <div key={p.test} className="rounded-2xl border border-line p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <p className="font-display text-lg font-bold">{p.test} <span className="text-sm font-semibold text-muted">{p.current ?? "—"} → {p.target}</span></p>
              {p.test === "SAT" ? (
                <select value={p.date ?? ""} onChange={(e) => set(p.test, e.target.value)} className="chip cursor-pointer bg-paper !py-1.5 text-sm outline-none">
                  {!p.date && <option value="" disabled>—</option>}
                  {sats.map((d) => <option key={d.date} value={d.date}>{fmtDateL(new Date(`${d.date}T12:00:00`), locale, { day: "numeric", month: "long", year: "numeric" })}{d.approx ? " ≈" : ""}</option>)}
                </select>
              ) : (
                <input type="date" value={p.date ?? ""} onChange={(e) => e.target.value && set(p.test, e.target.value)} className="chip bg-paper !py-1.5 text-sm outline-none" />
              )}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-soft p-2"><p className="font-display text-xl font-bold">{p.daysLeft ?? "—"}</p><p className="text-[11px] font-bold text-muted">{ru ? "дней" : uzOn() ? "kun" : "days"}</p></div>
              <div className="rounded-xl bg-soft p-2"><p className="font-display text-xl font-bold">{p.hoursNeeded}</p><p className="text-[11px] font-bold text-muted">{ru ? "часов нужно" : uzOn() ? "soat kerak" : "hours needed"}</p></div>
              <div className={`rounded-xl p-2 ${p.onTrack === false ? "bg-warn-soft text-warn" : "bg-good-soft text-good"}`}><p className="font-display text-xl font-bold">{p.minutesPerDay}</p><p className="text-[11px] font-bold opacity-80">{ru ? "мин в день" : uzOn() ? "daq/kun" : "min a day"}</p></div>
            </div>
            {p.regDeadline && <p className="mt-2 text-xs text-muted">{ru ? "Регистрация до" : uzOn() ? "Roʻyxatdan oʻtish muddati:" : "Register by"} {fmtDateL(new Date(`${p.regDeadline}T12:00:00`), locale, { day: "numeric", month: "long" })}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
