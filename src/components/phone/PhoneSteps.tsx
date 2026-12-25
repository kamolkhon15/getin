"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useApp } from "@/lib/store";
import { universityById } from "@/data/universities";
import type { RoadmapStep } from "@/lib/types";
import { fmtMonth, nick } from "@/components/ui";
import { Tick } from "@/components/kit";
import { Sec, useL } from "./parts";

/** Phones: the roadmap one half-year at a time instead of one endless column. */
export function PhoneSteps({ steps, now }: { steps: RoadmapStep[]; now: string }) {
  const { t, locale, done, toggleDone } = useApp();
  const L = useL();
  const top = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const phases = [...new Set(steps.map((s) => s.phase))].sort();
  const [picked, setPicked] = useState<string | null>(null);
  const cur = picked && phases.includes(picked) ? picked : phases.find((p) => p >= now) ?? phases[phases.length - 1];
  const list = steps.filter((s) => s.phase === cur);
  const next = phases[phases.indexOf(cur) + 1];
  const title = (p: string) => `${p.slice(0, 4)}, ${p.endsWith("H1") ? t.roadmap.h1 : t.roadmap.h2}`;
  const isDone = (s: RoadmapStep) => done.includes(s.id);
  const total = steps.filter(isDone).length;

  // Keep the chosen half-year in view inside the strip, without moving the page.
  useEffect(() => {
    const box = strip.current;
    const el = box?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (box && el) box.scrollTo({ left: el.offsetLeft - 16, behavior: "smooth" });
  }, [cur]);
  if (!cur) return null;

  return (
    <Sec title={<>{t.stage.steps} <span className="text-muted">{total}/{steps.length}</span></>}>
      <div ref={top} className="scroll-mt-20" />
      <div ref={strip} className="bleed no-scrollbar relative flex gap-2 overflow-x-auto pb-3">
        {phases.map((p) => {
          const own = steps.filter((s) => s.phase === p);
          const n = own.filter(isDone).length;
          return (
            <button key={p} onClick={() => setPicked(p)} aria-pressed={p === cur} className={`w-32 shrink-0 rounded-2xl border p-3 text-left ${p === cur ? "border-pink bg-accent-soft/60" : "border-line bg-card"}`}>
              <span className="flex items-center justify-between font-display text-base font-bold">{p.slice(0, 4)} {p === now && <span className="h-2 w-2 rounded-full bg-pink" />}</span>
              <span className="mt-0.5 block text-xs font-semibold text-muted">{p.endsWith("H1") ? t.roadmap.h1 : t.roadmap.h2}</span>
              <span className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-mint" style={{ width: `${(n / own.length) * 100}%` }} /></span>
              <span className="mt-1.5 block text-xs font-bold text-muted">{n}/{own.length}</span>
            </button>
          );
        })}
      </div>
      <ul className="card divide-y divide-line">
        {list.map((s) => (
          <li key={s.id} className={`flex gap-3.5 px-4 py-3.5 ${isDone(s) ? "opacity-50" : ""}`}>
            <Tick on={isDone(s)} onClick={() => toggleDone(s.id)} label={isDone(s) ? t.road.undo : t.road.markDone} />
            <div className="min-w-0 flex-1">
              <p className={`text-[15px] font-semibold leading-snug ${isDone(s) ? "line-through" : ""}`}>{s.title[locale]}</p>
              <p className="mt-1.5 text-xs font-semibold text-muted">
                <span className={s.priority === "high" && !isDone(s) ? "text-bad" : ""}>{fmtMonth(s.dueMonth, locale)}</span>
                {s.sources.length > 0 && <> · {s.sources.map((id) => nick(universityById(id)?.name ?? "")).filter(Boolean).join(", ")}</>}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {next && <button onClick={() => { setPicked(next); top.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }} className="btn-ghost mt-3 w-full !px-4 text-sm">{L("Дальше", "Next", "Keyingi")}: {title(next)} <ArrowRight size={16} className="shrink-0" /></button>}
    </Sec>
  );
}
