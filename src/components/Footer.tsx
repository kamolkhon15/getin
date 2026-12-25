"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useApp } from "@/lib/store";
import { feedbackCopy } from "@/lib/i18n-feedback";
import { PREVIEW } from "@/lib/site";
import type { Locale } from "@/lib/types";
import { openFeedback } from "./Feedback";
import { Logo } from "./Header";

function LegalLinks({ locale, feedback }: { locale: Locale; feedback: boolean }) {
  const ru = locale === "ru";
  const uz = locale === "uz";
  return (
    <span className="flex flex-wrap gap-x-4 [&>*]:py-1.5">
      <Link href="/legal/offer" className="hover:text-ink">{ru ? "Оферта" : uz ? "Shartlar" : "Terms"}</Link>
      <Link href="/legal/privacy" className="hover:text-ink">{ru ? "Конфиденциальность" : uz ? "Maxfiylik" : "Privacy"}</Link>
      <Link href="/legal/consent" className="hover:text-ink">{ru ? "Согласие на обработку данных" : uz ? "Maʼlumotlarga rozilik" : "Data consent"}</Link>
      {feedback && <button onClick={openFeedback} className="font-semibold text-ink/80 hover:text-pink">{feedbackCopy(locale).open}</button>}
    </span>
  );
}

export function Footer({ compact = false }: { compact?: boolean }) {
  const { t, locale, hasServer } = useApp();
  const F = feedbackCopy(locale);
  const ru = locale === "ru";
  const uz = locale === "uz";
  if (compact)
    return (
      <footer className="flex flex-wrap gap-x-6 gap-y-2 px-[var(--gut)] py-6 text-xs text-muted">
        <span>{t.footer}</span>
        <LegalLinks locale={locale} feedback={hasServer || PREVIEW} />
      </footer>
    );
  return (
    <footer className="border-t border-line">
      {(hasServer || PREVIEW) && (
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-6 text-sm sm:px-5">
          <MessageCircle size={18} className="shrink-0 text-pink" />
          <p className="min-w-0 flex-1 text-muted sm:flex-none">{F.strip}</p>
          <button onClick={openFeedback} className="chip shrink-0 font-bold">{F.open}</button>
        </div>
      )}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-4 px-4 py-8 text-sm sm:px-5 sm:py-10">
        <Logo />
        <nav className="flex flex-wrap gap-x-5 font-semibold text-muted [&>a]:py-2">
          <Link href="/universities" className="hover:text-ink">{t.shell.universities}</Link>
          <Link href="/dashboard" className="hover:text-ink">{t.shell.overview}</Link>
          <Link href="/tasks" className="hover:text-ink">{t.shell.tasks}</Link>
          <Link href="/mentor" className="hover:text-ink">{t.shell.mentor}</Link>
          <Link href="/compare" className="hover:text-ink">{t.shell.compare}</Link>
          <Link href="/settings" className="hover:text-ink">{t.shell.settings}</Link>
        </nav>
        <p className="w-full text-xs text-muted md:ml-auto md:w-auto">{t.footer}</p>
        <div className="flex w-full flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs text-muted">
          <span>© 2026 Getin. {ru ? "Все права защищены." : uz ? "Barcha huquqlar himoyalangan." : "All rights reserved."}</span>
          <LegalLinks locale={locale} feedback={false} />
        </div>
      </div>
    </footer>
  );
}
