"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useApp } from "@/lib/store";

/** Picks the text for the current language: ru, en, uz. */
export function useL() {
  const { locale } = useApp();
  return (ru: string, en: string, uz: string) => (locale === "ru" ? ru : locale === "uz" ? uz : en);
}

/** Compact page header: one line of title, a caption above it and one action on the right. */
export function Head({ title, over, children }: { title: ReactNode; over?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        {over && <p className="text-[13px] font-semibold text-muted">{over}</p>}
        <h1 className="font-display text-[clamp(22px,6.6vw,28px)] font-bold leading-tight tracking-tight [overflow-wrap:anywhere]">{title}</h1>
      </div>
      {children}
    </div>
  );
}

/** Section heading with an optional link on the right. */
export function Sec({ title, href, link, children, className = "" }: { title: ReactNode; href?: string; link?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`mt-7 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="min-w-0 font-display text-[17px] font-bold leading-tight">{title}</h2>
        {href && <Link href={href} className="-my-2 flex shrink-0 items-center py-2 text-sm font-bold text-pink">{link}<ChevronRight size={16} /></Link>}
      </div>
      {children}
    </section>
  );
}

/** Pill switch, like the segmented control in phone apps. */
export function Segments<T extends string>({ items, value, onChange, id }: { items: { key: T; label: string }[]; value: T; onChange: (v: T) => void; id: string }) {
  return (
    <div className="flex rounded-2xl bg-soft/70 p-1 text-sm font-bold" role="group">
      {items.map((x) => (
        <button key={x.key} onClick={() => onChange(x.key)} aria-pressed={value === x.key} className={`relative min-h-10 min-w-0 flex-1 rounded-xl px-2 leading-tight ${value === x.key ? "text-paper" : "text-muted"}`}>
          {value === x.key && <motion.span layoutId={id} className="absolute inset-0 rounded-xl bg-ink" transition={{ type: "spring", bounce: 0.15, duration: 0.4 }} />}
          <span className="relative">{x.label}</span>
        </button>
      ))}
    </div>
  );
}

/** A square tile that opens a page or a sheet. */
export function Tile({ href, onClick, icon, title, children }: { href?: string; onClick?: () => void; icon: ReactNode; title: string; children: ReactNode }) {
  const cls = "card flex min-h-36 min-w-0 flex-col p-4 text-left active:bg-soft/60";
  const body = (
    <>
      <span className="flex items-center gap-2 text-[13px] font-bold text-muted">{icon}<span className="min-w-0 leading-tight">{title}</span></span>
      {children}
    </>
  );
  return href ? <Link href={href} className={cls}>{body}</Link> : <button type="button" onClick={onClick} className={cls}>{body}</button>;
}
