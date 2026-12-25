"use client";

import { getCurrentLocale, uzOn } from "@/lib/lang";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogIn, Mail, UserPlus } from "lucide-react";
import { useApp } from "@/lib/store";
import { errorText } from "@/lib/authErrors";
import { LEGAL_VERSION, readConsent, saveConsent } from "@/lib/legal";
import { Page } from "@/components/kit";

/** Google's own four-colour mark, as their sign-in rules require. */
const GoogleMark = () => (
  <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
);

export default function LoginPage() {
  const { locale, signIn, signUp, resetPassword, user, signOut, authReady, profile, isDemo, hasServer, googleOn } = useApp();
  const ru = locale === "ru";
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up" | "forgot" | "reset" | "google">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [minor, setMinor] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    // ?mode=up opens registration, ?reset=... comes from the password email.
    const q = new URLSearchParams(window.location.search);
    const c = readConsent();
    /* eslint-disable react-hooks/set-state-in-effect */
    if (q.get("reset")) setMode("reset");
    else if (q.get("mode") === "up") setMode("up");
    const g = q.get("google");
    if (g === "terms") setMode("google");
    if (g === "error" || g === "off") setErr(errorText("google_error", getCurrentLocale()));
    if (c) { setAgreed(true); setMinor(c.minor); }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const next = useCallback(() => {
    const n = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("next") : null;
    return n && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
  }, []);

  // Back from Google and signed in: go on to where the student was heading.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (!authReady || !user || q.get("google") !== "ok") return;
    router.replace(!profile || isDemo ? "/onboarding" : next());
  }, [authReady, user, profile, isDemo, router, next]);

  const google = () => {
    if (mode === "up" && !agreed) { setErr(errorText("terms_required", locale)); return; }
    setBusy(true);
    if (mode === "up") saveConsent(minor);
    const n = new URLSearchParams(window.location.search).get("next");
    // An API route that redirects to Google, not a page: it needs a full navigation.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/api/auth/google?${new URLSearchParams({ locale, ...(n ? { next: n } : {}), ...(mode === "up" ? { accepted: "1", minor: minor ? "1" : "0", version: LEGAL_VERSION } : {}) })}`);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr(null);
    const q = new URLSearchParams(window.location.search);
    if (mode === "forgot") {
      const r = await fetch("/api/auth/forgot", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, locale }) }).catch(() => null);
      setBusy(false);
      if (r?.ok) setSent(true);
      else setErr(errorText((await r?.json().catch(() => null))?.error, locale));
      return;
    }
    if (mode === "google") {
      const r = await fetch("/api/auth/google/finish", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ acceptTerms: agreed, minor, legalVersion: LEGAL_VERSION }) }).catch(() => null);
      if (r?.ok) { saveConsent(minor); q.set("google", "ok"); window.location.replace(`/login?${q}`); return; }
      setBusy(false);
      setErr(errorText((await r?.json().catch(() => null))?.error, locale));
      if (r) setMode("in");
      return;
    }
    const code = mode === "in" ? await signIn(email, password)
      : mode === "reset" ? await resetPassword(q.get("reset") ?? "", password)
      : await signUp(email, password, name.trim() || (isDemo ? "" : profile?.name ?? ""), { accepted: agreed, minor, version: LEGAL_VERSION });
    setBusy(false);
    if (code) { setErr(errorText(code, locale)); return; }
    if (mode === "up") saveConsent(minor);
    // A brand-new account with nothing filled in yet starts at the profile questions, not an empty dashboard.
    const n = q.get("next");
    router.push(mode === "up" && (!profile || isDemo) && !n ? "/onboarding" : next());
  };

  // Static demo (the claude.ai preview) or a deploy without a database: say so plainly instead of a form that can't work.
  if (authReady && !user && !hasServer) {
    return (
      <Page>
        <section className="card mx-auto mt-10 max-w-md p-8 text-center">
          <p className="eyebrow">{ru ? "Аккаунт" : uzOn() ? "Hisob" : "Account"}</p>
          <h1 className="mt-2 font-display text-2xl font-bold">{ru ? "Это демо-версия" : uzOn() ? "Bu demo versiya" : "This is the demo version"}</h1>
          <p className="mt-3 text-sm text-muted">{ru ? "Аккаунты работают на опубликованном сайте Getin. Здесь регистрация не нужна: всё, что ты заполняешь, уже сохраняется в этом браузере." : uzOn() ? "Hisoblar Getinning asosiy saytida ishlaydi. Bu yerda hisob kerak emas: toʻldirgan hamma narsang shu brauzerda saqlanib turibdi." : "Accounts work on the published Getin site. Here you don't need one: everything you fill in is already saved in this browser."}</p>
          <div className="mt-6 flex justify-center gap-2">
            <Link href={profile && !isDemo ? "/dashboard" : "/onboarding"} className="btn-primary">{profile && !isDemo ? (ru ? "К моему плану" : uzOn() ? "Rejamga" : "To my plan") : (ru ? "Заполнить профиль" : uzOn() ? "Profilimni toʻldirish" : "Fill in my profile")}</Link>
          </div>
        </section>
      </Page>
    );
  }

  if (authReady && user && !busy && mode !== "reset") {
    if (new URLSearchParams(window.location.search).get("google") === "ok") return null;
    return (
      <Page>
        <section className="card mx-auto mt-10 max-w-md p-8 text-center">
          <p className="eyebrow">{ru ? "Аккаунт" : uzOn() ? "Hisob" : "Account"}</p>
          <h1 className="mt-2 font-display text-2xl font-bold">{user.name || user.email}</h1>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
          <div className="mt-6 flex justify-center gap-2">
            <Link href="/dashboard" className="btn-primary">{ru ? "К плану" : uzOn() ? "Rejamga" : "To my plan"}</Link>
            <button onClick={() => void signOut()} className="btn-ghost">{ru ? "Выйти" : uzOn() ? "Chiqish" : "Sign out"}</button>
          </div>
        </section>
      </Page>
    );
  }

  const a = "font-bold text-pink hover:underline";
  return (
    <Page>
      <section className="card mx-auto mt-8 max-w-md p-6 sm:p-8">
        {(mode === "in" || mode === "up") && <div className="flex rounded-full border border-line p-1 text-sm font-bold">
          {([["in", ru ? "Вход" : uzOn() ? "Kirish" : "Sign in"], ["up", ru ? "Регистрация" : uzOn() ? "Hisob yaratish" : "Create account"]] as const).map(([k, label]) => (
            <button key={k} type="button" onClick={() => { setMode(k); setErr(null); }} className={`flex-1 rounded-full py-2 transition ${mode === k ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}>{label}</button>
          ))}
        </div>}
        <h1 className="mt-6 font-display text-2xl font-bold">{mode === "google" ? (ru ? "Последний шаг" : uzOn() ? "Oxirgi qadam" : "One last step") : mode === "forgot" ? (ru ? "Восстановить пароль" : uzOn() ? "Parolni tiklash" : "Reset your password") : mode === "reset" ? (ru ? "Новый пароль" : uzOn() ? "Yangi parol" : "New password") : mode === "in" ? (ru ? "С возвращением" : uzOn() ? "Qaytganingdan xursandmiz" : "Welcome back") : (ru ? "Свой аккаунт Getin" : uzOn() ? "Getin hisobing" : "Your Getin account")}</h1>
        <p className="mt-1 text-sm text-muted">{mode === "google" ? (ru ? "Прими условия, и аккаунт готов." : uzOn() ? "Shartlarni qabul qil, hisob tayyor boʻladi." : "Accept the terms and your account is ready.") : mode === "forgot" ? (ru ? "Пришлю ссылку, по которой можно задать новый пароль." : uzOn() ? "Yangi parol oʻrnatish uchun havola yuboraman." : "I'll email you a link to set a new one.") : mode === "reset" ? (ru ? "На других устройствах нужно будет войти заново." : uzOn() ? "Boshqa qurilmalarda qaytadan kirish kerak boʻladi." : "You'll need to sign in again on your other devices.") : ru ? "Прогресс сохраняется на всех устройствах, а ИИ-ментор запоминает тебя." : uzOn() ? "Natijalar qurilmalar orasida sinxronlanadi, AI mentor esa seni eslab qoladi." : "Progress syncs across devices and the AI mentor remembers you."}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "up" && (
            <label className="block">
              <span className="label">{ru ? "Имя" : uzOn() ? "Ism" : "Name"}</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={80} />
            </label>
          )}
          {mode !== "reset" && mode !== "google" && (
            <label className="block">
              <span className="label">Email</span>
              <input className="input" type="email" inputMode="email" autoCapitalize="none" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </label>
          )}
          {mode !== "forgot" && mode !== "google" && (
            <div>
              <label className="block">
                <span className="label">{ru ? "Пароль" : uzOn() ? "Parol" : "Password"}</span>
                <input className="input" type={show ? "text" : "password"} required minLength={mode === "in" ? undefined : 8} maxLength={200} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "in" ? "current-password" : "new-password"} />
              </label>
              <div className="mt-1.5 flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-muted">
                {mode === "in"
                  ? <button type="button" onClick={() => { setMode("forgot"); setErr(null); }} className="font-bold text-pink hover:underline">{ru ? "Забыл пароль" : uzOn() ? "Parolni unutdim" : "Forgot password"}</button>
                  : <span>{ru ? "Минимум 8 символов" : uzOn() ? "Kamida 8 ta belgi" : "At least 8 characters"}</span>}
                <button type="button" onClick={() => setShow(!show)} aria-pressed={show} className="font-bold hover:text-ink">{show ? (ru ? "Скрыть" : uzOn() ? "Yashirish" : "Hide") : (ru ? "Показать" : uzOn() ? "Koʻrsatish" : "Show")}</button>
              </div>
            </div>
          )}
          {(mode === "up" || mode === "google") && (
            <div className="space-y-3 rounded-2xl border border-line p-4 text-sm">
              <div className="flex flex-wrap gap-2">
                {([[true, ru ? "Мне меньше 18" : uzOn() ? "Men 18 yoshga toʻlmaganman" : "I am under 18"], [false, ru ? "Мне 18 или больше" : uzOn() ? "Men 18 yosh yoki undan kattaman" : "I am 18 or older"]] as const).map(([v, label]) => (
                  <button key={label} type="button" onClick={() => setMinor(v)} className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${minor === v ? "border-pink bg-accent-soft" : "border-line text-muted"}`}>{label}</button>
                ))}
              </div>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[var(--pink)]" />
                <span className="text-ink/85">
                  {ru ? "Я принимаю " : uzOn() ? "Men " : "I accept the "}
                  <Link href="/legal/offer" target="_blank" className={a}>{ru ? "Публичную оферту" : uzOn() ? "Ommaviy oferta" : "Terms"}</Link>{", "}
                  <Link href="/legal/privacy" target="_blank" className={a}>{ru ? "Политику конфиденциальности" : uzOn() ? "Maxfiylik siyosati" : "Privacy Policy"}</Link>
                  {ru ? " и даю " : uzOn() ? "ni qabul qilaman va " : " and give "}
                  <Link href="/legal/consent" target="_blank" className={a}>{ru ? "согласие на обработку персональных данных" : uzOn() ? "shaxsga doir maʼlumotlarni qayta ishlashga rozilik" : "consent to personal data processing"}</Link>
                  {!ru && uzOn() && " beraman."}
                  {minor && (ru ? ". Мой родитель или законный представитель ознакомился с документами и согласен." : uzOn() ? " Ota-onam yoki qonuniy vakilim bu hujjatlarni oʻqib chiqqan va rozi." : ". My parent or legal guardian has read these documents and agrees.")}
                </span>
              </label>
            </div>
          )}
          {err && <p role="alert" className="rounded-xl bg-bad/10 px-3 py-2 text-sm font-semibold text-bad">{err}</p>}
          {sent && mode === "forgot" && <p role="status" className="rounded-xl bg-good-soft px-3 py-2 text-sm font-semibold text-good">{ru ? "Если такой аккаунт есть, письмо уже в пути. Проверь и папку «Спам»." : uzOn() ? "Agar bunday hisob boʻlsa, xat yoʻlda. «Spam» papkasini ham tekshir." : "If that account exists, the email is on its way. Check spam too."}</p>}
          <button className="btn-primary w-full justify-center disabled:opacity-50" disabled={busy || !authReady || ((mode === "up" || mode === "google") && !agreed)}>
            {busy || !authReady ? <Loader2 size={17} className="animate-spin" /> : mode === "up" || mode === "google" ? <UserPlus size={17} /> : mode === "forgot" ? <Mail size={17} /> : <LogIn size={17} />}
            {mode === "in" ? (ru ? "Войти" : uzOn() ? "Kirish" : "Sign in") : mode === "up" || mode === "google" ? (ru ? "Создать аккаунт" : uzOn() ? "Hisob yaratish" : "Create account") : mode === "forgot" ? (ru ? "Прислать ссылку" : uzOn() ? "Havola yuborish" : "Send the link") : (ru ? "Сохранить и войти" : uzOn() ? "Saqlash va kirish" : "Save and sign in")}
          </button>
          {googleOn && (mode === "in" || mode === "up") && (
            <>
              <p className="flex items-center gap-3 text-xs font-semibold text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">{ru ? "или" : uzOn() ? "yoki" : "or"}</p>
              <button type="button" onClick={google} disabled={busy} className="flex h-12 w-full items-center justify-center gap-3 rounded-full bg-white text-[15px] font-bold text-[#1f1f1f] transition hover:bg-white/90 disabled:opacity-50"><GoogleMark /> {ru ? "Войти через Google" : uzOn() ? "Google orqali kirish" : "Continue with Google"}</button>
            </>
          )}
          {(mode === "forgot" || mode === "reset") && <button type="button" onClick={() => { setMode(mode === "reset" ? "forgot" : "in"); setErr(null); setSent(false); }} className="w-full text-center text-sm font-bold text-muted hover:text-ink">{mode === "reset" ? (ru ? "Запросить новую ссылку" : uzOn() ? "Yangi havola soʻrash" : "Request a new link") : (ru ? "Назад ко входу" : uzOn() ? "Kirishga qaytish" : "Back to sign in")}</button>}
          {mode === "up" && <p className="text-xs text-muted">{ru ? "Всё, что ты уже заполнил в этом браузере, перенесётся в аккаунт." : uzOn() ? "Shu brauzerda toʻldirgan hamma narsang hisobga oʻtadi." : "Anything you already filled in this browser moves into the account."}</p>}
        </form>
        {mode === "up" && profile && !isDemo && <Link href={next()} className="mt-4 block text-center text-sm font-bold text-muted hover:text-ink">{ru ? "Позже, сначала посмотрю план" : uzOn() ? "Keyinroq, avval rejani koʻraman" : "Later, show me my plan first"}</Link>}
      </section>
    </Page>
  );
}
