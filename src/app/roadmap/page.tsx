"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "@/lib/store";
import { universityById } from "@/data/universities";
import { sortBySubjects, subjectsOf } from "@/lib/subjects";
import { buildRoadmap } from "@/lib/engine";
import { fmtMonth } from "@/components/ui";
import { Traps } from "@/components/Traps";
import { SchoolYearCard } from "@/components/SchoolYearCard";
import { FieldCard } from "@/components/FieldCard";
import { PlanEmpty } from "@/components/PlanEmpty";
import { CountUp, Reveal } from "@/components/motion";
import { Page, PageHead } from "@/components/kit";
import { PlanMap } from "@/components/plan/PlanMap";
import { useFullPlan } from "@/components/plan/useFullPlan";
import { usePlan } from "@/lib/usePlan";
import { usePhone } from "@/lib/usePhone";
import { Head } from "@/components/phone/parts";
import { PhoneSteps } from "@/components/phone/PhoneSteps";
import type { RoadmapStep, University } from "@/lib/types";

type Filter = "all" | "open" | "done";

export default function Roadmap() {
  const { t, locale, profile, ready, done, toggleDone } = useApp();
  const R = t.roadmap;
  const X = t.road;
  const G = t.stage;
  const [filter, setFilter] = useState<Filter>("all");
  const phone = usePhone();
  const full = useFullPlan(usePlan());
  const steps = useMemo(() => {
    if (!profile || !ready) return [];
    const unis = sortBySubjects(profile.targets.map((x) => universityById(x.universityId)).filter((u): u is University => !!u), subjectsOf(profile));
    return buildRoadmap(profile, unis);
  }, [profile, ready]);

  if (!ready) return null;
  if (!profile) return <PlanEmpty text={t.dashboard.empty} />;
  if (!profile.targets.length) return <PlanEmpty text={t.dashboard.noTargets} noUnis />;

  const doneCount = steps.filter((s) => done.includes(s.id)).length;
  const pct = steps.length ? Math.round((doneCount / steps.length) * 100) : 0;
  const shown = steps.filter((s) => (filter === "all" ? true : filter === "done" ? done.includes(s.id) : !done.includes(s.id)));
  const phases = shown.reduce<Record<string, RoadmapStep[]>>((acc, s) => ((acc[s.phase] ??= []).push(s), acc), {});
  const now = new Date();
  const nowPhase = `${now.getFullYear()}-${now.getMonth() < 6 ? "H1" : "H2"}`;

  return (
    <Page>
      {phone ? <Head title={R.title} /> : <PageHead title={R.title} lead={R.lead} />}

      <SchoolYearCard className="mt-5" />

      {full && <PlanMap plan={full} />}

      {phone ? <><PhoneSteps steps={steps} now={nowPhase} /><div className="mt-7"><FieldCard /></div></> : <>
      <div className="mt-8"><FieldCard /></div>
      <h2 className="mt-10 font-display text-xl font-bold">{G.steps}</h2>

      <div className="card sticky top-[calc(var(--topbar)+0.5rem)] z-10 mt-3 p-3.5 sm:p-4 shadow-xl lg:top-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">
            <CountUp value={pct} suffix="%" className="font-display text-2xl font-bold" />{" "}
            <span className="text-muted">{X.progress} · {doneCount}/{steps.length}</span>
          </p>
          <div className="flex gap-1 rounded-full border border-line bg-paper p-1 text-sm">
            {(["all", "open", "done"] as Filter[]).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`relative rounded-full px-3 py-1.5 font-medium ${filter === f ? "text-on-primary" : "text-muted"}`}>
                {filter === f && <motion.span layoutId="road-filter" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
                <span className="relative">{f === "all" ? X.all : f === "open" ? X.open : X.doneF}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
          <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
        </div>
      </div>

      <ol className="relative mt-7 pl-6 sm:mt-10 sm:pl-8">
        <motion.div
          className="absolute left-[7px] top-2 w-0.5 origin-top bg-line"
          style={{ bottom: 0 }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
        {Object.entries(phases).map(([phase, list]) => {
          const [y, h] = phase.split("-");
          const isNow = phase === nowPhase;
          return (
            <li key={phase} className="relative mb-8 sm:mb-10">
              <span className={`absolute -left-6 top-1.5 sm:-left-8 grid h-4 w-4 place-items-center rounded-full border-2 border-paper ${isNow ? "bg-primary" : "bg-muted/40"}`}>
                {isNow && <span className="absolute h-4 w-4 animate-ping rounded-full bg-pink" />}
              </span>
              <Reveal>
                <h2 className="font-display text-xl font-bold">
                  {y} <span className="text-muted">· {h === "H1" ? R.h1 : R.h2}</span>
                  {isNow && <span className="ml-2 rounded-full bg-pink px-2 py-0.5 align-middle font-sans text-xs font-semibold text-plum">{X.now}</span>}
                </h2>
              </Reveal>
              <motion.ul layout className="mt-4 space-y-3">
                <AnimatePresence mode="popLayout">
                  {list.map((s) => {
                    const isDone = done.includes(s.id);
                    return (
                      <motion.li
                        layout
                        key={s.id}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.3 }}
                        className={`card flex gap-3 !rounded-2xl p-3.5 sm:gap-4 sm:p-4 transition-colors ${s.kind === "application" ? "!border-pink border-2" : ""} ${isDone ? "opacity-60" : ""}`}
                      >
                        <button
                          onClick={() => toggleDone(s.id)}
                          aria-label={isDone ? X.undo : X.markDone}
                          className={`relative mt-0.5 grid h-6 w-6 after:absolute after:-inset-2.5 shrink-0 place-items-center rounded-lg border-2 transition ${isDone ? "border-good bg-good text-paper" : "border-line hover:border-accent"}`}
                        >
                          <AnimatePresence>
                            {isDone && (
                              <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} viewBox="0 0 16 16" className="h-3.5 w-3.5 text-paper">
                                <motion.path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} />
                              </motion.svg>
                            )}
                          </AnimatePresence>
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:flex-wrap">
                            <p className={`font-medium transition ${isDone ? "text-muted line-through" : ""}`}>{s.title[locale]}</p>
                            <div className="flex shrink-0 gap-1.5">
                              {s.priority === "high" && !isDone && <span className="rounded-full bg-bad-soft px-2 py-0.5 text-xs font-semibold text-bad">{X.high}</span>}
                              <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-semibold text-muted">{R.due}: {fmtMonth(s.dueMonth, locale)}</span>
                            </div>
                          </div>
                          <p className="mt-2 text-xs text-muted sm:mt-1">
                            {R.forUnis}: {s.sources.map((id) => universityById(id)?.name.replace(/ \(.*\)/, "")).join(", ")}
                          </p>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </motion.ul>
            </li>
          );
        })}
      </ol>
      </>}
      <Traps className="mt-8" />
    </Page>
  );
}
