"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";

/** Page title block used across the app. */
export function PageHead({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
      <div>
        <h1 className="font-display text-[clamp(26px,7.6vw,32px)] font-bold leading-[1.05] tracking-tight sm:text-[44px]">{title}</h1>
        {lead && <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">{lead}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2 max-sm:w-full">{children}</div>}
    </div>
  );
}

/** `fill`: on phones the page takes exactly the space between the bars (the mentor chat). */
export const Page = ({ children, wide = false, fill = false }: { children: ReactNode; wide?: boolean; fill?: boolean }) => (
  <div className={`mx-auto w-full px-[var(--gut)] ${fill ? "max-lg:h-full max-lg:py-3 lg:py-10" : "py-6 sm:py-10"} ${wide ? "max-w-7xl" : "max-w-6xl"}`}>{children}</div>
);

/** Big number with a small label. */
export function Stat({ label, value, unit, tone = "", children }: { label: string; value: ReactNode; unit?: string; tone?: string; children?: ReactNode }) {
  return (
    <div className={`card p-5 ${tone}`}>
      <p className="eyebrow">{label}</p>
      <p className="mt-3 font-display text-4xl font-bold tracking-tight">
        {value}
        {unit && <span className="ml-1 font-sans text-base font-semibold text-muted">{unit}</span>}
      </p>
      {children}
    </div>
  );
}

/** Horizontal progress bar. */
export function Bar({ value, color = "bg-pink" }: { value: number; color?: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-soft">
      <motion.div className={`h-full rounded-full ${color}`} initial={{ width: 0 }} whileInView={{ width: `${Math.max(0, Math.min(100, value))}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  );
}

/** Small line chart drawn at its own width. Points are {x label, y value}. */
export function LineChart({ points, min, max, color = "var(--pink-text)", height = 180, format = (v: number) => String(v) }: {
  points: { label: string; value: number }[]; min?: number; max?: number; color?: string; height?: number; format?: (v: number) => string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const vals = points.map((p) => p.value);
  const lo = min ?? Math.min(...vals);
  const hi = max ?? Math.max(...vals);
  const pad = { l: 40, r: 14, t: 16, b: 26 };
  const iw = Math.max(1, w - pad.l - pad.r);
  const ih = height - pad.t - pad.b;
  const x = (i: number) => pad.l + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (v: number) => pad.t + ih - ((v - lo) / (hi - lo || 1)) * ih;
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.value)}`).join(" ");
  const area = `${d} L${x(points.length - 1)},${pad.t + ih} L${x(0)},${pad.t + ih} Z`;
  const ticks = [lo, (lo + hi) / 2, hi];
  const id = `g${color.replace(/[^a-z]/gi, "")}`;
  return (
    <div ref={ref} className="w-full">
      {w > 0 && (
        <svg width={w} height={height} className="overflow-visible">
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.28" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray="3 5" />
              <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{format(Math.round(v * 10) / 10)}</text>
            </g>
          ))}
          <path d={area} fill={`url(#${id})`} />
          <motion.path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1 }} />
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={x(i)} cy={y(p.value)} r="4.5" fill="var(--paper)" stroke={color} strokeWidth="2.5" />
              {(points.length <= 8 || i % Math.ceil(points.length / 6) === 0 || i === points.length - 1) && (
                <text x={x(i)} y={height - 6} textAnchor="middle" fontSize="11" fill="var(--muted)">{p.label}</text>
              )}
            </g>
          ))}
          <text x={x(points.length - 1)} y={y(points[points.length - 1].value) - 12} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">
            {format(points[points.length - 1].value)}
          </text>
        </svg>
      )}
    </div>
  );
}

/** Round checkbox used for tasks and steps. */
export function Tick({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      className={`relative grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition after:absolute after:-inset-2.5 ${on ? "border-mint bg-mint text-on-primary" : "border-line hover:border-mint"}`}
    >
      {on && (
        <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} viewBox="0 0 16 16" className="h-3.5 w-3.5">
          <motion.path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25 }} />
        </motion.svg>
      )}
    </button>
  );
}
