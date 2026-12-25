"use client";

import { ChevronDown, ExternalLink, TriangleAlert } from "lucide-react";
import { useApp, today } from "@/lib/store";
import { trapsFor } from "@/lib/kb/insider";
import { usePlan } from "@/lib/usePlan";
import type { University } from "@/lib/types";
import { AskMentor } from "./AskMentor";

const T = {
  ru: { mine: "Подводные камни для тебя", uni: "Подводные камни этого вуза", lead: "Правила, о которых обычно узнают слишком поздно. Подобраны под твой профиль и список.", all: "Спросить про остальные", ask: "Что мне с этим делать?", q: "Какие подводные камни есть у меня?", qUni: (u: string) => `Какие подводные камни у меня с ${u}?` },
  en: { mine: "Pitfalls for you", uni: "Pitfalls at this university", lead: "Rules people usually learn too late, picked for your profile and list.", all: "Ask about the rest", ask: "What should I do about it?", q: "What pitfalls do I have?", qUni: (u: string) => `What pitfalls do I have with ${u}?` },
  uz: { mine: "Sen uchun yashirin qoidalar", uni: "Bu universitetning yashirin qoidalari", lead: "Odatda juda kech bilinadigan qoidalar, profiling va roʻyxatingga mos tanlangan.", all: "Qolganlarini soʻrash", ask: "Bu bilan nima qilay?", q: "Menda qanday yashirin qoidalar bor?", qUni: (u: string) => `${u} boʻyicha menda qanday yashirin qoidalar bor?` },
} as const;

/** The student's own pitfalls. With `uni`, only those that come from this university. */
export function Traps({ uni, className = "" }: { uni?: University; className?: string }) {
  const { locale, profile } = useApp();
  const plan = usePlan();
  if (!profile) return null;
  const t = T[locale];
  const general = uni ? new Set(trapsFor(profile, [], today(), locale).map((x) => x.id)) : null;
  const all = trapsFor(profile, uni ? [uni] : plan.unis, today(), locale).filter((x) => !general || (!general.has(x.id) && !x.wide));
  if (!all.length) return null;
  const short = uni?.name.replace(/ \(.*\)/, "");
  return (
    <section className={`card p-4 sm:p-6 ${className}`}>
      <h2 className="flex items-center gap-2 font-display text-lg font-bold leading-tight"><TriangleAlert size={20} className="shrink-0 text-warn" /> {uni ? t.uni : t.mine}</h2>
      {!uni && <p className="mt-1 text-sm text-muted">{t.lead}</p>}
      <ul className="mt-3 divide-y divide-line">
        {all.slice(0, 3).map((x) => (
          <li key={x.id}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 py-3 text-[15px] font-semibold leading-snug [&::-webkit-details-marker]:hidden">
                <span className="flex-1">{x.title}</span>
                <ChevronDown size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <p className="text-sm leading-relaxed text-muted">{x.text}</p>
              <a href={x.source.url} target="_blank" rel="noopener noreferrer" className="mb-3 mt-2 inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-pink"><ExternalLink size={14} /> {x.source.title}</a>
            </details>
          </li>
        ))}
      </ul>
      <AskMentor className="mt-3" q={short ? t.qUni(short) : t.q} label={!uni && all.length > 3 ? `${t.all} (${all.length - 3})` : t.ask} />
    </section>
  );
}
