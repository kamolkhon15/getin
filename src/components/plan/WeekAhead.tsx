"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { fmtDateL } from "@/lib/lang";
import { useApp } from "@/lib/store";
import type { usePlan } from "@/lib/usePlan";
import { useL } from "@/components/phone/parts";
import { AREA_COLOR, STAGE } from "./copy";
import { useFullPlan } from "./useFullPlan";

const noon = (d: string) => new Date(`${d}T12:00:00`);

/** Where today sits on the road: stage, nearest milestone and the days that follow. */
export function WeekAhead({ plan }: { plan: ReturnType<typeof usePlan> }) {
  const { locale, t } = useApp();
  const L = useL();
  const full = useFullPlan(plan);
  if (!full?.weeks.length) return null;
  const next = full.weeks.flatMap((w) => w.days).slice(1, 7);
  const mark = full.marks.find((m) => m.date > plan.date);
  return (
    <section className="card mt-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold leading-tight sm:text-xl">{L("Дальше по плану", "Next in your plan", "Rejada keyingisi")}</h2>
          <p className="mt-1 text-sm text-muted">
            {L("Этап", "Stage", "Bosqich")}: {STAGE[full.weeks[0].stage].name[locale]}
            {mark && <> · {mark.title[locale]}, {fmtDateL(noon(mark.date), locale, { day: "numeric", month: "long" })}</>}
          </p>
        </div>
        <Link href="/roadmap" className="-my-2 flex items-center py-2 text-sm font-bold text-pink">{L("Весь план", "Whole plan", "Butun reja")} <ChevronRight size={16} /></Link>
      </div>
      <ol className="mt-3 divide-y divide-line">
        {next.map((d) => (
          <li key={d.date} className="flex gap-3 py-3 sm:gap-5">
            <span className="w-14 shrink-0 text-sm font-bold text-muted sm:w-24">{fmtDateL(noon(d.date), locale, { day: "numeric", month: "short" }).replace(".", "")}</span>
            <ul className="min-w-0 flex-1 space-y-1.5 text-[15px] leading-snug">
              {d.tasks.map((x) => <li key={x.id} className="flex gap-2.5"><span title={t.tasks.area[x.area]} className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${AREA_COLOR[x.area]}`} />{x.title[locale]}</li>)}
              {!d.tasks.length && <li className="text-muted">{L("Отдых", "Rest", "Dam olish")}</li>}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
