"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { BAR_COLOR, type Theme } from "@/lib/theme";
import { setTheme, useTheme } from "@/lib/useTheme";
import type { Locale } from "@/lib/types";

export const THEME_COPY: Record<Locale, Record<Theme | "title", string>> = {
  ru: { title: "Тема", light: "Светлая", dark: "Тёмная" },
  en: { title: "Theme", light: "Light", dark: "Dark" },
  uz: { title: "Mavzu", light: "Yorugʻ", dark: "Qorongʻi" },
};
const OPTIONS = [["light", Sun], ["dark", Moon]] as const;

/** Keeps the browser bar the same color as the page. */
export function ThemeBar() {
  const theme = useTheme();
  const path = usePathname();
  useEffect(() => {
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", BAR_COLOR[theme]));
  }, [theme, path]);
  return null;
}

/** Round button for the top bars: shows the theme it switches to. */
export function ThemeButton({ locale }: { locale: Locale }) {
  const next: Theme = useTheme() === "dark" ? "light" : "dark";
  const Icon = next === "light" ? Sun : Moon;
  const label = `${THEME_COPY[locale].title}: ${THEME_COPY[locale][next].toLowerCase()}`;
  return <button onClick={() => setTheme(next)} aria-label={label} title={label} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:text-ink"><Icon size={16} /></button>;
}

/** Light / dark switch with words, for the sidebar and the phone menu. */
export function ThemeSwitch({ locale, className = "text-xs" }: { locale: Locale; className?: string }) {
  const theme = useTheme();
  const T = THEME_COPY[locale];
  return (
    <div role="group" aria-label={T.title} className={`flex rounded-full border border-line p-1 font-bold ${className}`}>
      {OPTIONS.map(([k, Icon]) => (
        <button key={k} onClick={() => setTheme(k)} aria-pressed={theme === k} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 transition ${theme === k ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}><Icon size={14} /> {T[k]}</button>
      ))}
    </div>
  );
}

/** Theme card on the settings page, next to the language card. */
export function ThemeCard({ locale }: { locale: Locale }) {
  const theme = useTheme();
  const T = THEME_COPY[locale];
  return (
    <section className="card p-4 sm:p-6">
      <h2 className="eyebrow">{T.title}</h2>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {OPTIONS.map(([k, Icon]) => (
          <button key={k} onClick={() => setTheme(k)} aria-pressed={theme === k} className={`flex min-w-0 items-center justify-center gap-2.5 rounded-2xl border px-2 py-3 text-sm font-bold transition sm:justify-start sm:p-4 sm:text-base ${theme === k ? "border-pink bg-accent-soft" : "border-line hover:border-ink/30"}`}>
            <Icon size={20} className={theme === k ? "text-pink" : "text-muted"} /> {T[k]}
          </button>
        ))}
      </div>
    </section>
  );
}
