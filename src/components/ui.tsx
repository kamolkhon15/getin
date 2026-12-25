"use client";

import Link from "next/link";
import type { GapStatus, Locale } from "@/lib/types";
import { fmtDateL } from "@/lib/lang";
import { useApp } from "@/lib/store";

export { countryName } from "@/lib/countries";

const STATUS_STYLE: Record<GapStatus, string> = {
  met: "bg-good-soft text-good",
  partial: "bg-warn-soft text-warn",
  missing: "bg-bad-soft text-bad",
  todo: "bg-accent-soft text-accent",
  not_applicable: "bg-paper text-muted",
};

export function StatusPill({ status }: { status: GapStatus }) {
  const { t } = useApp();
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status]}`}>{t.dashboard.status[status]}</span>;
}

export function Meter({ value }: { value: number }) {
  const color = value >= 75 ? "bg-good" : value >= 45 ? "bg-warn" : "bg-bad";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-line">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

export function EmptyState({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="card mx-auto mt-6 w-[calc(100%-2*var(--gut))] max-w-md p-6 sm:mt-10 sm:p-8 text-center">
      <p className="text-muted">{text}</p>
      <Link href={href} className="btn-primary mt-5">{cta}</Link>
    </div>
  );
}

export const fmtDate = (d: Date, locale: Locale, withYear = false) =>
  fmtDateL(d, locale, { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });

/** "2027-03" -> "март 2027" / "Mar 2027" */
export const fmtMonth = (ym: string, locale: Locale) => {
  const [y, m] = ym.split("-").map(Number);
  return fmtDateL(new Date(y, m - 1, 1), locale, { month: "short", year: "numeric" });
};

/** Short everyday name: "MIT", "Oxford", "Harvard", "NUS". */
export const nick = (name: string) => {
  const abbr = name.match(/\(([^)]+)\)/);
  if (abbr) return abbr[1];
  return name.replace(/^The /, "").replace(/^University of /, "").replace(/ University$/, "").replace(/^University /, "");
};
