"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Heart, Scale } from "lucide-react";
import { useApp } from "@/lib/store";
import type { University } from "@/lib/types";
import { countryName, fmtDate, nick } from "@/components/ui";
import { UniPhoto } from "@/components/UniPhoto";

/** One university in the phone catalog: four or five fit on a screen, so it is quick to scan. */
export function PhoneUniRow({ u, sat, ielts, next, added, inCompare, place }: { u: University; sat: string; ielts: string; next: { date: Date; days: number } | null; added: boolean; inCompare: boolean; place?: ReactNode }) {
  const { t, locale, toggleCompare, toggleTarget } = useApp();
  const C = t.catalog;
  const long = u.name.replace(/ \(.*\)/, "");
  return (
    <div className="card flex items-stretch gap-3 p-2.5">
      <Link href={`/universities/${u.id}`} className="flex min-w-0 flex-1 gap-3 active:opacity-80">
        <span className="relative block w-24 shrink-0 overflow-hidden rounded-2xl">
          <UniPhoto id={u.id} alt="" className="h-full w-full [&_.font-display]:!right-2 [&_.font-display]:!text-2xl" />
          <span className="absolute left-1.5 top-1.5 rounded-full bg-paper/85 px-2 py-0.5 text-xs font-bold">#{u.qsRank}</span>
        </span>
        <div className="flex min-h-26 min-w-0 flex-1 flex-col py-1">
          <span className="line-clamp-2 text-[15px] font-bold leading-snug">{long.length > 44 ? nick(u.name) : long}</span>
          <span className="mt-0.5 text-xs font-semibold text-muted">{countryName(u.country, locale)}</span>
          {place}
          <span className="mt-auto pt-2 text-xs font-semibold text-muted">SAT <b className="text-ink">{sat}</b> · IELTS <b className="text-ink">{ielts}</b></span>
          {next && <span className={`mt-0.5 text-xs font-bold ${next.days < 60 ? "text-bad" : next.days < 150 ? "text-warn" : "text-mint"}`}>{fmtDate(next.date, locale)} · {next.days} {t.dash.days}</span>}
        </div>
      </Link>
      <div className="flex shrink-0 flex-col justify-between">
        <button onClick={() => toggleTarget(u.id)} aria-pressed={added} aria-label={added ? t.unis.added : t.unis.add} className={`grid h-11 w-11 place-items-center rounded-full border ${added ? "border-pink bg-pink text-on-primary" : "border-line"}`}><Heart size={17} fill={added ? "currentColor" : "none"} /></button>
        <button onClick={() => toggleCompare(u.id)} aria-pressed={inCompare} aria-label={inCompare ? C.inCompare : C.compare} className={`grid h-11 w-11 place-items-center rounded-full border ${inCompare ? "border-lilac bg-lilac text-on-primary" : "border-line"}`}><Scale size={17} /></button>
      </div>
    </div>
  );
}
