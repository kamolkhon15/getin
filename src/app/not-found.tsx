"use client";

import Link from "next/link";
import { useApp } from "@/lib/store";
import { Getbot } from "@/components/Getbot";

const TEXT = {
  ru: ["Такой страницы нет", "Может, ссылка устарела. Зато твой план на месте.", "На главную", "Каталог вузов"],
  en: ["This page doesn't exist", "The link may be out of date. Your plan is still here.", "Home", "Universities"],
  uz: ["Bunday sahifa yoʻq", "Havola eskirgan boʻlishi mumkin. Rejang esa joyida.", "Bosh sahifa", "Universitetlar"],
};

export default function NotFound() {
  const { locale } = useApp();
  const [title, text, home, unis] = TEXT[locale];
  return (
    <div className="grid min-h-[70dvh] place-items-center px-[var(--gut)] py-10 text-center">
      <div className="flex flex-col items-center">
        <Getbot size={130} />
        <h1 className="mt-6 font-display text-2xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-2 text-muted">{text}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">{home}</Link>
          <Link href="/universities" className="btn-ghost">{unis}</Link>
        </div>
      </div>
    </div>
  );
}
