"use client";

import { uzOn } from "@/lib/lang";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ArrowUpRight, Brain, CalendarClock, Flame, MapPin, PenLine, Sparkles, Target, TrendingUp, X } from "lucide-react";
import { useApp } from "@/lib/store";
import type { Nudge } from "@/lib/brain";

const ICON = { calendar: CalendarClock, flame: Flame, sparkles: Sparkles, pen: PenLine, map: MapPin, trend: TrendingUp, target: Target, alert: AlertTriangle };
const TONE: Record<Nudge["tone"], string> = {
  urgent: "border-bad/40 bg-bad-soft/40 [&_.ic]:bg-bad [&_.ic]:text-paper",
  warn: "border-warn/30 bg-warn-soft/30 [&_.ic]:bg-warn [&_.ic]:text-on-primary",
  good: "border-mint/30 bg-good-soft/40 [&_.ic]:bg-mint [&_.ic]:text-on-primary",
  idea: "border-line bg-soft/40 [&_.ic]:bg-lilac [&_.ic]:text-on-primary",
};

/** "Getin is thinking": personal notes from the brain, one action each. */
export function BrainFeed({ nudges, date }: { nudges: Nudge[]; date: string }) {
  const { locale, updateExtra } = useApp();
  const ru = locale === "ru";
  if (!nudges.length) return null;
  const dismiss = (id: string) => updateExtra((e) => ({ ...e, dismissed: { ...Object.fromEntries(Object.entries(e.dismissed ?? {}).filter(([, d]) => d === date)), [id]: date } }));
  return (
    <section className="relative mt-7 sm:card sm:mt-6 sm:overflow-hidden sm:p-6">
      <div className="pointer-events-none absolute max-sm:hidden -right-20 -top-28 h-64 w-64 rounded-full bg-lilac/15 blur-3xl" />
      <div className="relative flex items-center gap-3">
        <span className="relative grid h-10 w-10 max-sm:hidden shrink-0 place-items-center rounded-xl bg-lilac text-on-primary">
          <Brain size={20} />
          <motion.span className="absolute inset-0 rounded-xl border-2 border-lilac" animate={{ scale: [1, 1.35], opacity: [0.7, 0] }} transition={{ duration: 1.8, repeat: Infinity }} />
        </span>
        <div>
          <h2 className="font-display text-[17px] font-bold leading-tight sm:text-xl">{ru ? "Getin думает за тебя" : uzOn() ? "Getin sen uchun oʻylayapti" : "Getin is thinking for you"}</h2>
          <p className="text-sm text-muted max-sm:hidden">{ru ? "Посмотрел твой темп, экзамены, проект и дедлайны. Вот что важно сейчас." : uzOn() ? "Surʼating, imtihonlaring, loyihang va muddatlaringga qaradim. Hozir eng muhimi shular." : "I looked at your pace, exams, project and deadlines. Here's what matters now."}</p>
        </div>
      </div>
      <div className="relative mt-3 swipe items-start gap-3 sm:items-stretch sm:mt-5 sm:grid md:grid-cols-2">
        <AnimatePresence initial={false}>
          {nudges.map((n, i) => {
            const I = ICON[n.icon];
            const ext = n.action?.href.startsWith("http");
            return (
              <motion.div key={n.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }} exit={{ opacity: 0, scale: 0.97 }} className={`group relative flex gap-3 rounded-2xl border p-4 ${TONE[n.tone]}`}>
                <span className="ic grid h-9 w-9 shrink-0 place-items-center rounded-xl"><I size={18} /></span>
                <div className="min-w-0 flex-1 pr-5">
                  <p className="font-bold leading-snug">{n.title}</p>
                  <p className="mt-1 text-sm leading-snug text-muted max-sm:line-clamp-5 max-sm:text-[13px]">{n.text}</p>
                  {n.action && (ext
                    ? <a href={n.action.href} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-pink hover:underline">{n.action.label} <ArrowUpRight size={14} /></a>
                    : <Link href={n.action.href} className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-pink hover:underline">{n.action.label} <ArrowUpRight size={14} /></Link>)}
                </div>
                <button onClick={() => dismiss(n.id)} aria-label={ru ? "Скрыть на сегодня" : uzOn() ? "Bugunga yashirish" : "Hide for today"} title={ru ? "Скрыть на сегодня" : uzOn() ? "Bugunga yashirish" : "Hide for today"} className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full text-muted opacity-60 transition hover:bg-paper/50 hover:text-ink group-hover:opacity-100"><X size={14} /></button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
