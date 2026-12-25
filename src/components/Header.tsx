"use client";

import Link from "next/link";
import { useApp } from "@/lib/store";
import { GetbotHead } from "./Getbot";
import { ThemeButton } from "./Theme";
import { LOCALES, LOCALE_NAMES, nextLocale } from "@/lib/lang";
import type { Locale } from "@/lib/types";

/** Compact RU / EN / UZ switch for the top bars. */
export function LangSwitch({ locale, setLocale }: { locale: Locale; setLocale: (l: Locale) => void }) {
  return (
    <div role="group" aria-label="Language" className="flex h-9 items-center rounded-full border border-line p-0.5 text-xs font-bold uppercase">
      {LOCALES.map((l) => (
        <button key={l} onClick={() => setLocale(l)} title={LOCALE_NAMES[l]} aria-pressed={locale === l}
          className={`h-full rounded-full px-2 transition sm:px-2.5 ${locale === l ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}>{l}</button>
      ))}
    </div>
  );
}

/** One small button that steps through the languages, for the phone top bar inside the app. */
export function LangButton({ locale, setLocale }: { locale: Locale; setLocale: (l: Locale) => void }) {
  const next = nextLocale(locale);
  return <button onClick={() => setLocale(next)} aria-label={`${LOCALE_NAMES[locale]} → ${LOCALE_NAMES[next]}`} className="h-9 min-w-10 rounded-full border border-line px-2.5 text-xs font-bold uppercase text-muted">{locale}</button>;
}

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2 sm:gap-2.5">
      <GetbotHead size={36} className="transition-transform group-hover:-rotate-6" />
      <span className="font-display text-lg font-bold tracking-tight max-[21.5rem]:sr-only">getin</span>
    </Link>
  );
}

/** Header of the public landing page. The app itself uses the sidebar in Shell. */
export function LandingHeader() {
  const { t, locale, setLocale, profile, user, authReady } = useApp();
  return (
    <header className="sticky top-0 z-30 bg-paper/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 max-[21.5rem]:gap-1 sm:h-16 sm:gap-6 sm:px-5">
        <Logo />
        <nav className="hidden gap-6 text-sm font-semibold text-muted md:flex">
          <Link href="/universities" className="hover:text-ink">{t.shell.universities}</Link>
          <Link href="/tasks" className="hover:text-ink">{t.shell.tasks}</Link>
          <Link href="/mentor" className="hover:text-ink">{t.shell.mentor}</Link>
          <Link href="/progress" className="hover:text-ink">{t.shell.progress}</Link>
        </nav>
        <div className="ml-auto flex items-center gap-1.5 max-[21.5rem]:gap-0.5 sm:gap-2">
          <ThemeButton locale={locale} />
          <span className="hidden sm:block"><LangSwitch locale={locale} setLocale={setLocale} /></span>
          <span className="sm:hidden"><LangButton locale={locale} setLocale={setLocale} /></span>
          {!(authReady && user) && <Link href="/login" className="whitespace-nowrap px-2 py-2 text-sm font-bold hover:text-pink">{{ ru: "Войти", en: "Sign in", uz: "Kirish" }[locale]}</Link>}
          <Link href={profile ? "/dashboard" : "/onboarding"} className="btn-primary whitespace-nowrap !px-3.5 !py-2 text-sm sm:!px-4">
            {profile ? <><span className="hidden sm:inline">{t.shell.openApp}</span><span className="sm:hidden">{t.shell.overview}</span></> : t.nav.start}
          </Link>
        </div>
      </div>
    </header>
  );
}
