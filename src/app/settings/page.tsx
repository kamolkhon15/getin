"use client";

import { LOCALES, LOCALE_NAMES, uzOn } from "@/lib/lang";
import { useState } from "react";
import Link from "next/link";
import { Copy, Download, Trash2, Upload } from "lucide-react";
import { errorText } from "@/lib/authErrors";
import { PREVIEW } from "@/lib/site";
import { useApp, emptyProfile } from "@/lib/store";
import { Page, PageHead } from "@/components/kit";
import { ThemeCard } from "@/components/Theme";
import { ReminderCard } from "@/components/Reminders";

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center justify-between gap-4 py-3 text-left">
      <span className="font-semibold">{label}</span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-pink" : "bg-soft"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-paper transition-all ${on ? "left-6" : "left-1"}`} />
      </span>
    </button>
  );
}

export default function SettingsPage() {
  const { t, locale, setLocale, extra, setSettings, profile, saveProfile, exportData, importData, resetAll, loadDemo, ready, isDemo, user } = useApp();
  const S = t.settings;
  const [msg, setMsg] = useState("");
  const [paste, setPaste] = useState("");
  const [confirm, setConfirm] = useState(false);
  if (!ready) return null;
  const p = profile ?? emptyProfile();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exportData());
      setMsg(S.copied);
    } catch {
      setPaste(exportData());
      setMsg(locale === "ru" ? "Скопируй текст из поля ниже" : locale === "uz" ? "Quyidagi maydondan matnni nusxalab ol" : "Copy the text from the box below");
    }
  };

  return (
    <Page>
      <PageHead title={S.title} />
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="card p-4 sm:p-6">
          <h2 className="eyebrow">{S.language}</h2>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {LOCALES.map((k) => [k, LOCALE_NAMES[k]] as const).map(([k, v]) => (
              <button key={k} onClick={() => setLocale(k)} className={`min-w-0 rounded-2xl border px-2 py-3 text-center text-sm font-bold sm:p-4 sm:text-left sm:text-base transition ${locale === k ? "border-pink bg-accent-soft" : "border-line hover:border-ink/30"}`}>
                <span className="eyebrow block">{k}</span>{v}
              </button>
            ))}
          </div>
        </section>
        <ThemeCard locale={locale} />
        <section className="card p-4 sm:p-6">
          <h2 className="eyebrow">{S.notif}</h2>
          <div className="mt-2 divide-y divide-line">
            <Switch on={extra.settings.reminder} onChange={(v) => setSettings({ reminder: v })} label={S.reminder} />
            <Switch on={extra.settings.weekly} onChange={(v) => setSettings({ weekly: v })} label={S.weekly} />
          </div>
        </section>
        <section className="card p-4 sm:p-6">
          <h2 className="eyebrow">{S.study}</h2>
          <div className="mt-4 flex items-center gap-4">
            <input type="range" min={2} max={30} value={p.hoursPerWeek} onChange={(e) => saveProfile({ ...p, hoursPerWeek: Number(e.target.value) })} className="flex-1 accent-[var(--pink-line)]" aria-label={S.study} />
            <span className="min-w-20 shrink-0 whitespace-nowrap text-right font-display text-2xl font-bold">{p.hoursPerWeek}<span className="ml-1 font-sans text-sm text-muted">{S.hours}</span></span>
          </div>
          <p className="mt-2 text-sm text-muted">{locale === "ru" ? `≈ ${Math.round((p.hoursPerWeek * 60) / 7)} мин в день на задачи` : locale === "uz" ? `≈ kuniga ${Math.round((p.hoursPerWeek * 60) / 7)} daqiqa` : `≈ ${Math.round((p.hoursPerWeek * 60) / 7)} min a day of tasks`}</p>
        </section>
        <section className="card p-4 sm:p-6">
          <h2 className="eyebrow">{S.data}</h2>
          <p className="mt-3 text-sm text-muted">{user ? (locale === "ru" ? "Всё хранится в твоём аккаунте и копируется в этот браузер. Можно сохранить копию себе." : locale === "uz" ? "Hammasi hisobingda saqlanadi va shu brauzerga nusxalanadi. Oʻzingga nusxa olib qoʻyishing mumkin." : "Everything is stored in your account and copied to this browser. You can keep your own copy too.") : S.dataNote}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={copy} className="btn-ghost !py-2 text-sm"><Copy size={16} /> {S.copy}</button>
            {!user && (!profile || isDemo) && <button onClick={loadDemo} className="btn-ghost !py-2 text-sm">{S.demo}</button>}
            <button onClick={() => (confirm ? (resetAll(), setConfirm(false), setMsg("")) : setConfirm(true))} onBlur={() => setConfirm(false)} className={`btn !py-2 text-sm ${confirm ? "bg-bad text-paper" : "text-bad"}`}>{confirm ? S.resetConfirm : S.reset}</button>
          </div>
          <textarea value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={S.importPh} rows={3} className="input mt-4 font-mono text-xs" />
          <div className="mt-2 flex items-center gap-3">
            <button onClick={() => setMsg(importData(paste) ? S.imported : S.importErr)} disabled={!paste.trim()} className="btn-primary !py-2 text-sm disabled:opacity-40"><Upload size={16} /> {S.importBtn}</button>
            {msg && <span className="text-sm font-semibold text-mint">{msg}</span>}
          </div>
        </section>
        <ReminderCard />
        <AccountCard />
      </div>
    </Page>
  );
}

/** Changes the password; other devices are signed out. */
function PasswordForm() {
  const { locale, user, passwordSet } = useApp();
  const hasPw = user?.hasPassword !== false;
  const ru = locale === "ru";
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await fetch("/api/auth/password", { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ current, next }) }).catch(() => null);
    setBusy(false);
    if (r?.ok) {
      setMsg({ ok: true, text: ru ? "Пароль изменён. На других устройствах нужно войти заново." : uzOn() ? "Parol oʻzgardi. Boshqa qurilmalarda qaytadan kirish kerak." : "Password changed. Other devices need to sign in again." });
      passwordSet();
      setCurrent(""); setNext(""); setOpen(false);
    } else {
      const code = (await r?.json().catch(() => null))?.error;
      setMsg({ ok: false, text: code === "bad_credentials" ? (ru ? "Текущий пароль неверный." : uzOn() ? "Joriy parol notoʻgʻri." : "The current password is wrong.") : errorText(code, locale) });
    }
  };
  return (
    <div className="mt-4 text-sm">
      <button onClick={() => { setOpen(!open); setMsg(null); }} aria-expanded={open} className="font-bold text-pink hover:underline">{hasPw ? (ru ? "Сменить пароль" : uzOn() ? "Parolni oʻzgartirish" : "Change password") : (ru ? "Задать пароль" : uzOn() ? "Parol oʻrnatish" : "Set a password")}</button>
      {open && (
        <form onSubmit={submit} className="mt-3 space-y-3 rounded-2xl border border-line p-4">
          <input type="email" value={user?.email ?? ""} autoComplete="username" readOnly hidden />
          {hasPw && <label className="block"><span className="label">{ru ? "Текущий пароль" : uzOn() ? "Joriy parol" : "Current password"}</span>
            <input type="password" className="input" required value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" /></label>}
          <label className="block"><span className="label">{ru ? "Новый пароль, минимум 8 символов" : uzOn() ? "Yangi parol, kamida 8 ta belgi" : "New password, at least 8 characters"}</span>
            <input type="password" className="input" required minLength={8} maxLength={200} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /></label>
          <button disabled={busy} className="btn-primary !py-2 text-sm disabled:opacity-50">{ru ? "Сохранить" : uzOn() ? "Saqlash" : "Save"}</button>
        </form>
      )}
      {msg && <p role="status" className={`mt-2 font-semibold ${msg.ok ? "text-mint" : "text-bad"}`}>{msg.text}</p>}
    </div>
  );
}

/** Account: download everything we store, or delete the account for good. */
function AccountCard() {
  const { locale, user, signOut, clearAccount, hasServer } = useApp();
  const ru = locale === "ru";
  const [pw, setPw] = useState("");
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  if (!user) {
    if (msg) return <section className="card p-6"><p role="status" className="font-semibold text-mint">{msg}</p></section>;
    if (!hasServer && !PREVIEW) return null;
    return (
      <section className="card p-4 sm:p-6">
        <h2 className="eyebrow">{ru ? "Аккаунт" : uzOn() ? "Hisob" : "Account"}</h2>
        <p className="mt-3 text-sm text-muted">{ru ? "Сейчас всё хранится только в этом браузере. С аккаунтом прогресс сохраняется на сервере, а ИИ-ментор запоминает тебя." : uzOn() ? "Hozir hamma narsa faqat shu brauzerda turibdi. Hisob bilan natijalar serverda saqlanadi, AI mentor esa seni eslab qoladi." : "Right now everything lives in this browser only. With an account progress is saved on the server and the AI mentor remembers you."}</p>
        <Link href="/login?next=/settings" className="btn-primary mt-4 !py-2 text-sm">{ru ? "Войти или создать аккаунт" : uzOn() ? "Kirish yoki hisob yaratish" : "Sign in or create an account"}</Link>
      </section>
    );
  }
  const hasPw = user.hasPassword !== false;
  const del = async () => {
    const r = await fetch("/api/account", { method: "DELETE", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify(hasPw ? { password: pw } : { email: pw }) }).catch(() => null);
    if (r?.ok) { clearAccount(); setMsg(ru ? "Аккаунт и все данные удалены." : uzOn() ? "Hisob va barcha maʼlumotlar oʻchirildi." : "Account and all data deleted."); }
    else setMsg(errorText((await r?.json().catch(() => null))?.error, locale));
  };
  return (
    <section className="card p-4 sm:p-6">
      <h2 className="eyebrow">{ru ? "Аккаунт" : uzOn() ? "Hisob" : "Account"}</h2>
      <p className="mt-3 font-bold">{user.name || user.email}</p>
      <p className="text-sm text-muted">{user.email}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href="/api/account" className="btn-ghost !py-2 text-sm"><Download size={16} /> {ru ? "Скачать все мои данные" : uzOn() ? "Barcha maʼlumotlarimni yuklab olish" : "Download all my data"}</a>
        <button onClick={() => void signOut().then((ok) => { if (!ok) setMsg(errorText("network", locale)); })} className="btn-ghost !py-2 text-sm">{ru ? "Выйти" : uzOn() ? "Chiqish" : "Sign out"}</button>
        <button onClick={() => setOpen(!open)} className="btn !py-2 text-sm text-bad"><Trash2 size={16} /> {ru ? "Удалить аккаунт" : uzOn() ? "Hisobni oʻchirish" : "Delete account"}</button>
      </div>
      <PasswordForm />
      {open && (
        <div className="mt-4 space-y-2 rounded-2xl border border-bad/40 p-4 text-sm">
          <p>{ru ? "Удалятся профиль, план, эссе, чат и память ментора. Это нельзя отменить. Введи пароль для подтверждения." : uzOn() ? "Profiling, rejang, esselaring, suhbat va mentor xotirasi oʻchiriladi. Buni qaytarib boʻlmaydi. Tasdiqlash uchun parolingni kirit." : "Your profile, plan, essays, chat and mentor memory will be deleted. This can't be undone. Enter your password to confirm."}</p>
          {!hasPw && <p className="font-semibold">{ru ? `Вместо пароля введи свой email: ${user.email}` : uzOn() ? `Parol oʻrniga emailingni kirit: ${user.email}` : `Instead of a password, type your email: ${user.email}`}</p>}
          <input type={hasPw ? "password" : "email"} className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
          <button onClick={() => void del()} disabled={!pw} className="btn !py-2 text-sm bg-bad text-paper disabled:opacity-40">{ru ? "Удалить навсегда" : uzOn() ? "Butunlay oʻchirish" : "Delete forever"}</button>
        </div>
      )}
      {msg && <p className="mt-2 text-sm font-semibold text-mint">{msg}</p>}
    </section>
  );
}
