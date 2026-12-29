"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { homeName, isHomeCode } from "@/lib/countries";
import { FINAL_GRADES, gradYearOf, usualFinalGrade } from "@/lib/schoolYears";
import { useL } from "@/components/phone/parts";

/** Asks students whose profile is older than the question which grade is the last one at their school. Gone after the answer. */
export function SchoolYearCard({ className = "" }: { className?: string }) {
  const { profile, saveProfile, locale } = useApp();
  const L = useL();
  const [picked, setPicked] = useState<number | null>(null);
  if (!profile || profile.finalGrade || !isHomeCode(profile.country)) return null;
  const usual = usualFinalGrade(profile.country, profile.grade);
  const final = picked ?? usual;
  const year = gradYearOf({ ...profile, finalGrade: final });
  const home = homeName(profile.country, locale);
  return (
    <section className={`card border-pink/50 p-4 sm:p-6 ${className}`}>
      <h2 className="font-display text-xl font-bold">{L("Какой класс у тебя последний?", "Which grade is your last?", "Maktabing nechanchi sinf bilan tugaydi?")}</h2>
      <p className="mt-1 text-sm text-muted">{L(`Обычно в твоей стране (${home}) это ${usual}, но школы бывают разные. От ответа зависят все даты плана.`, `In your country (${home}) it is usually ${usual}, but schools differ. Every date in your plan depends on it.`, `Mamlakatingda (${home}) odatda ${usual}-sinf, lekin maktablar har xil. Rejadagi barcha sanalar shunga bogʻliq.`)}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {FINAL_GRADES.filter((g) => g >= profile.grade).map((g) => (
          <button key={g} type="button" aria-pressed={g === final} onClick={() => setPicked(g)} className={`min-h-11 rounded-full border px-5 py-2 text-sm font-bold transition ${g === final ? "border-pink bg-pink text-on-primary" : "border-line hover:border-pink/60"}`}>{L(`${g} класс`, `Grade ${g}`, `${g}-sinf`)}</button>
        ))}
      </div>
      <p className="mt-4 text-[15px] font-semibold">
        {L(`Сейчас ты в ${profile.grade} классе, значит заканчиваешь школу в ${year} году.`, `You are in grade ${profile.grade} now, so you finish school in ${year}.`, `Hozir ${profile.grade}-sinfdasan, demak maktabni ${year}-yilda bitirasan.`)}
        {year !== profile.graduationYear && <span className="text-muted"> {L(`Сейчас план построен на ${profile.graduationYear}.`, `Your plan is now built for ${profile.graduationYear}.`, `Hozir reja ${profile.graduationYear}-yilga tuzilgan.`)}</span>}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-primary !py-2.5 text-sm max-sm:w-full" onClick={() => saveProfile({ ...profile, finalGrade: final, graduationYear: year })}>{L("Построить план от этого", "Build the plan from this", "Rejani shunga moslash")}</button>
        <Link href="/onboarding" className="btn-ghost !py-2.5 text-sm max-sm:w-full">{L("Мой класс другой", "I'm in another grade", "Sinfim boshqa")}</Link>
      </div>
    </section>
  );
}
