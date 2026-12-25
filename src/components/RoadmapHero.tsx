"use client";

import { useCalm } from "@/lib/useCalm";
import { motion } from "motion/react";
import { Check, ChevronDown, Flag } from "lucide-react";
import { GetbotHead } from "./Getbot";

export type RoadItem = [state: "done" | "now" | "next", text: string];
export interface RoadStage { label: string; when: string; items: RoadItem[] }
export interface RoadCopy {
  head: string; who: string; unis: string[]; here: string; progress: string; pct: number;
  stages: RoadStage[]; nextLabel: string; next: string;
}

const ease = [0.22, 1, 0.36, 1] as const;

/** Example roadmap: stages by school year, a path that fills up to "you are here", and the next step. */
export function RoadmapHero({ R }: { R: RoadCopy }) {
  const reduce = useCalm();
  const nowIdx = R.stages.findIndex((s) => s.items.some(([st]) => st === "now"));
  const fill = `${((nowIdx + 0.5) / R.stages.length) * 100}%`;

  return (
    <div className="relative mx-auto max-w-6xl">
      <div className="absolute -inset-4 -z-10 rounded-[40px] bg-gradient-to-b from-pink/15 via-lilac/5 to-transparent blur-2xl" />
      <div className="card overflow-hidden !rounded-[30px] text-left shadow-[0_50px_100px_-40px_rgba(0,0,0,0.9)]">
        {/* top bar */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-soft/50 px-4 py-4 sm:gap-x-4 sm:px-7">
          <p className="font-display text-base font-bold sm:text-lg">{R.head}</p>
          <span className="text-sm text-muted">{R.who}</span>
          <div className="flex flex-wrap gap-1.5 max-sm:hidden">
            {R.unis.map((u) => <span key={u} className="rounded-full border border-line px-2.5 py-0.5 text-xs font-bold">{u}</span>)}
          </div>
          <div className="flex items-center gap-3 max-sm:w-full sm:ml-auto">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-line sm:w-40 sm:flex-none">
              <motion.div className="h-full rounded-full bg-mint" initial={{ width: 0 }} animate={{ width: `${R.pct}%` }} transition={{ duration: 1.4, delay: 0.6, ease }} />
            </div>
            <span className="text-sm font-bold">{R.pct}% <span className="font-semibold text-muted">{R.progress}</span></span>
          </div>
        </div>

        {/* stages */}
        <div className="relative px-4 pb-4 pt-5 [--gut:1rem] sm:px-7 sm:pb-6 sm:pt-8">
          {/* horizontal path (desktop) */}
          <div className="absolute left-7 right-7 top-[46px] hidden h-1 rounded-full bg-line md:block">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-mint via-pink to-pink" initial={{ width: reduce ? fill : 0 }} animate={{ width: fill }} transition={{ duration: 1.6, delay: 0.4, ease }} />
          </div>
          <PhoneRoad R={R} nowIdx={nowIdx} />
          <div className="hidden gap-4 sm:grid sm:grid-cols-2 md:grid-cols-4">
            {R.stages.map((s, i) => {
              const now = i === nowIdx;
              const past = i < nowIdx;
              return (
                <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 + i * 0.12, ease }} className="relative">
                  <div className="flex items-center gap-3">
                    <span className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-4 border-card ${past ? "bg-mint text-on-primary" : now ? "bg-pink text-on-primary" : "bg-line text-muted"}`}>
                      {past ? <Check size={14} strokeWidth={3} /> : i === R.stages.length - 1 ? <Flag size={13} /> : <span className="h-2 w-2 rounded-full bg-current" />}
                      {now && !reduce && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-pink/60" />}
                    </span>
                    {now && <span className="relative z-10 rounded-full bg-pink px-2.5 py-1 text-[11px] font-extrabold uppercase text-on-primary">{R.here}</span>}
                  </div>
                  <div className="mt-3 leading-tight">
                    <p className="font-display text-sm font-bold uppercase">{s.label}</p>
                    <p className="text-xs text-muted">{s.when}</p>
                  </div>
                  <ul className={`mt-3 space-y-2 rounded-2xl border p-3 ${now ? "border-pink/50 bg-accent-soft/40" : "border-line bg-paper/40"} ${past ? "opacity-70" : ""}`}>
                    {s.items.map(([st, text]) => (
                      <li key={text} className={`flex items-start gap-2 rounded-xl px-2.5 py-2 text-sm ${st === "now" ? "bg-pink/15 font-semibold" : ""}`}>
                        <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full ${st === "done" ? "bg-mint text-on-primary" : st === "now" ? "border-2 border-pink" : "border-2 border-line"}`}>
                          {st === "done" && <Check size={10} strokeWidth={4} />}
                        </span>
                        <span className={st === "done" ? "text-muted line-through decoration-muted/50" : ""}>{text}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>

          {/* next step from the mentor */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.3, ease }} className="mt-5 flex items-center gap-3 rounded-2xl border border-line bg-soft/60 px-4 py-3">
            <GetbotHead size={30} />
            <p className="text-sm"><span className="font-bold text-pink">{R.nextLabel}</span> {R.next}</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** Phones: the same path from top to bottom. The current grade is open, the others open on tap. */
function PhoneRoad({ R, nowIdx }: { R: RoadCopy; nowIdx: number }) {
  return (
    <ol className="sm:hidden">
      {R.stages.map((s, i) => {
        const now = i === nowIdx;
        const past = i < nowIdx;
        const end = i === R.stages.length - 1;
        return (
          <li key={s.label} className="relative pb-4 pl-11 last:pb-0">
            {!end && <span className={`absolute bottom-0 left-[15px] top-8 w-0.5 ${past ? "bg-mint" : "bg-line"}`} />}
            <span className={`absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full ${past ? "bg-mint text-on-primary" : now ? "bg-pink text-on-primary" : "bg-line text-muted"}`}>
              {past ? <Check size={15} strokeWidth={3} /> : end ? <Flag size={14} /> : <span className="h-2.5 w-2.5 rounded-full bg-current" />}
            </span>
            <details open={now} className="group">
              <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                <span className="whitespace-nowrap font-display text-[15px] font-bold uppercase leading-tight">{s.label}</span>
                <span className="text-xs font-semibold text-muted">{s.when}</span>
                {now && <span className="rounded-full bg-pink px-2 py-0.5 text-[10px] font-extrabold uppercase whitespace-nowrap text-on-primary">{R.here}</span>}
                </span>
                <ChevronDown size={17} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <ul className="mt-2 space-y-1">
                {s.items.map(([st, text]) => (
                  <li key={text} className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-[15px] leading-snug ${st === "now" ? "bg-pink/15 font-semibold" : "bg-paper/50"}`}>
                    <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full ${st === "done" ? "bg-mint text-on-primary" : st === "now" ? "border-2 border-pink" : "border-2 border-line"}`}>{st === "done" && <Check size={10} strokeWidth={4} />}</span>
                    <span className={st === "done" ? "text-muted" : ""}>{text}</span>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        );
      })}
    </ol>
  );
}
