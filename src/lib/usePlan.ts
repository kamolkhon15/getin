"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useApp, today } from "./store";
import { universityById } from "@/data/universities";
import { buildRoadmap } from "./engine";
import { assess, type Assessment } from "./readiness";
import { streak } from "./coach";
import { nudges as makeNudges, smartTasks } from "./brain";
import { sortBySubjects, subjectsOf } from "./subjects";
import type { University } from "./types";

/** Today's date, kept current: a tab left open overnight moves on to the new day by itself. */
export const useToday = () => useSyncExternalStore(onDayTick, () => today(), () => "");
function onDayTick(check: () => void) {
  const id = setInterval(check, 30_000);
  document.addEventListener("visibilitychange", check);
  return () => { clearInterval(id); document.removeEventListener("visibilitychange", check); };
}

/** Everything the app pages derive from the profile, computed once per change. */
export function usePlan() {
  const { profile, done, extra, ready, locale, updateExtra } = useApp();
  const date = useToday();
  const plan = useMemo(() => {
    if (!ready || !date) return { date: "", unis: [] as University[], roadmap: [], open: [], ready: [] as Assessment[], scores: [] as number[], avg: 0, tasks: [], doneToday: [] as string[], streakDays: 0, nudges: [] };
    // The student's list goes in the order of the QS tables for the chosen fields.
    const unis = sortBySubjects((profile?.targets ?? []).map((x) => universityById(x.universityId)).filter((u): u is University => !!u), subjectsOf(profile));
    const roadmap = profile && ready ? buildRoadmap(profile, unis) : [];
    const open = roadmap.filter((s) => !done.includes(s.id));
    const assessed = profile ? unis.map((u) => assess(profile, u, { done, extra })) : [];
    const scores = assessed.map((a) => a.value);
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const tasks = profile && ready ? smartTasks(profile, unis, extra, date, done) : [];
    const doneToday = extra.tasksDone[date] ?? [];
    const nudges = profile ? makeNudges(profile, unis, extra, date, open, locale) : [];
    return { date, unis, roadmap, open, ready: assessed, scores, avg, tasks, doneToday, streakDays: streak(extra.tasksDone, date), nudges };
  }, [profile, done, extra, ready, locale, date]);

  // Remember what was offered today, so tomorrow the coach knows what got skipped.
  const key = plan.tasks.filter((x) => !x.custom).map((x) => x.id).join("|");
  useEffect(() => {
    if (!ready || !plan.date || !key) return;
    const ids = key.split("|");
    const prev = extra.offered?.[plan.date] ?? [];
    if (ids.every((id) => prev.includes(id))) return;
    updateExtra((e) => {
      const merged = [...new Set([...(e.offered?.[plan.date] ?? []), ...ids])];
      const offered = Object.fromEntries(Object.entries({ ...(e.offered ?? {}), [plan.date]: merged }).sort().slice(-40));
      return { ...e, offered };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, plan.date, key]);

  return plan;
}
