"use client";

import { tx, uniCount, uzOn } from "@/lib/lang";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Bell, Bot, CalendarDays, Flame, ListChecks, MapPin, Pencil, Send, Sparkles, X } from "lucide-react";
import { useApp } from "@/lib/store";
import { analyse, seasonDeadlines } from "@/lib/engine";
import { comparable, summarize } from "@/lib/readiness";
import { insights, quickPrompts } from "@/lib/coach";
import { usePlan } from "@/lib/usePlan";
import { askLater } from "@/lib/mentorBus";
import { fmtDate, nick } from "@/components/ui";
import { CountUp, Ring } from "@/components/motion";
import { Bar, LineChart, Page, PageHead, Tick } from "@/components/kit";
import { PlanEmpty } from "@/components/PlanEmpty";
import { PhoneHome } from "@/components/phone/PhoneHome";
import { usePhone } from "@/lib/usePhone";
import { UniPhoto } from "@/components/UniPhoto";
import { SchoolYearCard } from "@/components/SchoolYearCard";
import { FieldCard } from "@/components/FieldCard";
import { BrainFeed } from "@/components/BrainFeed";
import { activeMilestone, nicheProgress, studentFields } from "@/lib/niche";
import { EVENTS, daysUntil, eventCity, eventOpen, evTitle } from "@/data/events";

const short = (n: string) => n.replace(/ \(.*\)/, "");
const dm = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}`;

export default function Dashboard() {
  const { t, locale, profile, ready, extra, toggleTask, recordReadiness, toggleTarget, resetAll, done } = useApp();
  const plan = usePlan();
  const router = useRouter();
  const phone = usePhone();
  const [q, setQ] = useState("");
  const [confirm, setConfirm] = useState(false);
  const H = t.hub;

  useEffect(() => {
    if (ready && profile && plan.unis.length) recordReadiness(plan.avg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, plan.avg, plan.unis.length]);

  if (!ready) return null;
  if (!profile) return <PlanEmpty text={t.dashboard.empty} />;
  if (!plan.unis.length) return <PlanEmpty text={t.dashboard.noTargets} noUnis />;

  const { strengths, weaknesses, recommendations } = insights(profile, plan.unis, plan.open, locale);
  const deadlines = plan.unis
    .flatMap((u) => seasonDeadlines(u, profile.graduationYear).map((d) => ({ ...d, uni: u })))
    .filter((d) => d.days >= 0)
    .sort((a, b) => a.days - b.days)
    .slice(0, 5);
  const tasksDone = plan.tasks.filter((x) => plan.doneToday.includes(x.id)).length;
  const history = comparable(extra.history);
  const boosts = summarize(plan.ready).filter((x) => x.gain >= 1).slice(0, 3);
  const ask = (text: string) => {
    if (!text.trim()) return;
    askLater(text.trim());
    router.push("/mentor");
  };
  if (phone) return <PhoneHome plan={plan} deadlines={deadlines} strengths={strengths} weaknesses={weaknesses} recommendations={recommendations} ask={ask} />;

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const weekTasks = week.reduce((s, d) => s + (extra.tasksDone[d]?.length ?? 0), 0);

  return (
    <Page wide>
      <div className="flex flex-col">
      <PageHead title={<>{H.hello}{profile.name ? `, ${profile.name}` : ""}</>} lead={H.sub}>
        <Link href="/onboarding" className="btn-ghost !px-4 !py-2 text-sm"><Pencil size={15} /> {t.dashboard.edit}</Link>
        <button
          onClick={() => (confirm ? (resetAll(), setConfirm(false)) : setConfirm(true))}
          onBlur={() => setConfirm(false)}
          className={`btn max-sm:hidden !px-4 !py-2 text-sm ${confirm ? "bg-bad text-paper" : "text-muted hover:text-bad"}`}
        >
          {confirm ? t.dash.resetConfirm : t.dash.reset}
        </button>
      </PageHead>

      {extra.settings.reminder && plan.tasks.length > 0 && tasksDone === 0 && (
        <Link href="/tasks" className="mt-4 flex items-center gap-3 rounded-2xl border border-warn/30 sm:mt-6 bg-warn-soft px-4 py-3 text-sm font-semibold text-warn hover:border-warn/60">
          <Bell size={18} className="shrink-0" /> {H.reminder} <ArrowRight size={16} className="ml-auto shrink-0" />
        </Link>
      )}

      <SchoolYearCard className="mt-4 sm:mt-6" />

      <div className="max-lg:order-2"><BrainFeed nudges={plan.nudges} date={plan.date} /></div>

      {/* headline row */}
      <div className="mt-4 grid gap-3 max-lg:order-3 sm:gap-4 lg:mt-6 lg:grid-cols-12">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[22px] bg-pink p-5 text-on-primary sm:p-6 lg:col-span-5">
          <p className="eyebrow !text-on-primary/75">{H.readiness}</p>
          <p className="mt-2 font-display text-[64px] font-extrabold leading-none tracking-tighter sm:text-[88px]"><CountUp value={plan.avg} /><span className="text-4xl sm:text-5xl">%</span></p>
          <p className="mt-2 text-sm font-semibold opacity-70">{uniCount(plan.unis.length, locale)} {locale === "ru" ? "в списке · средняя готовность заявок" : locale === "uz" ? "· arizalarning oʻrtacha tayyorligi" : "· average application readiness"}</p>
          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
            {plan.unis.map((u, i) => (
              <Link key={u.id} href={`/universities/${u.id}`} title={u.name}>
                <div className="h-1.5 overflow-hidden rounded-full bg-on-primary/15"><div className="h-full rounded-full bg-on-primary" style={{ width: `${plan.scores[i]}%` }} /></div>
                <p className="mt-1.5 truncate text-[11px] font-bold opacity-70">{nick(u.name)} {plan.scores[i]}%</p>
              </Link>
            ))}
          </div>
          {boosts.length > 0 && (
            <Link href="/progress#readiness" className="mt-5 block rounded-2xl bg-on-primary/10 p-3.5 transition hover:bg-on-primary/15">
              <span className="flex items-center justify-between gap-2 text-sm font-bold">{locale === "ru" ? "Что поднимет сильнее всего" : locale === "uz" ? "Eng koʻp nima oshiradi" : "What raises it most"} <ArrowRight size={16} className="shrink-0" /></span>
              <span className="mt-2 flex flex-wrap gap-1.5 text-[13px] font-bold">{boosts.map((x) => <span key={x.key} className="rounded-full bg-on-primary/12 px-2.5 py-1">{x.label[locale]} +{Math.round(x.gain)}%</span>)}</span>
            </Link>
          )}
        </motion.div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7 lg:grid-cols-3">
          <Link href="/tasks" className="card group p-4 transition sm:p-5 hover:border-ink/30">
            <p className="eyebrow flex items-center gap-2"><ListChecks size={14} /> {H.today}</p>
            <p className="mt-3 font-display text-4xl font-bold">{tasksDone}<span className="text-muted">/{plan.tasks.length}</span></p>
            <div className="mt-3"><Bar value={plan.tasks.length ? (tasksDone / plan.tasks.length) * 100 : 0} color="bg-mint" /></div>
          </Link>
          <Link href="/progress" className="card group p-4 transition sm:p-5 hover:border-ink/30">
            <p className="eyebrow flex items-center gap-2"><Flame size={14} /> {H.streak}</p>
            <p className="mt-3 font-display text-4xl font-bold">{plan.streakDays}</p>
            <p className="mt-1 text-sm text-muted">{t.shell.streak}</p>
          </Link>
          <Link href="/roadmap" className="card group col-span-2 p-4 sm:p-5 transition hover:border-ink/30 lg:col-span-1">
            <p className="eyebrow flex items-center gap-2"><CalendarDays size={14} /> {t.dash.deadlines}</p>
            {deadlines[0] ? (
              <>
                <p className="mt-3 font-display text-4xl font-bold">{deadlines[0].days}<span className="ml-1 font-sans text-base text-muted">{t.dash.days}</span></p>
                <p className="mt-1 truncate text-sm text-muted">{nick(deadlines[0].uni.name)}</p>
              </>
            ) : <p className="mt-3 text-muted">—</p>}
          </Link>
          <div className="card col-span-2 p-4 sm:p-5 lg:col-span-3">
            <div className="flex items-center justify-between">
              <p className="eyebrow">{H.history}</p>
              <span className="text-xs font-semibold text-muted">%</span>
            </div>
            {history.length >= 2 ? (
              <div className="mt-2"><LineChart points={history.map((h) => ({ label: dm(h.date), value: h.value }))} min={0} max={100} height={150} format={(v) => `${v}`} /></div>
            ) : (
              <p className="mt-4 text-sm text-muted">{H.historyEmpty}</p>
            )}
          </div>
        </div>
      </div>

      {/* tasks + deadlines: first on phones */}
      <div className="mt-4 grid gap-3 max-lg:order-1 sm:gap-4 lg:grid-cols-12">
        <section className="card p-4 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">{H.todayTasks}</h2>
            <Link href="/tasks" className="flex items-center gap-1 text-sm font-bold text-pink hover:underline">{H.all} <ArrowUpRight size={15} /></Link>
          </div>
          <ul className="mt-4 space-y-2">
            {plan.tasks.slice(0, 5).map((x) => {
              const on = plan.doneToday.includes(x.id);
              return (
                <li key={x.id} className={`flex items-center gap-3 rounded-2xl border border-line px-3 py-3 transition ${on ? "opacity-50" : "hover:border-ink/25"}`}>
                  <Tick on={on} onClick={() => toggleTask(x.id)} label={x.title[locale]} />
                  <span className={`flex-1 font-semibold ${on ? "line-through" : ""}`}>{x.title[locale]}</span>
                  <span className="shrink-0 rounded-full bg-soft px-2.5 py-1 text-xs font-bold text-muted">{x.minutes} {t.tasks.min}</span>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="card p-4 sm:p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-bold">{t.dash.deadlines}</h2>
          <ul className="mt-3 space-y-1.5 sm:mt-4 sm:space-y-3">
            {deadlines.map((d, i) => (
              <li key={`${d.uni.id}-${d.type}`} className={i > 2 ? "max-sm:hidden" : ""}>
                <Link href={`/universities/${d.uni.id}`} className="flex items-center gap-3 rounded-2xl p-1 transition hover:bg-soft">
                  <div className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl text-center leading-none ${d.days < 60 ? "bg-bad-soft text-bad" : d.days < 150 ? "bg-warn-soft text-warn" : "bg-soft text-ink"}`}>
                    <span className="font-display text-lg font-bold">{d.days}</span>
                    <span className="text-[11px] font-bold">{t.dash.days}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{nick(d.uni.name)}</p>
                    <p className="text-xs text-muted">{d.type === "early" ? "Early" : d.type === "ucas" ? "UCAS" : "Regular"} · {fmtDate(d.date, locale, true)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-4 max-lg:order-3"><FieldCard /></div>

      {/* insights */}
      <div className="max-lg:order-4">
      <div className="mt-4 swipe gap-3 sm:grid sm:gap-4 md:grid-cols-3">
        {([
          [H.strengths, strengths, "text-mint", "bg-mint"],
          [H.weaknesses, weaknesses, "text-bad", "bg-bad"],
          [H.recs, recommendations, "text-pink", "bg-pink"],
        ] as const).map(([title, list, tone, dot]) => (
          <section key={title} className="card p-4 sm:p-6">
            <h3 className={`eyebrow ${tone}`}>{title}</h3>
            <ul className="mt-4 space-y-3">
              {list.length ? list.slice(0, 4).map((s) => (
                <li key={s} className="flex gap-3 text-[15px] leading-snug"><span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />{s}</li>
              )) : <li className="text-muted">{H.none}</li>}
            </ul>
          </section>
        ))}
      </div>

      {/* niche + events */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <NicheTile />
        <EventsTile />
      </div>

      {/* mentor + weekly */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <section className="card relative overflow-hidden p-4 sm:p-6 lg:col-span-8">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Bot size={20} className="text-lilac" /> {H.ask}</h2>
          <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="mt-4 flex gap-2">
            <input className="input !rounded-full" value={q} onChange={(e) => setQ(e.target.value)} placeholder={H.askPh} />
            <button className="btn-primary !px-4" aria-label={t.mentor.send}><Send size={18} /></button>
          </form>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {quickPrompts(plan.unis, locale, profile).slice(0, 3).map((p) => (
              <button key={p} onClick={() => ask(p)} className="chip !whitespace-normal !rounded-2xl text-left !py-2 text-[13px] text-muted hover:text-ink"><Sparkles size={13} className="shrink-0" /> {p}</button>
            ))}
          </div>
        </section>
        {extra.settings.weekly && (
          <section className="card p-4 sm:p-6 lg:col-span-4">
            <h2 className="eyebrow">{H.weekly}</h2>
            <dl className="mt-4 space-y-3">
              <div className="flex items-baseline justify-between"><dt className="text-muted">{H.weeklyDone}</dt><dd className="font-display text-2xl font-bold">{weekTasks}</dd></div>
              <div className="flex items-baseline justify-between"><dt className="text-muted">{H.weeklySteps}</dt><dd className="font-display text-2xl font-bold">{done.length}/{plan.roadmap.length}</dd></div>
            </dl>
          </section>
        )}
      </div>

      {/* universities */}
      <div className="mt-8 flex flex-wrap items-end justify-between gap-x-3 gap-y-1 sm:mt-10">
        <h2 className="font-display text-xl sm:text-2xl font-bold">{H.myUnis}</h2>
        <Link href="/universities" className="shrink-0 py-1 text-sm font-bold text-pink hover:underline">+ {t.unis.add}</Link>
      </div>
      <div className="mt-4 swipe gap-3 sm:grid sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {plan.unis.map((u, i) => {
          const items = analyse(profile, u).filter((x) => x.status !== "not_applicable");
          const tier = profile.targets.find((x) => x.universityId === u.id)?.tier ?? "dream";
          return (
            <div key={u.id} className="card group overflow-hidden">
              <div className="on-photo relative">
                <UniPhoto id={u.id} alt={u.name} className="h-36" />
                <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold text-on-primary ${tier === "dream" ? "bg-pink" : tier === "target" ? "bg-mint" : "bg-lilac"}`}>{t.dash.tier[tier]}</span>
                <button onClick={() => toggleTarget(u.id)} aria-label={t.onboarding.remove} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-paper/70 backdrop-blur hover:text-bad"><X size={15} /></button>
                <div className="absolute bottom-2 right-3 rounded-full bg-paper/80 p-0.5 backdrop-blur"><Ring value={plan.scores[i]} size={52} stroke={5} /></div>
              </div>
              <Link href={`/universities/${u.id}`} className="block p-4">
                <p className="font-display text-[17px] font-bold leading-tight group-hover:text-pink">{short(u.name)}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {items.map((x) => (
                    <span key={x.requirement.id} title={tx(x.requirement.note, locale)} className={`h-2 w-6 rounded-full ${x.status === "met" ? "bg-mint" : x.status === "partial" ? "bg-warn" : x.status === "todo" ? "bg-lilac/60" : "bg-bad"}`} />
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted">{plan.scores[i]}% · {items.filter((x) => x.status === "met").length}/{items.length} {locale === "ru" ? "требований закрыто" : locale === "uz" ? "talab bajarilgan" : "requirements met"}</p>
              </Link>
            </div>
          );
        })}
      </div>
      </div>
      </div>
    </Page>
  );
}

function NicheTile() {
  const { locale, extra } = useApp();
  const ru = locale === "ru";
  const n = extra.niche;
  if (!n?.chosen)
    return (
      <Link href="/niche" className="group relative overflow-hidden rounded-[22px] border border-lilac/30 bg-accent-soft p-5 transition sm:p-6 hover:border-lilac lg:col-span-7">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-lilac/25 blur-3xl" />
        <p className="eyebrow relative flex items-center gap-2 !text-lilac"><Sparkles size={14} /> {ru ? "Ниша" : uzOn() ? "Nisha" : "Niche"}</p>
        <p className="relative mt-3 font-display text-2xl font-bold leading-tight">{ru ? "SAT есть у всех. Найди то, что есть только у тебя." : uzOn() ? "SAT hammada bor. Faqat senda bor narsani top." : "Everyone has an SAT. Find what only you have."}</p>
        <p className="relative mt-2 text-sm text-muted">{ru ? "8 вопросов → 3 идеи проекта под твои вузы → план по неделям" : uzOn() ? "8 ta savol → universitetlaringga mos 3 ta loyiha gʻoyasi → haftalik reja" : "8 questions → 3 project ideas for your universities → weekly plan"}</p>
        <span className="btn-primary relative mt-5 !py-2.5 text-sm">{ru ? "Найти нишу" : uzOn() ? "Nishamni topish" : "Find my niche"} <ArrowRight size={16} /></span>
      </Link>
    );
  const pct = nicheProgress(n);
  const ms = activeMilestone(n);
  return (
    <Link href="/niche" className="card group flex gap-4 p-4 sm:gap-5 sm:p-6 transition hover:border-ink/30 lg:col-span-7">
      <Ring value={pct} size={88} stroke={8} />
      <div className="min-w-0">
        <p className="eyebrow flex items-center gap-2"><Sparkles size={14} className="text-pink" /> {ru ? "Моя ниша" : uzOn() ? "Mening nisham" : "My niche"}</p>
        <p className="mt-2 font-display text-lg font-bold leading-tight group-hover:text-pink sm:text-xl">{n.chosen.title}</p>
        <p className="mt-2 text-sm text-muted">{ms ? `${ru ? "Сейчас" : uzOn() ? "Hozir" : "Now"}: ${ms.title} · ${ms.tasks.find((t) => !n.doneTasks.includes(t.id))?.title ?? ""}` : ru ? "Все этапы пройдены" : uzOn() ? "Barcha bosqichlar tugadi" : "All stages done"}</p>
      </div>
    </Link>
  );
}

function EventsTile() {
  const { locale, extra, profile } = useApp();
  const ru = locale === "ru";
  const city = eventCity(extra.city, profile?.country);
  const fields = studentFields(profile, extra.niche);
  const fits = (e: (typeof EVENTS)[number]) => (e.fields.some((f) => fields.includes(f)) ? 1 : 0);
  const d = new Date();
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const list = EVENTS.filter((e) => eventOpen(e, city, profile?.country) && e.date && daysUntil(e.date, date) >= 0)
    .sort((a, b) => (extra.savedEvents?.includes(b.id) ? 1 : 0) - (extra.savedEvents?.includes(a.id) ? 1 : 0) || fits(b) - fits(a) || a.date!.localeCompare(b.date!))
    .slice(0, 3);
  return (
    <section className="card p-4 sm:p-6 lg:col-span-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold"><MapPin size={18} className="text-pink" /> {ru ? "Рядом" : uzOn() ? "Yaqin atrofda" : "Near you"}</h2>
        <Link href="/events" className="flex items-center gap-1 text-sm font-bold text-pink hover:underline">{t_all(ru)} <ArrowUpRight size={15} /></Link>
      </div>
      <ul className="mt-4 space-y-2">
        {list.map((e) => (
          <li key={e.id}>
            <Link href="/events" className="flex items-center gap-3 rounded-2xl p-1 transition hover:bg-soft">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-soft text-center leading-none">
                <span className="font-display text-base font-bold">{e.approx ? "≈" : ""}{Number(e.date!.slice(8, 10))}</span>
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{evTitle(e, locale)}</span>
                <span className="block text-xs text-muted">{ru ? `через ${daysUntil(e.date!, date)} дн.` : uzOn() ? `${daysUntil(e.date!, date)} kundan keyin` : `in ${daysUntil(e.date!, date)} days`}{extra.savedEvents?.includes(e.id) ? (ru ? " · сохранено" : uzOn() ? " · saqlangan" : " · saved") : ""}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const t_all = (ru: boolean) => (ru ? "Все" : uzOn() ? "Hammasi" : "All");
