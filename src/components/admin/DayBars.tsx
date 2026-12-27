"use client";

import { useState } from "react";
import { shortDay } from "./format";

/** One measure per day as thin columns. The number of the day under the pointer (or the total) stands above. */
export function DayBars({ title, points, color, total, unit }: { title: string; points: { day: string; value: number }[]; color: string; total: string; unit: string }) {
  const [on, setOn] = useState<number | null>(null);
  const max = Math.max(1, ...points.map((p) => p.value));
  const p = on === null ? null : points[on];
  return (
    <section className="card p-5" aria-label={title}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-bold">{title}</h2>
        <p className="text-right text-sm text-muted" aria-live="polite">{p ? <><b className="text-ink">{p.value}</b> · {shortDay(p.day)}</> : total}</p>
      </div>
      <div className="mt-5 flex gap-2">
        <div className="flex h-32 w-6 shrink-0 flex-col justify-between text-right text-[11px] leading-none text-muted" aria-hidden><span>{max}</span><span>0</span></div>
        <div className="min-w-0 flex-1">
          <div className="flex h-32 border-b border-line" onPointerLeave={() => setOn(null)}>
            {points.map((x, i) => (
              <button key={x.day} type="button" aria-label={`${shortDay(x.day)}: ${x.value} ${unit}`} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)}
                className={`flex h-full min-w-0 flex-1 items-end justify-center px-px transition-opacity ${on !== null && on !== i ? "opacity-40" : ""}`}>
                <span className="block w-full max-w-4 rounded-t" style={{ height: x.value ? `max(3px, ${(x.value / max) * 100}%)` : 0, background: color }} />
              </button>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted" aria-hidden>
            {[0, Math.floor(points.length / 2), points.length - 1].map((i) => <span key={i}>{points[i] && shortDay(points[i].day)}</span>)}
          </div>
        </div>
      </div>
    </section>
  );
}
