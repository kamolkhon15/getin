"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { motion } from "motion/react";

type Point = { label: string; value: number };

/** Monotone curve through the points: smooth, and never above or below the real values. */
function curve(p: { x: number; y: number }[]) {
  const n = p.length;
  const slope = p.slice(1).map((b, i) => (b.y - p[i].y) / (b.x - p[i].x));
  const m = p.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const [a, b] = [slope[i - 1], slope[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return p.slice(1).reduce((d, b, i) => {
    const a = p[i];
    const h = (b.x - a.x) / 3;
    return `${d} C${a.x + h},${a.y + m[i] * h} ${b.x - h},${b.y - m[i + 1] * h} ${b.x},${b.y}`;
  }, `M${p[0].x},${p[0].y}`);
}

/**
 * Line chart for phones: uses the full width, scales to the values it shows, so a small gain is
 * still visible, and prints the numbers on the line instead of an axis. Touch a point to read it.
 */
export function PhoneChart({ points, color = "var(--pink-text)", height = 200, unit = "" }: { points: Point[]; color?: string; height?: number; unit?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [w, setW] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (points.length < 2) return null;

  const vals = points.map((p) => p.value);
  const lo = Math.min(...vals);
  const span = Math.max(...vals) - lo || 1;
  const [top, bottom, side] = [40, height - 44, 24];
  const x = (i: number) => side + (i / (points.length - 1)) * (w - side * 2);
  const xy = points.map((p, i) => ({ x: x(i), y: bottom - ((p.value - lo) / span) * (bottom - top) }));
  const line = w ? curve(xy) : "";
  const last = points.length - 1;
  const at = Math.min(picked ?? last, last);
  // As many dates as fit without touching each other, always with the first and the last one.
  const step = Math.max(1, Math.ceil(last / Math.max(1, Math.floor((w - side * 2) / 72))));
  const dated = (i: number) => i === last || (i % step === 0 && last - i >= step);
  const all = points.length <= 5;

  const pick = (e: PointerEvent) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setPicked(Math.max(0, Math.min(last, Math.round(((px - side) / (w - side * 2)) * last))));
  };

  return (
    <div ref={ref} className="w-full touch-pan-y select-none" style={{ height }} onPointerDown={pick} onPointerMove={(e) => { if (e.pointerType !== "mouse" || e.buttons) pick(e); }}>
      {w > 0 && (
        <svg width={w} height={height} role="img" aria-label={points.map((p) => `${p.label}: ${p.value}${unit}`).join(", ")} className="block">
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.35" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L${xy[last].x},${height - 26} L${xy[0].x},${height - 26} Z`} fill={`url(#${id})`} />
          <line x1={xy[at].x} x2={xy[at].x} y1={xy[at].y} y2={height - 26} stroke={color} strokeOpacity="0.5" strokeDasharray="3 4" />
          <motion.path d={line} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9 }} />
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={xy[i].x} cy={xy[i].y} r={i === at ? 7 : 4} fill={i === at ? color : "var(--card)"} stroke={i === at ? "var(--card)" : color} strokeWidth={i === at ? 3 : 2.5} />
              {(all || i === at) && <text x={xy[i].x} y={xy[i].y - 15} textAnchor="middle" fontSize={i === at ? 16 : 13} fontWeight="700" fill={i === at ? "var(--ink)" : "var(--muted)"}>{p.value}{unit}</text>}
              {dated(i) && <text x={i === 0 ? 2 : i === last ? w - 2 : xy[i].x} y={height - 6} textAnchor={i === 0 ? "start" : i === last ? "end" : "middle"} fontSize="12" fontWeight="600" fill={i === at ? "var(--ink)" : "var(--muted)"}>{p.label}</text>}
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
