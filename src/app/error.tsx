"use client";

import { useEffect, useState } from "react";
import { getCurrentLocale } from "@/lib/lang";

const TEXT = {
  ru: ["Что-то сломалось", "Твой прогресс сохранён. Обнови страницу, обычно этого хватает.", "Обновить", "На главную"],
  en: ["Something broke", "Your progress is saved. Reloading usually fixes it.", "Reload", "Home"],
  uz: ["Nimadir buzildi", "Natijalaring saqlangan. Sahifani yangila, odatda shu yetadi.", "Yangilash", "Bosh sahifa"],
};

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  const [t] = useState(() => TEXT[getCurrentLocale()]);
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="mx-auto max-w-md px-5 py-20 text-center">
      <h1 className="font-display text-3xl font-bold">{t[0]}</h1>
      <p className="mt-3 text-muted">{t[1]}</p>
      <div className="mt-6 flex justify-center gap-2">
        <button onClick={() => window.location.reload()} className="btn-primary">{t[2]}</button>
        {/* A full page load on purpose: it clears whatever broke. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn-ghost">{t[3]}</a>
      </div>
    </div>
  );
}
