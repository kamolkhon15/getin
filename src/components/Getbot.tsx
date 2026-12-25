"use client";

import { useCalm } from "@/lib/useCalm";
import { useEffect, useId, useRef, useState } from "react";
import { motion, type MotionStyle } from "motion/react";

/**
 * Getbot: the Getin mascot and the face of the AI mentor.
 * The head is the logo (pink rounded square + mint dot), the mint dot became the antenna light.
 */

/** Eyes that blink and follow the pointer. */
function useEyes(track: boolean) {
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  const ref = useRef<SVGSVGElement>(null);
  const reduce = useCalm();

  useEffect(() => {
    if (!track || reduce) return;
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 3);
      const d = Math.max(1, Math.hypot(dx, dy));
      const k = Math.min(1, d / 400);
      setLook({ x: (dx / d) * 6 * k, y: (dy / d) * 4 * k });
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [track, reduce]);

  useEffect(() => {
    if (reduce) return;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(() => {
        setBlink(true);
        setTimeout(() => setBlink(false), 140);
        loop();
      }, 2200 + Math.random() * 2600);
    };
    loop();
    return () => clearTimeout(t);
  }, [reduce]);

  return { ref, look, blink };
}

/** Small robot head for the logo. */
export function GetbotHead({ size = 36, className = "" }: { size?: number; className?: string }) {
  const { ref, look, blink } = useEyes(false);
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 40 40" className={`on-photo ${className}`} aria-hidden>
      <line x1="20" y1="3" x2="20" y2="9" stroke="var(--pink)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="20" cy="3.6" r="3" fill="var(--mint)" />
      <rect x="3" y="8" width="34" height="29" rx="10" fill="var(--pink)" />
      <rect x="7.5" y="13.5" width="25" height="15" rx="6" fill="var(--plum)" />
      <g transform={`translate(${look.x / 3} ${look.y / 3})`}>
        <rect x="12" y={blink ? 20 : 17} width="5" height={blink ? 1 : 7} rx="2.5" fill="var(--mint)" />
        <rect x="23" y={blink ? 20 : 17} width="5" height={blink ? 1 : 7} rx="2.5" fill="var(--mint)" />
      </g>
    </svg>
  );
}

/** Full mascot for the landing hero. `talking` animates the mouth. */
export function Getbot({ size = 220, talking = false }: { size?: number; talking?: boolean }) {
  const { ref, look, blink } = useEyes(true);
  /** Own ids for every robot: with shared ones a visible robot takes its fills from a hidden copy and turns transparent. */
  const id = `gb${useId().replace(/\W/g, "")}`;
  const reduce = useCalm();
  const eyeH = blink ? 2 : 22;
  return (
    <motion.div
      className="relative"
      style={{ width: size, height: size * 1.18, "--robot-shade": "var(--shade)" } as MotionStyle}
      animate={reduce ? undefined : { y: [0, -12, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* glow */}
      <div className="absolute inset-[8%] rounded-full bg-pink/30 blur-[60px]" />
      <svg ref={ref} viewBox="0 0 200 236" className="on-photo relative h-full w-full overflow-visible drop-shadow-[0_30px_40px_var(--robot-shade)]" role="img" aria-label="Getbot">
        <defs>
          <linearGradient id={`${id}-head`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd6ec" />
            <stop offset="1" stopColor="#f6a3cf" />
          </linearGradient>
          <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6a3cf" />
            <stop offset="1" stopColor="#d97bb0" />
          </linearGradient>
          <radialGradient id={`${id}-visor`} cx="0.5" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#3a1240" />
            <stop offset="1" stopColor="#140419" />
          </radialGradient>
          <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* thruster flame */}
        <motion.ellipse
          cx="100" cy="226" rx="22" ry="8" fill="var(--lilac)" opacity="0.5" filter={`url(#${id}-glow)`}
          animate={reduce ? undefined : { rx: [18, 26, 18], opacity: [0.35, 0.6, 0.35] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />

        {/* antenna */}
        <line x1="100" y1="10" x2="100" y2="34" stroke="#f6a3cf" strokeWidth="6" strokeLinecap="round" />
        <motion.circle
          cx="100" cy="10" r="9" fill="var(--mint)" filter={`url(#${id}-glow)`}
          animate={reduce ? undefined : { opacity: [1, 0.55, 1] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />

        {/* arms */}
        <motion.g
          // The shoulder is in viewBox units; motion's default fill-box would put it far outside the arm.
          style={{ transformOrigin: "40px 160px", transformBox: "view-box" }}
          animate={reduce ? undefined : { rotate: [0, -18, 0, -10, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 1.5 }}
        >
          <rect x="18" y="150" width="26" height="46" rx="13" fill={`url(#${id}-body)`} transform="rotate(18 31 173)" />
        </motion.g>
        <rect x="156" y="150" width="26" height="46" rx="13" fill={`url(#${id}-body)`} transform="rotate(-18 169 173)" />

        {/* body */}
        <rect x="48" y="140" width="104" height="80" rx="28" fill={`url(#${id}-body)`} />
        <rect x="76" y="160" width="48" height="36" rx="12" fill="var(--plum)" />
        <text x="100" y="187" textAnchor="middle" fontFamily="var(--font-unbounded), sans-serif" fontWeight="800" fontSize="24" fill="var(--pink)">G</text>

        {/* ears */}
        <rect x="6" y="72" width="16" height="40" rx="8" fill="var(--lilac)" />
        <rect x="178" y="72" width="16" height="40" rx="8" fill="var(--lilac)" />

        {/* head */}
        <rect x="16" y="32" width="168" height="120" rx="40" fill={`url(#${id}-head)`} />
        <rect x="34" y="54" width="132" height="76" rx="26" fill={`url(#${id}-visor)`} />
        <path d="M46 66 Q60 58 84 60" stroke="white" strokeOpacity="0.18" strokeWidth="5" strokeLinecap="round" fill="none" />

        {/* eyes */}
        <g transform={`translate(${look.x} ${look.y})`} filter={`url(#${id}-glow)`}>
          <rect x="66" y={92 - eyeH / 2} width="18" height={eyeH} rx="9" fill="var(--mint)" />
          <rect x="116" y={92 - eyeH / 2} width="18" height={eyeH} rx="9" fill="var(--mint)" />
        </g>

        {/* mouth */}
        <motion.rect
          x="90" y="113" width="20" height="5" rx="2.5" fill="var(--mint)" opacity="0.8"
          // Scale, not `y`: on SVG elements motion reads `y` as a translate and the mouth flies off the face.
          animate={{ scaleY: talking && !reduce ? [0.8, 1.8, 0.6, 1.4, 0.8] : 1 }}
          transition={talking && !reduce ? { duration: 0.6, repeat: Infinity } : { duration: 0.15 }}
        />
        {/* cheeks */}
        <circle cx="50" cy="118" r="7" fill="var(--hot)" opacity="0.35" />
        <circle cx="150" cy="118" r="7" fill="var(--hot)" opacity="0.35" />
      </svg>
    </motion.div>
  );
}
