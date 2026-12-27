"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  Bot, CloudOff, Flame, GraduationCap, LogIn, LogOut, LayoutDashboard, ListChecks, Map, MapPin, Menu, MessageCircle, PenLine, Scale, Settings, Sparkles, TrendingUp, User,
} from "lucide-react";
import { useApp, today } from "@/lib/store";
import { streak } from "@/lib/coach";
import { Footer } from "./Footer";
import { LandingHeader, LangButton, Logo } from "./Header";
import { FeedbackDialog, openFeedback } from "./Feedback";
import { LocaleScope } from "./LocaleScope";
import { Sheet } from "./Sheet";
import { Track } from "./Track";
import { ThemeSwitch } from "./Theme";
import { feedbackCopy } from "@/lib/i18n-feedback";
import { LOCALES, LOCALE_NAMES } from "@/lib/lang";
import { landingLocale } from "@/lib/locale-path";
import { PREVIEW } from "@/lib/site";

const NAV = [
  { href: "/dashboard", key: "overview", Icon: LayoutDashboard, group: 0 },
  { href: "/tasks", key: "tasks", Icon: ListChecks, group: 0 },
  { href: "/mentor", key: "mentor", Icon: Bot, group: 0 },
  { href: "/niche", key: "niche", Icon: Sparkles, group: 1 },
  { href: "/essay", key: "essay", Icon: PenLine, group: 1 },
  { href: "/events", key: "events", Icon: MapPin, group: 1 },
  { href: "/roadmap", key: "roadmap", Icon: Map, group: 2 },
  { href: "/progress", key: "progress", Icon: TrendingUp, group: 2 },
  { href: "/universities", key: "universities", Icon: GraduationCap, group: 2 },
  { href: "/compare", key: "compare", Icon: Scale, group: 2 },
  { href: "/onboarding", key: "profile", Icon: User, group: 3 },
  { href: "/settings", key: "settings", Icon: Settings, group: 3 },
] as const;
const MOBILE = ["/dashboard", "/tasks", "/niche", "/mentor"];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const lang = landingLocale(path);
  // The owner's page is not part of the student app.
  if (path === "/admin") return <main className="flex-1">{children}</main>;
  if (path === "/" || lang || path.startsWith("/legal")) {
    return (
      <LocaleScope locale={lang}>
        <LandingHeader />
        <main className="flex-1">{children}</main>
        <Footer />
        <FeedbackDialog />
        <Track />
      </LocaleScope>
    );
  }
  return (
    <>
      <AppFrame>{children}</AppFrame>
      <FeedbackDialog />
      <Track />
    </>
  );
}

function AppFrame({ children }: { children: ReactNode }) {
  const { t, locale, setLocale, extra, compare, isDemo, profile, ready, user, authReady, hasServer, signOut, syncState } = useApp();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const [leaveFailed, setLeaveFailed] = useState(false);
  const leave = async () => { const ok = await signOut(); setLeaveFailed(!ok); return ok; };
  const S = t.shell;
  const W = {
    ru: { signIn: "Войти", signInLong: "Войти или создать аккаунт", signOut: "Выйти", close: "Закрыть", offline: "Нет связи, попробуй ещё раз" },
    en: { signIn: "Sign in", signInLong: "Sign in or create account", signOut: "Sign out", close: "Close", offline: "No connection, try again" },
    uz: { signIn: "Kirish", signInLong: "Kirish yoki hisob yaratish", signOut: "Chiqish", close: "Yopish", offline: "Aloqa yoʻq, qayta urinib koʻr" },
  }[locale];
  /** Filling in the profile: nothing on screen but the form. */
  const focused = path === "/onboarding";
  /** The mentor chat fills the screen between the bars, only the messages scroll. */
  const chat = path === "/mentor";
  const days = ready ? streak(extra.tasksDone, today()) : 0;
  const active = (href: string) => path === href || path.startsWith(`${href}/`);
  const inMore = NAV.some((n) => !MOBILE.includes(n.href) && active(n.href));

  const items = () =>
    NAV.map(({ href, key, Icon, group }, i) => (
      <div key={href}>
      {i > 0 && NAV[i - 1].group !== group && <div className="mx-3 my-1.5 h-px bg-line" />}
      <Link
        href={href}
        className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-semibold transition ${active(href) ? "text-ink" : "text-muted hover:text-ink"}`}
      >
        {active(href) && <motion.span layoutId="nav-d" className="absolute inset-0 rounded-xl bg-soft" transition={{ type: "spring", bounce: 0.15, duration: 0.45 }} />}
        {active(href) && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-pink" />}
        <Icon size={18} strokeWidth={2.2} className={`relative ${active(href) ? "text-pink" : ""}`} />
        <span className="relative">{S[key]}</span>
        {key === "compare" && compare.length > 0 && <span className="relative ml-auto rounded-full bg-lilac px-2 text-xs font-bold text-on-primary">{compare.length}</span>}
        {key === "niche" && <span className="relative ml-auto rounded-full bg-pink/15 px-2 text-[10px] font-bold uppercase tracking-wider text-pink">new</span>}
      </Link>
      </div>
    ));

  const side = (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="flex items-center justify-between px-2 pt-1">
        <Logo />
      </div>
      <nav className="no-scrollbar flex min-h-0 flex-col gap-0.5 overflow-y-auto">{items()}</nav>
      <div className="mt-auto space-y-3">
        {authReady && (user || hasServer || PREVIEW) && (user ? (
          <div className="flex items-center gap-3 rounded-2xl border border-line p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lilac font-display text-sm font-bold text-on-primary">{(user.name || user.email).slice(0, 1).toUpperCase()}</span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-bold">{user.name || user.email}</p>
              <p className="flex items-center gap-1 truncate text-xs text-muted">{syncState === "error" ? <><CloudOff size={12} /> {locale === "ru" ? "не сохранено, повторю" : locale === "uz" ? "saqlanmadi, qayta urinyapman" : "not saved, retrying"}</> : syncState === "saving" ? (locale === "ru" ? "сохраняю…" : locale === "uz" ? "saqlanmoqda…" : "saving…") : (locale === "ru" ? "всё сохранено" : locale === "uz" ? "hammasi saqlandi" : "all saved")}</p>
            </div>
            <button onClick={() => void leave()} title={leaveFailed ? W.offline : undefined} aria-label={locale === "ru" ? "Выйти" : locale === "uz" ? "Chiqish" : "Sign out"} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-soft hover:text-ink"><LogOut size={16} /></button>
          </div>
        ) : (
          <Link href="/login" className="flex items-center gap-3 rounded-2xl border border-pink/40 bg-accent-soft/40 p-3 text-sm font-bold">
            <LogIn size={18} className="text-pink" />
            <span>{locale === "ru" ? "Войти или создать аккаунт" : locale === "uz" ? "Kirish yoki hisob yaratish" : "Sign in or create account"}</span>
          </Link>
        ))}
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-soft/50 p-3">
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${days ? "bg-pink text-on-primary" : "bg-soft text-muted"}`}><Flame size={20} /></span>
          <div className="leading-tight">
            <p className="font-display text-lg font-bold">{days}</p>
            <p className="text-xs text-muted">{S.streak}</p>
          </div>
        </div>
        {(hasServer || PREVIEW) && <button onClick={openFeedback} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-muted transition hover:text-ink"><MessageCircle size={16} /> {feedbackCopy(locale).open}</button>}
        <ThemeSwitch locale={locale} />
        <div className="flex rounded-full border border-line p-1 text-xs font-bold">
          {LOCALES.map((l) => (
            <button key={l} onClick={() => setLocale(l)} className={`flex-1 rounded-full py-1.5 uppercase transition ${locale === l ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}>{l}</button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`flex min-h-dvh ${chat ? "h-dvh" : ""}`}>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-line bg-paper/80 lg:block">{side}</aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-line bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl lg:hidden">
          <div className="flex h-14 items-center gap-2 px-4">
            <Logo />
            <span className="ml-auto" />
            {days > 0 && <Link href="/progress" aria-label={`${days} ${S.streak}`} className="flex h-9 items-center gap-1 rounded-full bg-accent-soft px-3 text-sm font-bold text-pink"><Flame size={15} /> {days}</Link>}
            <LangButton locale={locale} setLocale={setLocale} />
            {authReady && (hasServer || PREVIEW) && !user && path !== "/login" && <Link href="/login" className="flex h-9 items-center whitespace-nowrap rounded-full bg-pink px-3.5 text-sm font-bold text-on-primary">{W.signIn}</Link>}
            {user && <Link href="/settings" aria-label={S.settings} className="grid h-9 w-9 place-items-center rounded-full bg-lilac font-display text-sm font-bold text-on-primary">{(user.name || user.email).slice(0, 1).toUpperCase()}</Link>}
          </div>
        </header>

        {isDemo && profile && !focused && (
          <div className="flex items-center gap-x-3 border-b border-line bg-accent-soft/60 px-[var(--gut)] py-2 text-sm">
            <span className="rounded-full bg-lilac px-2 py-0.5 text-xs font-bold text-on-primary">{S.demoBadge}</span>
            <span className="hidden text-ink/80 md:inline">{S.demoNote}</span>
            <Link href="/onboarding" className="ml-auto py-1 font-bold text-pink hover:underline md:ml-0">{S.demoCta} →</Link>
          </div>
        )}

        <main className={`flex-1 ${chat ? "min-h-0 overflow-y-auto max-lg:pb-[var(--tabbar)]" : ""}`}>{children}</main>
        <div className={`${focused ? "" : "pb-[var(--tabbar)]"} ${chat ? "hidden" : ""}`}><Footer compact /></div>
      </div>

      {/* phone and tablet tab bar: hidden while the student fills in the profile, which has its own buttons */}
      {!focused && (
        <nav aria-label={S.more} className="tabbar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex h-[3.75rem] max-w-lg items-stretch px-1">
            {NAV.filter((n) => MOBILE.includes(n.href)).map(({ href, key, Icon }) => (
              <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${active(href) ? "text-pink" : "text-muted"}`}>
                <span className={`grid h-7 w-12 place-items-center rounded-full transition-colors ${active(href) ? "bg-accent-soft" : ""}`}><Icon size={20} /></span>
                <span className="max-w-full truncate px-0.5">{S[key]}</span>
              </Link>
            ))}
            <button onClick={() => setOpen(true)} aria-haspopup="dialog" className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-bold ${inMore ? "text-pink" : "text-muted"}`}>
              <span className={`grid h-7 w-12 place-items-center rounded-full ${inMore ? "bg-accent-soft" : ""}`}><Menu size={20} /></span>
              {S.more}
            </button>
          </div>
        </nav>
      )}

      <Sheet open={open} onClose={close} title={S.more} closeLabel={W.close}>
        <nav className="grid grid-cols-3 gap-2">
          {NAV.filter((n) => !MOBILE.includes(n.href)).map(({ href, key, Icon }) => (
            <Link key={href} href={href} onClick={close} className={`relative flex min-w-0 flex-col items-center gap-2 rounded-2xl border px-1 py-3.5 text-center text-xs font-bold ${active(href) ? "border-pink/50 bg-accent-soft text-pink" : "border-line bg-soft/50"}`}>
              <Icon size={22} className={active(href) ? "" : "text-lilac"} />
              <span className="max-w-full truncate">{S[key]}</span>
              {key === "compare" && compare.length > 0 && <span className="absolute right-2 top-2 rounded-full bg-lilac px-1.5 text-[11px] text-on-primary">{compare.length}</span>}
            </Link>
          ))}
        </nav>
        <div className="mt-3 flex rounded-full border border-line p-1 text-sm font-bold" role="group" aria-label="Language">
          {LOCALES.map((l) => (
            <button key={l} onClick={() => setLocale(l)} aria-pressed={locale === l} className={`h-9 flex-1 rounded-full transition ${locale === l ? "bg-ink text-paper" : "text-muted"}`}>{LOCALE_NAMES[l]}</button>
          ))}
        </div>
        <ThemeSwitch locale={locale} className="mt-3 text-sm [&>button]:h-9" />
        <div className="mt-3 divide-y divide-line rounded-2xl border border-line text-[15px] font-semibold">
          {(hasServer || PREVIEW) && <button onClick={() => { close(); openFeedback(); }} className="flex w-full items-center gap-3 px-4 py-3.5 text-left"><MessageCircle size={18} className="text-pink" /> {feedbackCopy(locale).open}</button>}
          {authReady && (hasServer || PREVIEW) && (user
            ? <button onClick={() => void leave().then((ok) => { if (ok) close(); })} className="flex w-full items-center gap-3 px-4 py-3.5 text-left"><LogOut size={18} className="shrink-0 text-muted" /> {leaveFailed ? W.offline : W.signOut} <span className="ml-auto truncate text-sm font-medium text-muted">{user.name || user.email}</span></button>
            : <Link href="/login" onClick={close} className="flex items-center gap-3 px-4 py-3.5"><LogIn size={18} className="text-pink" /> {W.signInLong}</Link>)}
        </div>
      </Sheet>
    </div>
  );
}
