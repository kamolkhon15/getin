"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { useApp } from "@/lib/store";
import { BLOCKED_MAX, PREP_LEVELS, READINESS_SOURCES, summarize, type Assessment } from "@/lib/readiness";
import { Bar } from "./kit";

/** Rows shown before "show all". */
const FIRST = 5;

/** What the readiness percent is made of, the biggest gain first. Steps the site cannot see are marked right here. */
export function ReadinessPanel({ list, className = "" }: { list: Assessment[]; className?: string }) {
  const { locale, updateExtra } = useApp();
  const path = usePathname();
  const [all, setAll] = useState(false);
  if (!list.length) return null;
  const L = (ru: string, en: string, uz: string) => (locale === "ru" ? ru : locale === "uz" ? uz : en);
  const rows = summarize(list);
  /** One university: the score and its goal. The whole list: which universities ask for this, when not all do. */
  const note = (x: (typeof rows)[number]) => (list.length === 1 ? x.detail : x.unis.length < list.length ? x.unis.join(", ") : "");
  const blockers = rows.filter((x) => x.blocks);
  const shown = all || rows.length <= FIRST + 1 ? rows : rows.slice(0, FIRST);
  const mark = (id: string, level: number) => updateExtra((e) => ({ ...e, prep: { ...(e.prep ?? {}), [id]: level } }));

  return (
    <section id="readiness" className={`card p-4 sm:p-6 ${className}`}>
      <h2 className="font-display text-lg font-bold leading-tight sm:text-xl">{L("Из чего складывается готовность", "What readiness is made of", "Tayyorlik nimalardan iborat")}</h2>
      <p className="mt-1 text-sm leading-snug text-muted">{L("Что не начато, считается за ноль. Сверху то, что поднимет процент сильнее всего.", "Anything not started counts as zero. What raises the number most comes first.", "Boshlanmagan narsa nol hisoblanadi. Foizni eng koʻp oshiradigani tepada.")}</p>
      {blockers.length > 0 && (
        <p className="mt-4 flex gap-2.5 rounded-2xl bg-warn-soft px-4 py-3 text-sm font-semibold leading-snug text-warn">
          <TriangleAlert size={17} className="mt-0.5 shrink-0" />
          <span>{L("Без этого заявка не готова", "You cannot apply without", "Bularsiz ariza tayyor emas")}: {blockers.map((x) => x.label[locale]).join(", ")}. {L(`Пока этого нет, готовность для такого вуза не поднимется выше ${BLOCKED_MAX}%.`, `Until then a university stays at ${BLOCKED_MAX}% or below.`, `Ungacha universitet boʻyicha tayyorlik ${BLOCKED_MAX}% dan oshmaydi.`)}</span>
        </p>
      )}
      <ul className="mt-5 divide-y divide-line">
        {shown.map((x) => {
          const pct = Math.round(x.value * 100);
          const gain = Math.round(x.gain);
          return (
            <li key={x.key} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 text-[15px] font-semibold leading-snug">{x.label[locale]}{note(x) && <span className="ml-2 text-[13px] font-medium text-muted">{note(x)}</span>}</span>
                <span className="flex shrink-0 items-baseline gap-2">
                  {gain > 0 && <span className="text-xs font-bold text-pink">{L("ещё", "up to", "yana")} +{gain}%</span>}
                  <span className="font-display font-bold">{pct}%</span>
                </span>
              </div>
              <div className="mt-2"><Bar value={pct} color={pct >= 75 ? "bg-mint" : pct >= 45 ? "bg-warn" : "bg-pink"} /></div>
              {pct < 100 && (
                <p className="mt-2 text-[13px] leading-snug text-muted">
                  {x.tip[locale]}. {x.href !== path && <Link href={x.href} className="inline-flex items-center gap-0.5 font-bold text-pink hover:underline">{L("Открыть", "Open", "Ochish")} <ArrowRight size={13} /></Link>}
                </p>
              )}
              {x.preps.map((prep) => (
                <div key={prep.id} className="mt-3 flex flex-wrap items-center gap-1.5" role="group" aria-label={prep.name ?? x.label[locale]}>
                  {x.preps.length > 1 && prep.name && <span className="mr-1 text-[13px] font-bold">{prep.name}</span>}
                  {PREP_LEVELS[prep.kind].map((option, i) => (
                    <button key={i} type="button" aria-pressed={prep.level === i} onClick={() => mark(prep.id, i)} className={`rounded-full border px-3 py-1.5 text-[13px] font-semibold transition ${prep.level === i ? "border-pink bg-accent-soft text-ink" : "border-line text-muted hover:text-ink"}`}>{option[locale]}</button>
                  ))}
                </div>
              ))}
            </li>
          );
        })}
      </ul>
      {shown.length < rows.length && <button type="button" onClick={() => setAll(true)} className="btn-ghost mt-4 w-full !py-2.5 text-sm">{L("Показать всё", "Show all", "Hammasini koʻrsatish")} ({rows.length})</button>}
      <p className="mt-5 text-xs leading-relaxed text-muted">
        {L("Это готовность заявки, а не шанс поступить. Веса мы подобрали сами по тому, что публикуют вузы:", "This is how ready your application is, not your chance of admission. We set the weights from what universities publish:", "Bu ariza tayyorligi, qabul ehtimoli emas. Ulushlarni universitetlar eʼlon qilgan maʼlumotlar asosida oʻzimiz belgiladik:")}{" "}
        {READINESS_SOURCES.map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noreferrer" className="underline hover:text-ink">{s.label}</a></span>)}.
      </p>
    </section>
  );
}
