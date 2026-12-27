"use client";

import { useState } from "react";
import { num, shortDay } from "./format";

/** One measure per day as thin columns. The number for the day under the pointer (or the total) stands above. */
export function DayBars({ title, points, color, total, height = "h-32" }: { title: string; points: { day: string; value: number }[]; color: string; total: string; height?: string }) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(1, ...points.map((p) => p.value));
  const p = at === null ? undefined : points[at];
  const move = (dx: number) => setAt((i) => Math.max(0, Math.min(points.length - 1, (i ?? points.length - 1) + dx)));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-bold">{title}</h2>
        <p className="shrink-0 text-right text-sm text-muted" aria-live="polite">{p ? <><b className="text-ink">{num(p.value)}</b> · {shortDay(p.day)}</> : total}</p>
      </div>
      <div className="mt-5 flex gap-2">
        <div className={`flex ${height} w-7 shrink-0 flex-col justify-between text-right text-[11px] leading-none text-muted`} aria-hidden><span>{num(max)}</span><span>0</span></div>
        <div className="min-w-0 flex-1">
          <div role="group" tabIndex={0} aria-label={`${title}. Стрелки влево и вправо переключают дни`} className={`flex ${height} border-b border-line`}
            onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
            onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); move(e.key === "ArrowLeft" ? -1 : 1); } }}>
            {points.map((x, i) => (
              <div key={x.day} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}
                className={`flex h-full min-w-0 flex-1 items-end justify-center px-px transition-opacity ${p && at !== i ? "opacity-40" : ""}`}>
                <span className="block w-full max-w-10 rounded-t" style={{ height: x.value ? `max(3px, ${(x.value / max) * 100}%)` : 0, background: color }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted" aria-hidden>
            {[0, Math.floor(points.length / 2), points.length - 1].map((i) => <span key={i}>{points[i] && shortDay(points[i].day)}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
