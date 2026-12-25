"use client";

import { useCalm } from "@/lib/useCalm";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, Check, GraduationCap, ListChecks, Map, MapPin, Minus, PenLine, Scale, Sparkles, TrendingUp, X,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { universities } from "@/data/universities";
import { upcomingDeadlines } from "@/lib/engine";
import { CountUp, Reveal } from "@/components/motion";
import { countryName } from "@/components/ui";
import { FEATURED_PHOTOS, photo } from "@/lib/photos";
import { UniPhoto } from "@/components/UniPhoto";
import { Getbot, GetbotHead } from "@/components/Getbot";
import { MentorOrbit, type OrbitItem } from "@/components/MentorOrbit";
import { RoadmapHero } from "@/components/RoadmapHero";
import { landingCopy } from "@/lib/landing-copy";

const ease = [0.22, 1, 0.36, 1] as const;
const short = (name: string) => name.replace(/ \(.*\)/, "");
const ORBIT = [
  { href: "/niche", Icon: Sparkles, tone: "bg-pink" },
  { href: "/tasks", Icon: ListChecks, tone: "bg-mint" },
  { href: "/essay", Icon: PenLine, tone: "bg-lilac" },
  { href: "/events", Icon: MapPin, tone: "bg-warn" },
  { href: "/universities", Icon: GraduationCap, tone: "bg-pink" },
  { href: "/compare", Icon: Scale, tone: "bg-lilac" },
  { href: "/roadmap", Icon: Map, tone: "bg-mint" },
  { href: "/progress", Icon: TrendingUp, tone: "bg-hot" },
] as const;

export function Landing() {
  const { t, locale, loadDemo } = useApp();
  const router = useRouter();
  const C = landingCopy(locale);
  const demo = () => {
    loadDemo();
    router.push("/dashboard");
  };

  return (
    <div className="overflow-x-clip">
      <Hero C={C} demo={demo} />
      <How C={C} />
      <Around C={C} />
      <MentorShowcase C={C} />
      <Versus C={C} />
      <Teens C={C} />
      <UniCarousel />

      {/* FAQ */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-12 pt-12 sm:gap-8 sm:px-5 sm:pb-20 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 style={fit(t.faq.title)} className={`font-display ${BIG} font-extrabold uppercase tracking-tight sm:text-5xl`}>{t.faq.title}</h2>
          <p className="mt-3 text-muted">{t.landing.honest}</p>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {t.faq.items.map(([q, a]) => <Faq key={q} q={q} a={a} />)}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 pb-12 sm:px-5 sm:pb-20">
        <Reveal className="on-photo relative mx-auto max-w-6xl overflow-hidden rounded-[26px] border border-pink/20 sm:rounded-[32px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo("teens-4")} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-plum via-plum/90 to-plum/30" />
          <div className="relative grid items-center gap-8 px-5 py-10 sm:px-14 sm:py-16 md:grid-cols-[1.3fr_1fr]">
            <div>
              <h2 style={fit(C.final.title)} className={`font-display ${BIG} font-extrabold uppercase leading-[1.05] sm:leading-[0.95] tracking-tight text-pink sm:text-6xl`}>{C.final.title}</h2>
              <p className="mt-4 max-w-md text-ink/80 sm:text-lg">{C.final.lead}</p>
              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
                <Link href="/onboarding" className="btn-primary">{C.final.button} <ArrowRight size={18} /></Link>
                <button onClick={demo} className="btn-ghost !border-pink/40 text-pink">{C.demo}</button>
              </div>
            </div>
            <div className="hidden justify-center md:flex"><Getbot size={210} /></div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

type Copy = ReturnType<typeof landingCopy>;

/** Hero: huge type on a grid, the robot mentor in the middle with every feature orbiting it. */
function Hero({ C, demo }: { C: Copy; demo: () => void }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <section ref={ref} className="relative isolate pb-4 pt-6 sm:pb-10 sm:pt-14">
      {/* backdrop: grid, glows, giant outlined word */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:64px_64px] opacity-40 [mask-image:radial-gradient(ellipse_at_50%_55%,black_20%,transparent_70%)]" />
        <div className="absolute left-1/2 top-[55%] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink/15 blur-[120px]" />
        <div className="absolute left-[15%] top-[70%] h-[300px] w-[300px] rounded-full bg-lilac/15 blur-[100px]" />
      </div>

      <div className="mx-auto max-w-6xl px-4 text-center sm:px-5">
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="inline-flex items-center gap-2 rounded-full border border-line bg-card/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-muted backdrop-blur sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.14em]">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-75" /><span className="relative h-2 w-2 rounded-full bg-mint" /></span>
          {C.badge}
        </motion.p>
        <h1 className="mt-5 text-balance font-display text-[clamp(27px,8.6vw,40px)] font-extrabold uppercase leading-[1] sm:mt-6 sm:leading-[0.95] tracking-[-0.035em] sm:text-[64px] lg:text-[80px]">
          {C.title.map((line, i) => (
            <motion.span
              key={line}
              initial={{ opacity: 0, y: 40, rotateX: -40 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.8, delay: 0.08 + i * 0.1, ease }}
              className={`block ${i === 1 ? "text-pink" : ""} ${i === 2 ? "mt-3 text-[0.45em] leading-[1.2] sm:text-[0.38em] sm:leading-[1.15] tracking-[-0.01em] text-muted" : ""}`}
            >
              {line}
            </motion.span>
          ))}
        </h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.35, ease }} className="mx-auto mt-4 max-w-xl leading-relaxed text-muted sm:mt-6 sm:text-lg">
          {C.lead}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease }} className="mx-auto mt-6 flex max-w-sm flex-col justify-center gap-2.5 sm:mt-7 sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-3">
          <Link href="/onboarding" className="btn-primary group !px-7 !py-3.5 text-base">
            {C.cta} <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <button onClick={demo} className="btn-ghost !py-3.5 text-muted">{C.demo}</button>
        </motion.div>
      </div>

      <div className="mt-8 px-3 sm:mt-12 sm:px-5">
        <RoadmapHero R={C.road} />
      </div>
    </section>
  );
}

/** Phone headline size that always fits the longest word (Uzbek and Russian words get long). */
const fit = (title: string) => ({ "--w": Math.max(10, ...title.split(/[\s-]+/).map((w) => w.length)) }) as CSSProperties;
const BIG = "text-[min(7.4vw,calc((100vw-2rem)*1.12/var(--w)))]";

/** Four steps from profile to today's plan. */
function How({ C }: { C: Copy }) {
  const H = C.how;
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-20">
      <Reveal>
        <p className="eyebrow !text-pink">{H.eyebrow}</p>
        <h2 style={fit(H.title)} className={`mt-3 max-w-3xl font-display ${BIG} font-extrabold uppercase leading-[1.05] sm:leading-[0.95] tracking-tight sm:text-6xl`}>{H.title.split(" ").map((w, i) => <span key={i} className={w.includes("-") ? "whitespace-nowrap" : ""}>{i ? " " : ""}{w}</span>)}</h2>
      </Reveal>
      <div className="mt-7 grid gap-px overflow-hidden rounded-[22px] sm:mt-10 border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {H.steps.map(([title, text], i) => (
          <Reveal key={title} delay={i * 0.08} className="group relative grid grid-cols-[4.25rem_1fr] items-start gap-x-2 bg-paper p-5 transition-colors hover:bg-card sm:block sm:p-7">
            <p className="row-span-2 font-display text-[40px] font-extrabold leading-none text-transparent sm:text-7xl transition-colors [-webkit-text-stroke:1.5px_var(--pink-text)] group-hover:text-pink">0{i + 1}</p>
            <h3 className="text-lg font-bold sm:mt-6 sm:text-xl">{title}</h3>
            <p className="mt-1 text-[15px] text-muted sm:text-base">{text}</p>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-6">
        <Link href="/roadmap" className="inline-flex items-center gap-2 font-bold text-pink hover:underline">{C.cta} <ArrowRight size={16} /></Link>
      </Reveal>
    </section>
  );
}

/** The robot with every tool orbiting it. */
function Around({ C }: { C: Copy }) {
  const items: OrbitItem[] = ORBIT.map((o, i) => ({ ...o, title: C.orbit[i][0], sub: C.orbit[i][1] }));
  return (
    <section className="relative isolate overflow-hidden py-10 sm:py-16">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:64px_64px] opacity-30 [mask-image:radial-gradient(ellipse_at_50%_55%,black_20%,transparent_70%)]" />
        <div className="absolute left-1/2 top-[55%] h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink/15 blur-[120px]" />
      </div>
      <Reveal className="mx-auto max-w-6xl px-5 text-center">
        <p className="eyebrow !text-pink">{C.around.eyebrow}</p>
        <h2 style={fit(C.around.title)} className={`mt-3 font-display ${BIG} font-extrabold uppercase leading-[1.05] sm:leading-[0.95] tracking-tight sm:text-6xl`}>{C.around.title}</h2>
      </Reveal>
      <div className="px-3">
        <MentorOrbit items={items} core={C.core} coreHint={C.coreHint} />
      </div>
    </section>
  );
}

/** The mentor flex: an animated conversation where the mentor actually changes the plan. */
function MentorShowcase({ C }: { C: Copy }) {
  const M = C.mentor;
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { margin: "-120px" });
  const reduce = useCalm();
  const total = 4 + M.actions.length + 1; // user, typing, bot, user, actions..., done
  const [played, setStep] = useState(0);
  const step = reduce ? 99 : played;

  useEffect(() => {
    if (reduce || !inView) return;
    const delays = [700, 1400, 2600, 1100, ...M.actions.map(() => 650), 4200];
    if (step >= total) return;
    const id = setTimeout(() => setStep((s) => s + 1), delays[Math.min(step, delays.length - 1)]);
    return () => clearTimeout(id);
  }, [step, inView, reduce, total, M.actions]);

  const show = (n: number) => step >= n;
  return (
    <section className="relative mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-20">
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
        <div>
          <Reveal>
            <p className="eyebrow !text-pink">{M.eyebrow}</p>
            <h2 style={fit(M.title)} className={`mt-3 font-display ${BIG} font-extrabold uppercase leading-[1.05] sm:leading-[0.95] tracking-tight sm:text-5xl`}>{M.title}</h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted sm:mt-5 sm:text-lg">{M.lead}</p>
          </Reveal>
          <div className="mt-6 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line max-lg:hidden sm:mt-8 sm:grid-cols-2">
            {M.points.map(([h, p], i) => (
              <Reveal key={h} delay={i * 0.06} className="bg-paper p-5">
                <p className="font-display text-sm font-bold text-pink">0{i + 1}</p>
                <h3 className="mt-2 font-bold">{h}</h3>
                <p className="mt-1 text-sm text-muted">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <div ref={box} className="relative">
          <div className="absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-br from-pink/20 via-lilac/10 to-transparent blur-2xl" />
          <div className="card overflow-hidden !rounded-[28px] shadow-[0_40px_80px_-30px_var(--shade)]">
            <div className="flex items-center gap-3 border-b border-line bg-soft/60 px-5 py-4">
              <GetbotHead size={34} />
              <div>
                <p className="font-bold leading-tight">Getbot</p>
                <p className="flex items-center gap-1.5 text-xs text-mint"><span className="h-1.5 w-1.5 rounded-full bg-mint" /> online</p>
              </div>
            </div>
            <div className="flex min-h-[470px] flex-col gap-3 p-4 sm:min-h-[430px] sm:p-5">
              <AnimatePresence>
                {show(1) && <Bubble key="u1" me text={M.chat[0].text} />}
                {step === 2 && <Typing key="t1" label={M.typing} />}
                {show(3) && <Bubble key="b1" text={M.chat[1].text} />}
                {show(4) && <Bubble key="u2" me text={M.chat[2].text} />}
                {M.actions.map((a, i) => show(5 + i) && (
                  <motion.div key={a} initial={{ opacity: 0, x: -20, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }}
                    className="flex items-center gap-2.5 self-start rounded-xl border border-mint/30 bg-good-soft px-3 py-2 text-sm font-semibold text-mint">
                    <Check size={16} strokeWidth={3} /> {a}
                  </motion.div>
                ))}
                {show(5 + M.actions.length) && <Bubble key="b2" text={M.done} />}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* phones: the same points after the chat, one swipe row instead of four screens */}
        <div className="swipe gap-3 sm:grid sm:grid-cols-2 lg:hidden">
          {M.points.map(([h, p]) => (
            <div key={h} className="card p-5">
              <h3 className="font-bold">{h}</h3>
              <p className="mt-1.5 text-sm text-muted">{p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Bubble({ text, me = false }: { text: string; me?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }}
      className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${me ? "self-end rounded-br-md bg-pink text-on-primary" : "self-start rounded-bl-md bg-soft"}`}
    >
      {text}
    </motion.div>
  );
}

function Typing({ label }: { label: string }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 self-start rounded-2xl bg-soft px-4 py-3" aria-label={label}>
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="h-2 w-2 rounded-full bg-muted" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }} />
      ))}
    </motion.div>
  );
}

/** Getin against the usual alternatives, by category, not by company. */
function Versus({ C }: { C: Copy }) {
  const V = C.vs;
  const mark = (v: string) => {
    if (v === "yes") return <span className="mx-auto grid h-8 w-8 place-items-center rounded-full bg-mint text-on-primary"><Check size={17} strokeWidth={3} /></span>;
    if (v === "part") return <span className="mx-auto grid h-8 w-8 place-items-center rounded-full bg-warn-soft text-warn"><Minus size={17} strokeWidth={3} /></span>;
    if (v === "no") return <span className="mx-auto grid h-8 w-8 place-items-center rounded-full bg-bad-soft text-bad"><X size={17} strokeWidth={3} /></span>;
    return <span className="text-sm font-bold">{v}</span>;
  };
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-20">
      <Reveal>
        <p className="eyebrow !text-pink">{V.eyebrow}</p>
        <h2 style={fit(V.title)} className={`mt-3 max-w-3xl font-display ${BIG} font-extrabold uppercase leading-[1.05] sm:leading-[0.95] tracking-tight sm:text-6xl`}>{V.title}</h2>
      </Reveal>
      <VersusCards V={V} mark={mark} />
      <div className="mt-8 hidden flex-wrap gap-4 text-sm text-muted sm:flex">
        {(["yes", "part", "no"] as const).map((k, i) => <span key={k} className="flex items-center gap-2 [&>span]:!mx-0 [&>span]:!h-6 [&>span]:!w-6">{mark(k)} {V.legend[i]}</span>)}
      </div>
      <Reveal delay={0.1} className="mt-4 hidden overflow-x-auto rounded-[24px] border border-line no-scrollbar sm:block">
        <table className="w-full min-w-[720px] border-collapse text-left sm:min-w-[900px]">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 w-36 bg-paper p-3 sm:w-[28%] sm:p-5" />
              {V.cols.map((c, i) => (
                <th key={c} className={`w-[14.4%] px-3 py-5 text-center align-top ${i === 0 ? "bg-pink text-on-primary" : ""}`}>
                  {i === 0
                    ? <span className="flex flex-col items-center gap-1 font-display text-lg font-extrabold"><GetbotHead size={30} /> {c}</span>
                    : <span className="block font-display text-sm font-bold">{c}</span>}
                  <span className={`mt-1.5 block text-xs font-medium leading-snug ${i === 0 ? "text-on-primary/70" : "text-muted"}`}>{V.kinds[i]}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {V.rows.map(([label, ...cells]) => (
              <tr key={label as string} className="border-t border-line">
                <td className="sticky left-0 z-10 bg-paper p-3 text-sm font-semibold shadow-[6px_0_12px_-8px_var(--shade)] sm:p-5 sm:text-base sm:shadow-none">{label}</td>
                {cells.map((v, i) => (
                  <td key={i} className={`p-4 text-center ${i === 0 ? "bg-pink/10" : ""}`}>{mark(v as string)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
      <p className="mt-3 max-w-3xl text-xs text-muted">{V.note}</p>
    </section>
  );
}

/** Phones: Getin's full list first, then each alternative as a card to swipe through. */
function VersusCards({ V, mark }: { V: Copy["vs"]; mark: (v: string) => ReactNode }) {
  const small = "[&>span]:!mx-0 [&>span]:!h-6 [&>span]:!w-6 [&_svg]:!h-3.5 [&_svg]:!w-3.5";
  return (
    <div className="mt-6 sm:hidden">
      <div className="rounded-[26px] bg-pink p-5 text-on-primary">
        <p className="flex items-center gap-2.5 font-display text-2xl font-extrabold"><GetbotHead size={34} /> {V.cols[0]}</p>
        <p className="mt-1 text-sm font-semibold opacity-70">{V.kinds[0]}</p>
        <ul className="mt-4 space-y-3">
          {V.rows.map(([label]) => (
            <li key={label as string} className="flex items-start gap-3 text-[15px] font-semibold leading-snug">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-on-primary text-[var(--pink)]"><Check size={14} strokeWidth={3.5} /></span>{label}
            </li>
          ))}
        </ul>
      </div>
      <div className="swipe mt-3 gap-3">
        {V.cols.slice(1).map((c, i) => (
          <div key={c} className="card p-5">
            <p className="font-display text-lg font-bold">{c}</p>
            <p className="mt-0.5 text-[13px] font-medium text-muted">{V.kinds[i + 1]}</p>
            <ul className="mt-4 space-y-3">
              {V.rows.map(([label, ...cells]) => (
                <li key={label as string} className={`flex items-start gap-3 text-sm font-medium leading-snug ${cells[i + 1] === "no" ? "text-muted" : ""}`}><span className={`shrink-0 ${small}`}>{mark(cells[i + 1] as string)}</span><span className="pt-0.5">{label}</span></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-muted [&>span>span]:!mx-0 [&>span>span]:!h-6 [&>span>span]:!w-6 [&_svg]:!h-3.5 [&_svg]:!w-3.5">
        {(["yes", "part", "no"] as const).map((k, i) => <span key={k} className="flex items-center gap-1.5">{mark(k)} {V.legend[i]}</span>)}
      </p>
    </div>
  );
}

/** Real teenagers, big type, honest numbers. */
function Teens({ C }: { C: Copy }) {
  const T = C.teens;
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-20">
      <div className="grid gap-7 lg:grid-cols-[1fr_1.2fr] lg:gap-10 lg:items-center">
        <div>
          <Reveal>
            <p className="eyebrow !text-pink">{T.eyebrow}</p>
            <h2 className="mt-3 font-display text-[clamp(32px,10vw,48px)] font-extrabold uppercase leading-[1.05] sm:leading-[0.9] tracking-tight sm:text-7xl">
              {T.title[0]}<br /><span className="text-pink">{T.title[1]}</span>
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted sm:mt-6 sm:text-lg">{T.lead}</p>
          </Reveal>
          <div className="mt-6 grid max-w-md grid-cols-2 gap-px sm:mt-8 overflow-hidden rounded-[20px] border border-line bg-line">
            {T.stats.map(([n, label]) => (
              <div key={label} className="bg-paper p-4 sm:p-5">
                <p className="font-display text-3xl font-extrabold sm:text-4xl">{/^\d+$/.test(n) ? <CountUp value={Number(n)} /> : n}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-6 grid-rows-[repeat(6,56px)] gap-3 sm:grid-rows-[repeat(6,72px)]">
          <Reveal className="col-span-4 row-span-4 overflow-hidden rounded-[24px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo("teens-1")} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 hover:scale-105" />
          </Reveal>
          <Reveal delay={0.1} className="relative col-span-2 row-span-3 overflow-hidden rounded-[24px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo("teens-3")} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 hover:scale-105" />
          </Reveal>
          <Reveal delay={0.15} className="col-span-2 row-span-3 grid place-items-center rounded-[24px] bg-pink p-3 text-center text-on-primary">
            <p className="font-display text-sm font-extrabold uppercase leading-tight sm:text-base">14–18<br />{C.core}</p>
          </Reveal>
          <Reveal delay={0.2} className="col-span-4 row-span-2 overflow-hidden rounded-[24px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo("teens-2")} alt="" loading="lazy" className="h-full w-full object-cover object-[50%_35%] transition duration-700 hover:scale-105" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function UniCarousel() {
  const { t, locale, ready } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="pt-8 sm:pt-16">
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-4 sm:px-5">
        <Reveal><h2 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">{t.marquee}</h2></Reveal>
        <div className="hidden items-center gap-2 sm:flex">
          <button onClick={() => scroll(-1)} aria-label="Previous" className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-ink/40"><ArrowLeft size={18} /></button>
          <button onClick={() => scroll(1)} aria-label="Next" className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-ink/40"><ArrowRight size={18} /></button>
        </div>
      </div>
      <div
        ref={ref}
        tabIndex={0}
        onKeyDown={(e) => (e.key === "ArrowRight" ? scroll(1) : e.key === "ArrowLeft" ? scroll(-1) : null)}
        className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 sm:mt-8 sm:gap-4 outline-none sm:scroll-px-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))] sm:px-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))]"
      >
        {universities.filter((u) => FEATURED_PHOTOS.has(u.id)).map((u) => (
          <Link key={u.id} href={`/universities/${u.id}`} className="on-photo group relative block w-[210px] shrink-0 snap-start overflow-hidden rounded-[22px] sm:w-[280px]">
            <UniPhoto id={u.id} alt={u.name} className="aspect-[3/4]" />
            <span className="absolute left-4 top-4 font-display text-sm font-bold">#{u.qsRank}</span>
            <div className="absolute inset-x-4 bottom-4">
              <p className="font-display text-lg font-bold leading-tight">{short(u.name)}</p>
              <p className="mt-1 text-sm text-ink/70">{countryName(u.country, locale)}{ready && ` · ${upcomingDeadlines(u)[0].days} ${t.dash.days}`}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 py-4 text-left font-bold sm:py-5 sm:text-lg">
        {q}
        <motion.span animate={{ rotate: open ? 45 : 0 }} className="font-display text-2xl text-pink">+</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
            <p className="pb-5 text-muted">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
