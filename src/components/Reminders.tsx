"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BellRing, Loader2, Smartphone, X } from "lucide-react";
import { useApp } from "@/lib/store";
import { currentSubscription, DEFAULT_HOUR, dropDevice, enablePush, pushSupport, savedHour, testPush, updatePush, type PushSupport } from "@/lib/push";
import type { Locale } from "@/lib/types";

const TEXT = {
  ru: {
    title: "Уведомления на это устройство", lead: "Если к выбранному времени задачи на сегодня не закрыты, придёт одно напоминание. Не чаще раза в день.",
    on: "Включить", off: "Выключить", time: "Напоминать в", test: "Прислать проверочное", active: "Напоминания включены",
    denied: "Уведомления запрещены в браузере. Разреши их для этого сайта в настройках браузера и попробуй ещё раз.",
    error: "Не получилось. Проверь интернет и попробуй ещё раз.", sent: "Отправил, проверь уведомления.",
    login: "Напоминания работают с аккаунтом: так они приходят, даже когда сайт закрыт.", loginBtn: "Войти или создать аккаунт",
    install: "На iPhone и iPad сначала добавь Getin на экран «Домой»: кнопка «Поделиться» → «На экран Домой». Потом открой Getin оттуда и включи напоминания.",
    none: "Этот браузер не поддерживает уведомления. Открой сайт в Chrome, Edge, Firefox или Safari.",
    promptTitle: "Напомнить вечером о задачах?", promptText: "Одно уведомление в день, только если что-то осталось.", later: "Не сейчас",
  },
  en: {
    title: "Notifications on this device", lead: "If today's tasks are still open at the time you pick, you get one reminder. Never more than once a day.",
    on: "Turn on", off: "Turn off", time: "Remind me at", test: "Send a test", active: "Reminders are on",
    denied: "Notifications are blocked in the browser. Allow them for this site in the browser settings and try again.",
    error: "That didn't work. Check your connection and try again.", sent: "Sent, check your notifications.",
    login: "Reminders need an account: that's how they arrive even when the site is closed.", loginBtn: "Sign in or create an account",
    install: "On iPhone and iPad, add Getin to your Home Screen first: Share → Add to Home Screen. Then open Getin from there and turn reminders on.",
    none: "This browser doesn't support notifications. Open the site in Chrome, Edge, Firefox or Safari.",
    promptTitle: "Want an evening reminder?", promptText: "One notification a day, only if something is left.", later: "Not now",
  },
  uz: {
    title: "Shu qurilmaga bildirishnomalar", lead: "Tanlangan vaqtgacha bugungi vazifalar bajarilmagan boʻlsa, bitta eslatma keladi. Kuniga bir martadan koʻp emas.",
    on: "Yoqish", off: "Oʻchirish", time: "Eslatish vaqti", test: "Sinov xabarini yuborish", active: "Eslatmalar yoqilgan",
    denied: "Brauzerda bildirishnomalar taqiqlangan. Brauzer sozlamalarida shu sayt uchun ruxsat ber va qayta urinib koʻr.",
    error: "Boʻlmadi. Internetni tekshirib, qayta urinib koʻr.", sent: "Yubordim, bildirishnomalarni tekshir.",
    login: "Eslatmalar hisob bilan ishlaydi: shunda ular sayt yopiq boʻlganda ham keladi.", loginBtn: "Kirish yoki hisob yaratish",
    install: "iPhone va iPadda avval Getinni bosh ekranga qoʻsh: «Ulashish» → «Bosh ekranga qoʻshish». Keyin Getinni oʻsha yerdan ochib, eslatmalarni yoq.",
    none: "Bu brauzer bildirishnomalarni qoʻllab-quvvatlamaydi. Saytni Chrome, Edge, Firefox yoki Safari orqali och.",
    promptTitle: "Kechqurun vazifalarni eslataymi?", promptText: "Kuniga bitta bildirishnoma, faqat biror ish qolgan boʻlsa.", later: "Hozir emas",
  },
} satisfies Record<Locale, Record<string, string>>;

function useReminders() {
  const { user, locale } = useApp();
  const [support, setSupport] = useState<PushSupport | null>(null);
  const [on, setOn] = useState(false);
  const [hour, setHourState] = useState(DEFAULT_HOUR);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<"" | "denied" | "error" | "sent">("");

  useEffect(() => {
    let alive = true;
    void (async () => {
      const s = pushSupport();
      const sub = await currentSubscription().catch(() => null);
      if (!alive) return;
      setSupport(s);
      setHourState(savedHour());
      const active = !!sub && Notification.permission === "granted" && !!user;
      setOn(active);
      // Keeps language and time zone current, and re-registers a device the server has forgotten.
      if (active) void updatePush(savedHour(), locale);
    })();
    return () => { alive = false; };
  }, [user, locale]);

  const run = async (fn: () => Promise<void>) => { setBusy(true); setMsg(""); await fn(); setBusy(false); };
  return {
    support, on, hour, busy, msg,
    enable: () => run(async () => { const r = await enablePush(hour, locale); if (r === "on") setOn(true); else setMsg(r); }),
    disable: () => run(async () => { await dropDevice(); setOn(false); }),
    test: () => run(async () => setMsg((await testPush()) ? "sent" : "error")),
    setHour: (h: number) => { setHourState(h); if (on) void run(async () => { if (!(await updatePush(h, locale))) setMsg("error"); }); },
  };
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** Settings card: turn daily reminders on or off for this device. */
export function ReminderCard() {
  const { locale, user, hasServer } = useApp();
  const r = useReminders();
  const T = TEXT[locale];
  if (!hasServer || r.support === null) return null;
  return (
    <section className="card p-6">
      <h2 className="eyebrow">{T.title}</h2>
      <p className="mt-3 text-sm text-muted">{T.lead}</p>
      {!user ? (
        <>
          <p className="mt-3 text-sm">{T.login}</p>
          <Link href="/login?next=/settings" className="btn-primary mt-4 !py-2 text-sm">{T.loginBtn}</Link>
        </>
      ) : r.support !== "ok" ? (
        <p className="mt-3 flex gap-2 text-sm"><Smartphone size={18} className="shrink-0 text-pink" /> {r.support === "install" ? T.install : T.none}</p>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold">
            {T.time}
            <select value={r.hour} onChange={(e) => r.setHour(Number(e.target.value))} disabled={r.busy} className="input !w-auto !py-2">
              {HOURS.map((h) => <option key={h} value={h}>{hh(h)}</option>)}
            </select>
          </label>
          {r.on ? (
            <>
              <button onClick={() => void r.test()} disabled={r.busy} className="btn-ghost !py-2 text-sm">{T.test}</button>
              <button onClick={() => void r.disable()} disabled={r.busy} className="btn !py-2 text-sm text-muted hover:text-bad">{T.off}</button>
              <p className="w-full text-sm font-semibold text-mint">{T.active}</p>
            </>
          ) : (
            <button onClick={() => void r.enable()} disabled={r.busy} className="btn-primary !py-2 text-sm">{r.busy ? <Loader2 size={16} className="animate-spin" /> : <BellRing size={16} />} {T.on}</button>
          )}
        </div>
      )}
      {r.msg && <p role="status" className={`mt-3 text-sm font-semibold ${r.msg === "sent" ? "text-mint" : "text-bad"}`}>{T[r.msg]}</p>}
    </section>
  );
}

const ASKED_KEY = "getin.push.asked";

/** One quiet offer on the tasks page. Once closed it never returns; the switch stays in Settings. */
export function ReminderPrompt() {
  const { locale, user } = useApp();
  const r = useReminders();
  const T = TEXT[locale];
  const [hidden, setHidden] = useState(() => { try { return !!localStorage.getItem(ASKED_KEY); } catch { return true; } });
  if (hidden || !user || r.support !== "ok" || r.on || Notification.permission === "denied") return null;
  const close = () => { try { localStorage.setItem(ASKED_KEY, "1"); } catch { /* ignore */ } setHidden(true); };
  return (
    <div className="card mt-6 flex flex-wrap items-center gap-3 p-4">
      <BellRing size={20} className="shrink-0 text-pink" />
      <div className="min-w-[180px] flex-1">
        <p className="font-bold">{T.promptTitle}</p>
        <p className="text-sm text-muted">{r.msg === "error" ? T.error : T.promptText}</p>
      </div>
      <button onClick={() => void r.enable()} disabled={r.busy} className="btn-primary !px-4 !py-2 text-sm">{T.on} · {hh(r.hour)}</button>
      <button onClick={close} aria-label={T.later} title={T.later} className="grid h-9 w-9 place-items-center rounded-full text-muted hover:text-ink"><X size={16} /></button>
    </div>
  );
}
