"use client";
import { tx } from "@/lib/lang";

import Link from "next/link";
import { motion } from "motion/react";
import { useApp } from "@/lib/store";
import { universityById } from "@/data/universities";
import { requirementOf, upcomingDeadlines } from "@/lib/engine";
import { countryName, EmptyState, fmtDate } from "@/components/ui";
import { compareQ } from "@/lib/mentorBus";
import { AskMentor } from "@/components/AskMentor";
import { UniPhoto } from "@/components/UniPhoto";
import type { University } from "@/lib/types";
import { usePhone } from "@/lib/usePhone";
import { PhoneCompare } from "@/components/phone/PhoneCompare";

export default function Compare() {
  const { t, locale, compare, toggleCompare, ready } = useApp();
  const C = t.catalog;
  const phone = usePhone();
  if (!ready) return null;
  const unis = compare.map(universityById).filter((u): u is University => !!u);
  if (!unis.length) return <EmptyState text={C.compareEmpty} href="/universities" cta={t.nav.universities} />;

  const note = (u: University, kind: Parameters<typeof requirementOf>[1]) => {
    const r = requirementOf(u, kind);
    if (!r || r.importance === "not_used") return r ? tx(r.note, locale) : C.no;
    return tx(r.note, locale);
  };

  const rows: [string, (u: University) => string][] = [
    [C.rows.rank, (u) => `#${u.qsRank}`],
    [C.rows.country, (u) => countryName(u.country, locale)],
    [C.rows.system, (u) => C.systems[u.system]],
    [C.rows.aid, (u) => t.unis.aid[u.aidForInternationals]],
    [C.rows.tests, (u) => note(u, "standardized_test")],
    [C.rows.english, (u) => note(u, "english_test")],
    [C.rows.language, (u) => note(u, "language_other")],
    [C.rows.interview, (u) => { const r = requirementOf(u, "interview"); return r ? t.unis.importance[r.importance] : C.no; }],
    [C.rows.deadlines, (u) => upcomingDeadlines(u).map((d) => `${fmtDate(d.date, locale, true)} (${d.days} ${t.dash.days})`).join(", ")],
  ];

  if (phone) return <PhoneCompare unis={unis} rows={rows} />;

  return (
    <div className="mx-auto max-w-6xl px-[var(--gut)] py-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-[clamp(26px,7.6vw,32px)] font-bold leading-tight tracking-tight sm:text-[44px]">{C.compareTitle}</h1>
        {unis.length < 3 && <Link href="/universities" className="btn-ghost !py-2 text-sm">+ {C.compare}</Link>}
      </div>
      <div className="mt-6 overflow-x-auto rounded-3xl sm:mt-8 border border-line bg-card">
        <table className="w-full text-sm" style={{ minWidth: `${6.5 + unis.length * 10.5}rem` }}>
          <thead>
            <tr className="border-b border-line">
              <th className="sticky left-0 z-10 w-[6.5rem] bg-card p-3 sm:w-40 sm:p-4" />
              {unis.map((u, i) => (
                <motion.th
                  key={u.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="p-3 text-left align-top sm:p-4"
                >
                  <Link href={`/universities/${u.id}`} className="group block">
                    <UniPhoto id={u.id} alt={u.name} className="mb-3 aspect-[16/10] rounded-2xl" />
                    <span className="text-base font-bold group-hover:text-pink">{u.name}</span>
                  </Link>
                  <button onClick={() => toggleCompare(u.id)} className="mt-1 block py-2 text-xs font-normal text-muted hover:text-bad">✕ {t.onboarding.remove}</button>
                </motion.th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, get], r) => (
              <motion.tr
                key={label}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15 + r * 0.04 }}
                className="border-b border-line last:border-0"
              >
                <th className="sticky left-0 z-10 bg-card p-3 text-left align-top text-xs font-medium text-muted sm:p-4 sm:text-sm">{label}</th>
                {unis.map((u) => <td key={u.id} className="p-3 align-top sm:p-4">{get(u)}</td>)}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      {unis.length > 1 && <AskMentor className="mt-4" q={compareQ(unis, locale)} label={locale === "ru" ? "Что из этого лучше мне?" : locale === "uz" ? "Qaysi biri menga yaxshiroq?" : "Which is better for me?"} />}
    </div>
  );
}
