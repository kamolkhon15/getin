"use client";

import Link from "next/link";
import { useApp } from "@/lib/store";
import { photo } from "@/lib/photos";

/** Shown on "My plan" pages before there is a profile or a university list. */
export function PlanEmpty({ text, noUnis = false }: { text: string; noUnis?: boolean }) {
  const { t, locale, loadDemo } = useApp();
  return (
    <div className="mx-auto max-w-5xl px-[var(--gut)] py-6 sm:py-10">
      <div className="grid overflow-hidden rounded-[32px] border border-line bg-card md:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo("students-5")} alt="" className="h-44 w-full sm:h-56 object-cover md:h-full" />
        <div className="p-5 sm:p-10">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{t.dashboard.title}</h1>
          <p className="mt-3 text-muted sm:text-lg">{text}</p>
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
            <Link href={noUnis ? "/universities" : "/onboarding"} className="btn-primary">{noUnis ? t.nav.universities : t.dashboard.fill} →</Link>
            <button onClick={loadDemo} className="btn-ghost">{locale === "ru" ? "Показать пример" : locale === "uz" ? "Namunani koʻrsatish" : "Show an example"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
