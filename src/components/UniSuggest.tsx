"use client";

import { useMemo } from "react";
import { Plus, Wand2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { afterBachelor, subjectName, subjectPlace, subjectsOf, suggestUnis, TIERS, type SubjectId } from "@/lib/subjects";
import type { Locale, StudentProfile, University } from "@/lib/types";
import { countryName } from "@/components/ui";

const short = (name: string) => name.replace(/ \(.*\)/, "");

/** "Медицина #3 · Биология #=12": places in the QS subject tables; subjects without a place are left out. */
export function SubjectPlaces({ id, subjects, locale, className = "" }: { id: string; subjects: SubjectId[]; locale: Locale; className?: string }) {
  const places = subjects.flatMap((s) => { const place = subjectPlace(id, s); return place ? [[s, place] as const] : []; });
  if (!subjects.length) return null;
  return (
    <p className={className}>
      {places.length
        ? places.map(([s, place], i) => <span key={s}>{i > 0 && " · "}{subjectName(s, locale)} <b className="text-pink">#{place.replace("=", "")}</b></span>)
        : <span className="text-muted">{locale === "ru" ? "Нет в предметном QS" : locale === "uz" ? "Fan boʻyicha QSda yoʻq" : "Not in the QS subject table"}</span>}
    </p>
  );
}

/** Why the top of a medicine or law list can be the wrong place to apply from school. */
export function AfterBachelorNote({ profile, locale, className = "" }: { profile: StudentProfile | null; locale: Locale; className?: string }) {
  const m = afterBachelor(profile);
  if (!m) return null;
  return (
    <p className={`text-xs font-semibold leading-snug text-warn ${className}`}>
      ● {locale === "ru" ? `${m.label.ru}: в США и Канаде на это обычно поступают после бакалавриата, поэтому сразу после школы смотри вузы других стран.`
        : locale === "uz" ? `${m.label.uz}: AQSH va Kanadada bunga odatda bakalavriatdan keyin kiriladi, shuning uchun maktabdan keyin boshqa mamlakatlar universitetlarini koʻr.`
        : `${m.label.en}: in the US and Canada you usually apply for this after a bachelor's degree, so look at other countries straight after school.`}
    </p>
  );
}

/** A starter list for the student's fields and scores: two dream, two target and two safety universities. */
export function UniSuggest({ profile, onAdd }: { profile: StudentProfile; onAdd: (add: StudentProfile["targets"]) => void }) {
  const { t, locale } = useApp();
  const picks = useMemo(() => suggestUnis(profile), [profile]);
  const subjects = subjectsOf(profile);
  const L = (ru: string, en: string, uz: string) => (locale === "ru" ? ru : locale === "uz" ? uz : en);
  if (!picks.length) return null;
  const add = (list: { uni: University; tier: (typeof TIERS)[number] }[]) => onAdd(list.map((x) => ({ universityId: x.uni.id, tier: x.tier })));
  return (
    <section className="overflow-hidden rounded-2xl border border-pink/40 bg-accent-soft/40 p-4 [--gut:1rem]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-display text-base font-bold"><Wand2 size={17} className="text-pink" /> {L("Подборка под тебя", "Picked for you", "Senga mos tanlov")}</h3>
        <button type="button" onClick={() => add(picks)} className="btn-primary !px-4 !py-2 text-sm">{L("Добавить все", "Add all", "Hammasini qoʻshish")} · {picks.length}</button>
      </div>
      <div className="mt-3 swipe gap-3 sm:grid sm:grid-cols-3">
        {TIERS.map((tier) => {
          const list = picks.filter((x) => x.tier === tier);
          return (
            <div key={tier} className="min-w-0">
              <p className="eyebrow">{t.onboarding.tiers[tier]}</p>
              {list.map((x) => (
                <button key={x.uni.id} type="button" onClick={() => add([x])} aria-label={`${L("Добавить", "Add", "Qoʻshish")}: ${short(x.uni.name)}`} className="mt-1.5 flex w-full items-center gap-2 rounded-xl border border-line bg-card px-3 py-2 text-left transition hover:border-pink">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold leading-tight">{short(x.uni.name)}</span>
                    <span className="mt-0.5 block text-xs text-muted">{countryName(x.uni.country, locale)}</span>
                    <SubjectPlaces id={x.uni.id} subjects={subjects} locale={locale} className="text-xs" />
                  </span>
                  <Plus size={16} className="shrink-0 text-pink" />
                </button>
              ))}
              {!list.length && <p className="mt-1.5 text-xs text-muted">{L("По твоим баллам пока никого", "None for your scores yet", "Ballaringga mosi hozircha yoʻq")}</p>}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs leading-snug text-muted">{L("Считаем по предметному рейтингу QS 2026, общему месту вуза и твоим баллам. Это ориентир, а не гарантия поступления. Проверь на сайте вуза, что там есть твоя программа.", "Based on the QS 2026 subject tables, the university's overall place and your scores. A guide, not a promise of admission. Check on the university site that it offers your programme.", "QS 2026 fan reytingi, universitetning umumiy oʻrni va ballaring boʻyicha. Bu yoʻl-yoʻriq, qabul kafolati emas. Universitet saytida dasturing borligini tekshir.")}</p>
    </section>
  );
}
