"use client";

import { useEffect, useRef } from "react";

/**
 * Soft watercolor paint that follows the pointer inside the parent element.
 * Blobs of colour are laid down along the cursor path, spread out and slowly fade,
 * then the canvas is blurred and displaced by an SVG noise filter for paint-like edges.
 */
// Black ink with a faint blue-violet undertone, like real india ink diluted in water
const COLORS = [
  [14, 15, 22],
  [22, 20, 38],
  [10, 12, 18],
];

type Blob = { x: number; y: number; r: number; max: number; a: number; c: number[] };

export function Watercolor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scale = 0.5; // draw at half resolution: cheaper, and blur hides it
    const resize = () => {
      canvas.width = Math.max(1, host.clientWidth * scale);
      canvas.height = Math.max(1, host.clientHeight * scale);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const blobs: Blob[] = [];
    let hue = 0;
    let last: { x: number; y: number } | null = null;
    // the paint "brush" lags behind the pointer for a liquid feel
    const brush = { x: 0, y: 0, tx: 0, ty: 0, active: false };

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      brush.tx = (e.clientX - rect.left) * scale;
      brush.ty = (e.clientY - rect.top) * scale;
      if (!brush.active) {
        brush.x = brush.tx;
        brush.y = brush.ty;
        brush.active = true;
      }
    };
    const onLeave = () => {
      brush.active = false;
      last = null;
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    let raf = 0;
    const tick = () => {
      // fade old paint
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.016)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (brush.active) {
        brush.x += (brush.tx - brush.x) * 0.12;
        brush.y += (brush.ty - brush.y) * 0.12;
        const dist = last ? Math.hypot(brush.x - last.x, brush.y - last.y) : 999;
        if (dist > 4) {
          hue = (hue + 0.012) % COLORS.length;
          const i = Math.floor(hue);
          const t = hue - i;
          const a = COLORS[i];
          const b = COLORS[(i + 1) % COLORS.length];
          const c = a.map((v, k) => Math.round(v + (b[k] - v) * t));
          blobs.push({ x: brush.x + (Math.random() - 0.5) * 10, y: brush.y + (Math.random() - 0.5) * 10, r: 8, max: 44 + Math.random() * 46, a: 0.42, c });
          last = { x: brush.x, y: brush.y };
        }
      }

      // paint and spread blobs
      ctx.globalCompositeOperation = "source-over";
      for (let i = blobs.length - 1; i >= 0; i--) {
        const p = blobs[i];
        p.r += (p.max - p.r) * 0.06;
        p.a *= 0.975;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${p.a})`);
        g.addColorStop(0.75, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${p.a * 0.8})`);
        g.addColorStop(1, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.a < 0.004) blobs.splice(i, 1);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <svg className="absolute h-0 w-0" aria-hidden>
        <filter id="watercolor-edges">
          <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="36" />
        </filter>
      </svg>
      <canvas
        ref={ref}
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ filter: "url(#watercolor-edges) blur(9px)" }}
      />
    </>
  );
}
