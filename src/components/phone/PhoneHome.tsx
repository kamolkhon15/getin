"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ChevronRight, Compass, Flame, ListChecks, MapPin, Pencil, Plus, Scale, Send, Sparkles } from "lucide-react";
import { today, useApp } from "@/lib/store";
import { fmtDateL } from "@/lib/lang";
import { quickPrompts } from "@/lib/coach";
import type { usePlan } from "@/lib/usePlan";
import type { seasonDeadlines } from "@/lib/engine";
import type { University } from "@/lib/types";
import { comparable } from "@/lib/readiness";
import { nicheProgress, studentFields } from "@/lib/niche";
import { EVENTS, daysUntil, eventCity, eventOpen, evTitle } from "@/data/events";
import { majorName } from "@/lib/fields";
import { fmtDate, nick } from "@/components/ui";
import { CountUp, Ring } from "@/components/motion";
import { Page, Tick } from "@/components/kit";
import { Sheet } from "@/components/Sheet";
import { BrainFeed } from "@/components/BrainFeed";
import { SchoolYearCard } from "@/components/SchoolYearCard";
import { FieldCard } from "@/components/FieldCard";
import { UniPhoto } from "@/components/UniPhoto";
import { Head, Sec, Segments, Tile, useL } from "./parts";
import { PhoneChart } from "./PhoneChart";

type Deadline = ReturnType<typeof seasonDeadlines>[number] & { uni: University };
type Side = "good" | "gap" | "next";

/** The overview on phones: what to do today first, everything else one tap away. */
export function PhoneHome({ plan, deadlines, strengths, weaknesses, recommendations, ask }: {
  plan: ReturnType<typeof usePlan>; deadlines: Deadline[]; strengths: string[]; weaknesses: string[]; recommendations: string[]; ask: (q: string) => void;
}) {
  const { t, locale, profile, extra, toggleTask, done } = useApp();
  const L = useL();
  const [q, setQ] = useState("");
  const [sheet, setSheet] = useState<"field" | "sides" | null>(null);
  const [side, setSide] = useState<Side>("gap");
  if (!profile) return null;

  const H = t.hub;
  const count = plan.tasks.filter((x) => plan.doneToday.includes(x.id)).length;
  const date = fmtDateL(new Date(`${plan.date}T12:00:00`), locale, { weekday: "long", day: "numeric", month: "long" });
  const history = comparable(extra.history).map((h) => ({ label: fmtDateL(new Date(`${h.date}T12:00:00`), locale, { day: "numeric", month: "short" }).replace(".", ""), value: h.value }));
  const gain = history.length > 1 ? history[history.length - 1].value - history[0].value : 0;
  const sides: Record<Side, string[]> = { good: strengths, gap: weaknesses, next: recommendations };
  const niche = extra.niche?.chosen ? extra.niche : null;

  const city = eventCity(extra.city, profile.country);
  const fields = studentFields(profile, extra.niche);
  const rank = (e: (typeof EVENTS)[number]) => (extra.savedEvents?.includes(e.id) ? 2 : 0) + (e.fields.some((f) => fields.includes(f)) ? 1 : 0);
  const event = EVENTS.filter((e) => eventOpen(e, city, profile.country) && e.date && daysUntil(e.date, plan.date) >= 0).sort((a, b) => rank(b) - rank(a) || a.date!.localeCompare(b.date!))[0];

  return (
    <Page>
      <Head over={date.charAt(0).toUpperCase() + date.slice(1)} title={<>{H.hello}{profile.name ? `, ${profile.name}` : ""}</>}>
        <Link href="/onboarding" aria-label={t.dashboard.edit} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-muted"><Pencil size={17} /></Link>
      </Head>

      {/* the whole day in one card */}
      <Link href="/progress#readiness" className="mt-4 flex items-center gap-4 rounded-[26px] bg-pink p-4 text-on-primary active:opacity-90">
        <Dial value={plan.avg} />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold leading-tight">{H.readiness}</span>
          <span className="mt-1 block text-[13px] font-semibold leading-snug opacity-70">{L("среднее по твоим вузам:", "average for your universities:", "universitetlaring boʻyicha oʻrtacha:")} {plan.unis.length}</span>
          <span className="mt-3 flex flex-wrap gap-1.5 text-[13px] font-bold">
            <span className="flex items-center gap-1 rounded-full bg-on-primary/12 px-2.5 py-1"><Flame size={14} /> {plan.streakDays} {L("дн.", "days", "kun")}</span>
            <span className="flex items-center gap-1 rounded-full bg-on-primary/12 px-2.5 py-1"><ListChecks size={14} /> {count}/{plan.tasks.length}</span>
          </span>
        </span>
      </Link>

      <SchoolYearCard className="mt-4" />

      <Sec title={H.todayTasks} href="/tasks" link={H.all}>
        <ul className="card divide-y divide-line">
          {plan.tasks.slice(0, 4).map((x) => {
            const on = plan.doneToday.includes(x.id);
            return (
              <li key={x.id} className={`flex items-center gap-3.5 px-4 py-3 ${on ? "opacity-50" : ""}`}>
                <Tick on={on} onClick={() => toggleTask(x.id, plan.date)} label={x.title[locale]} />
                <Link href="/tasks" className="min-w-0 flex-1">
                  <span className={`line-clamp-2 text-[15px] font-semibold leading-snug ${on ? "line-through" : ""}`}>{x.title[locale]}</span>
                  <span className="mt-0.5 block text-xs font-semibold text-muted">{t.tasks.area[x.area]} · {x.minutes} {t.tasks.min}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        {extra.settings.reminder && plan.tasks.length > 0 && count === 0 && <p className="mt-2.5 px-1 text-[13px] font-semibold text-warn">{H.reminder}</p>}
      </Sec>

      <div className="mt-3"><BrainFeed nudges={plan.nudges} date={plan.date} /></div>

      <Sec title={H.myUnis} href="/universities" link={L("Каталог", "Catalog", "Katalog")}>
        <ul className="bleed no-scrollbar flex snap-x gap-3 overflow-x-auto">
          {plan.unis.map((u, i) => (
            <li key={u.id} className="w-36 shrink-0 snap-start">
              <Link href={`/universities/${u.id}`} className="block active:opacity-80">
                <span className="on-photo relative block">
                  <UniPhoto id={u.id} alt={u.name} className="h-28 rounded-[20px] [&_.font-display]:!text-4xl" />
                  <span className="absolute bottom-1.5 right-1.5 rounded-full bg-paper/85 p-0.5"><Ring value={plan.scores[i]} size={44} stroke={4} /></span>
                </span>
                <span className="mt-2 line-clamp-2 text-sm font-bold leading-snug">{nick(u.name)}</span>
                <span className="text-xs font-semibold text-muted">{t.dash.tier[profile.targets.find((x) => x.universityId === u.id)?.tier ?? "dream"]}</span>
              </Link>
            </li>
          ))}
          <li className="w-28 shrink-0 snap-start">
            <Link href="/universities" className="grid h-28 place-items-center content-center gap-1.5 rounded-[20px] border border-dashed border-line px-2 text-center text-[13px] font-bold leading-tight text-muted"><Plus size={20} /> {L("Добавить", "Add", "Qoʻshish")}</Link>
          </li>
        </ul>
      </Sec>

      {deadlines.length > 0 && (
        <Sec title={t.dash.deadlines}>
          <ul className="card divide-y divide-line">
            {deadlines.slice(0, 3).map((d) => (
              <li key={`${d.uni.id}-${d.type}`}>
                <Link href={`/universities/${d.uni.id}`} className="flex items-center gap-3 px-4 py-3 active:bg-soft/60">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{nick(d.uni.name)}</span>
                    <span className="block text-xs font-semibold text-muted">{d.type === "early" ? "Early" : d.type === "ucas" ? "UCAS" : "Regular"} · {fmtDate(d.date, locale, true)}</span>
                  </span>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[13px] font-bold ${d.days < 60 ? "bg-bad-soft text-bad" : d.days < 150 ? "bg-warn-soft text-warn" : "bg-soft text-ink"}`}>{d.days} {t.dash.days}</span>
                  <ChevronRight size={16} className="shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </Sec>
      )}

      <Sec title={H.history}>
        <div className="card px-3 pb-3 pt-4">
          {history.length > 1 ? (
            <>
              <p className="flex items-baseline gap-2 px-1"><span className="font-display text-3xl font-bold">{history[history.length - 1].value}%</span> {gain !== 0 && <span className={`text-sm font-bold ${gain > 0 ? "text-mint" : "text-bad"}`}>{gain > 0 ? "+" : ""}{gain}% {t.progress.change}</span>}</p>
              <PhoneChart points={history} unit="%" />
            </>
          ) : <p className="px-1 text-sm text-muted">{H.historyEmpty}</p>}
          {extra.settings.weekly && (
            <dl className="mt-2 grid grid-cols-2 divide-x divide-line border-t border-line pt-3 text-center">
              <div className="flex flex-col-reverse px-2"><dt className="text-xs font-semibold text-muted">{H.weeklyDone}</dt><dd className="font-display text-xl font-bold">{Array.from({ length: 7 }, (_, i) => { const d = new Date(`${plan.date}T12:00:00`); d.setDate(d.getDate() - i); return extra.tasksDone[today(d)]?.length ?? 0; }).reduce((a, b) => a + b, 0)}</dd></div>
              <div className="flex flex-col-reverse px-2"><dt className="text-xs font-semibold text-muted">{H.weeklySteps}</dt><dd className="font-display text-xl font-bold">{done.length}/{plan.roadmap.length}</dd></div>
            </dl>
          )}
        </div>
      </Sec>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Tile href="/niche" icon={<Sparkles size={15} className="shrink-0 text-pink" />} title={L("Моя ниша", "My niche", "Mening nisham")}>
          <TileText big={niche ? `${nicheProgress(niche)}%` : undefined}>{niche ? niche.chosen!.title : L("8 вопросов, и у тебя идея своего проекта", "8 questions to an idea for your own project", "8 savol va oʻz loyihang gʻoyasi tayyor")}</TileText>
        </Tile>
        <Tile href="/events" icon={<MapPin size={15} className="shrink-0 text-mint" />} title={L("Рядом", "Near you", "Yaqin atrofda")}>
          <TileText big={event ? L(`${daysUntil(event.date!, plan.date)} дн.`, `${daysUntil(event.date!, plan.date)} days`, `${daysUntil(event.date!, plan.date)} kun`) : undefined}>{event ? evTitle(event, locale) : L("Олимпиады, хакатоны, волонтёрство", "Olympiads, hackathons, volunteering", "Olimpiadalar, xakatonlar, volontyorlik")}</TileText>
        </Tile>
        <Tile onClick={() => setSheet("sides")} icon={<Scale size={15} className="shrink-0 text-lilac" />} title={L("Разбор профиля", "Profile review", "Profil tahlili")}>
          <TileText big={<><span className="text-mint">{strengths.length}</span><span className="text-muted"> / </span><span className="text-bad">{weaknesses.length}</span></>}>{L("сильных и слабых сторон", "strengths and gaps", "kuchli va zaif tomon")}</TileText>
        </Tile>
        <Tile onClick={() => setSheet("field")} icon={<Compass size={15} className="shrink-0 text-warn" />} title={L("Направление", "Field", "Yoʻnalish")}>
          <TileText>{majorName(profile, locale) || L("Ещё не выбрано", "Not chosen yet", "Hali tanlanmagan")}</TileText>
        </Tile>
      </div>

      <Sec title={H.ask}>
        <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="relative">
          <input className="input !rounded-full !py-3.5 !pr-14" value={q} onChange={(e) => setQ(e.target.value)} placeholder={H.askPh} aria-label={H.ask} />
          <button className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-pink text-on-primary" aria-label={t.mentor.send}><Send size={18} /></button>
        </form>
        <div className="bleed no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {quickPrompts(plan.unis, locale, profile).slice(0, 4).map((p) => <button key={p} onClick={() => ask(p)} className="w-52 shrink-0 rounded-2xl border border-line px-3.5 py-2.5 text-left text-[13px] font-semibold leading-snug text-muted">{p}</button>)}
        </div>
      </Sec>

      <Sheet open={sheet !== null} onClose={() => setSheet(null)} title={sheet === "field" ? L("Направление", "Field", "Yoʻnalish") : L("Разбор профиля", "Profile review", "Profil tahlili")} closeLabel={L("Закрыть", "Close", "Yopish")}>
        {sheet === "field" && <div className="[&>section]:!border-0 [&>section]:!p-0"><FieldCard /></div>}
        {sheet === "sides" && (
          <>
            <Segments id="sides" value={side} onChange={setSide} items={[{ key: "good", label: L("Сильное", "Strong", "Kuchli") }, { key: "gap", label: L("Слабое", "Gaps", "Zaif") }, { key: "next", label: L("Что делать", "Next", "Nima qilish") }]} />
            <ul className="mt-4 divide-y divide-line">
              {sides[side].length ? sides[side].map((s) => <li key={s} className="flex gap-3 py-3 leading-snug"><span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${side === "good" ? "bg-mint" : side === "gap" ? "bg-bad" : "bg-pink"}`} />{s}</li>) : <li className="py-3 text-muted">{H.none}</li>}
            </ul>
          </>
        )}
      </Sheet>
    </Page>
  );
}

function TileText({ big, children }: { big?: ReactNode; children: ReactNode }) {
  return (
    <span className="mt-auto block pt-3">
      {big && <span className="block font-display text-2xl font-bold">{big}</span>}
      <span className={`${big ? "mt-0.5 line-clamp-2 text-[13px] text-muted" : "line-clamp-3 text-sm"} font-semibold leading-snug hyphens-auto [overflow-wrap:anywhere]`}>{children}</span>
    </span>
  );
}

/** Readiness dial for the pink card: dark on pink. */
function Dial({ value }: { value: number }) {
  const r = 43;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative grid h-24 w-24 shrink-0 place-items-center">
      <svg viewBox="0 0 96 96" className="h-24 w-24 -rotate-90" aria-hidden>
        <circle cx="48" cy="48" r={r} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="10" />
        <circle cx="48" cy="48" r={r} fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(c * value) / 100} ${c}`} />
      </svg>
      <span className="absolute font-display text-[22px] font-extrabold"><CountUp value={value} suffix="%" /></span>
    </span>
  );
}
