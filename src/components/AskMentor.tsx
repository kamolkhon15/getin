"use client";

import { useRouter } from "next/navigation";
import { Bot } from "lucide-react";
import { useApp } from "@/lib/store";
import { askLater } from "@/lib/mentorBus";

/** Opens the mentor with a ready question. Put it next to the thing the question is about. */
export function AskMentor({ q, label, className = "" }: { q: string; label?: string; className?: string }) {
  const { locale } = useApp();
  const router = useRouter();
  return (
    <button type="button" onClick={() => { askLater(q); router.push("/mentor"); }} className={`btn-ghost !py-2 text-left text-sm ${className}`}>
      <Bot size={16} className="shrink-0" /> {label ?? (locale === "ru" ? "Спросить ментора" : locale === "uz" ? "Mentordan soʻrash" : "Ask the mentor")}
    </button>
  );
}
