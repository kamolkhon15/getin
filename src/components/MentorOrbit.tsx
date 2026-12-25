"use client";

import { useCalm } from "@/lib/useCalm";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAnimationFrame } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { Getbot } from "./Getbot";

export interface OrbitItem { href: string; Icon: LucideIcon; title: string; sub: string; tone: string }

/**
 * The robot (AI mentor) in the middle, every other feature flying around it on a tilted ellipse.
 * Items in front of the robot pass over it, items behind pass under it and get smaller.
 */
export function MentorOrbit({ items, core, coreHint }: { items: OrbitItem[]; core: string; coreHint: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const angle = useRef(0);
  const paused = useRef(false);
  const [size, setSize] = useState({ w: 900, h: 560 });
  const reduce = useCalm();
  const [talk, setTalk] = useState(false);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const small = size.w < 640;
  const rx = small ? size.w * 0.3 : Math.min(size.w * 0.44, 430);
  const ry = small ? size.h * 0.37 : size.h * 0.36;

  const place = () => {
    const n = items.length;
    refs.current.forEach((el, i) => {
      if (!el) return;
      const a = angle.current + (i / n) * Math.PI * 2;
      const x = Math.cos(a) * rx;
      const y = Math.sin(a) * ry;
      const depth = (Math.sin(a) + 1) / 2; // 0 back, 1 front
      const s = 0.72 + depth * 0.36;
      el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${s})`;
      el.style.zIndex = depth > 0.5 ? "30" : "5";
      el.style.opacity = String(0.45 + depth * 0.55);
      el.style.filter = depth < 0.35 ? `blur(${(0.35 - depth) * 4}px)` : "none";
    });
  };

  useAnimationFrame((_, delta) => {
    if (!size.w) return; // hidden on phones
    if (!reduce && !paused.current) angle.current += (delta / 1000) * 0.07;
    place();
  });

  return (
    <>
    {/* phones: the robot on top, every tool as a big tile under it */}
    <div className="mx-auto mt-6 max-w-md sm:hidden">
      <Link href="/mentor" className="flex flex-col items-center" aria-label={core}>
        <Getbot size={120} />
        <span className="-mt-1 rounded-full border border-pink/40 bg-paper/80 px-4 py-1.5 font-display text-xs font-bold uppercase tracking-[0.1em] text-pink">{core}</span>
      </Link>
      <ul className="mt-5 grid grid-cols-2 gap-2">
        {items.map((it) => (
          <li key={it.href}>
            <Link href={it.href} className="flex h-full items-center gap-2.5 rounded-2xl border border-line bg-card/90 p-2.5">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-on-primary ${it.tone}`}><it.Icon size={18} /></span>
              <span className="min-w-0 leading-tight">
                <span className="block text-sm font-bold">{it.title}</span>
                <span className="mt-0.5 block text-[11px] text-muted">{it.sub}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
    <div ref={stage} className="relative mx-auto hidden h-[600px] w-full max-w-5xl sm:block">
      {/* orbit rings */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <ellipse cx="50%" cy="50%" rx={rx} ry={ry} fill="none" stroke="var(--pink-line)" strokeOpacity="0.45" strokeDasharray="2 10" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="50%" cy="50%" rx={rx * 0.72} ry={ry * 0.72} fill="none" stroke="var(--lilac)" strokeOpacity="0.14" strokeWidth="1" />
        <ellipse cx="50%" cy="50%" rx={rx * 1.18} ry={ry * 1.18} fill="none" stroke="var(--ink)" strokeOpacity="0.06" strokeWidth="1" />
      </svg>

      {/* robot */}
      <Link
        href="/mentor"
        onMouseEnter={() => setTalk(true)}
        onMouseLeave={() => setTalk(false)}
        className="group absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
        aria-label={core}
      >
        <Getbot size={small ? 140 : 200} talking={talk} />
        <span className="-mt-1 rounded-full border border-pink/40 bg-paper/80 px-4 py-1.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-pink backdrop-blur transition group-hover:bg-pink group-hover:text-on-primary">
          {core}
        </span>
        <span className="mt-1 text-[11px] font-semibold text-muted opacity-0 transition group-hover:opacity-100">{coreHint}</span>
      </Link>

      {/* features */}
      {items.map((it, i) => (
        <Link
          key={it.href}
          href={it.href}
          ref={(el) => { refs.current[i] = el; }}
          onMouseEnter={() => (paused.current = true)}
          onMouseLeave={() => (paused.current = false)}
          onFocus={() => (paused.current = true)}
          onBlur={() => (paused.current = false)}
          className="group absolute left-1/2 top-1/2 flex items-center gap-2.5 rounded-2xl border border-line bg-card/90 py-2 pl-2 pr-4 shadow-[0_20px_40px_-15px_var(--shade)] backdrop-blur-md transition-colors will-change-transform hover:border-pink hover:!opacity-100 hover:!blur-none"
        >
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-on-primary sm:h-10 sm:w-10 ${it.tone}`}><it.Icon size={18} /></span>
          <span className="leading-tight">
            <span className="block whitespace-nowrap text-sm font-bold sm:text-[15px]">{it.title}</span>
            <span className="hidden whitespace-nowrap text-xs text-muted sm:block">{it.sub}</span>
          </span>
        </Link>
      ))}
    </div>
    </>
  );
}
