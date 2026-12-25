"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useApp } from "@/lib/store";
import type { University } from "@/lib/types";
import { nick } from "@/components/ui";
import { UniPhoto } from "@/components/UniPhoto";
import { Page } from "@/components/kit";
import { compareQ } from "@/lib/mentorBus";
import { AskMentor } from "@/components/AskMentor";
import { Head, useL } from "./parts";

/** Phones: two universities face to face. With three chosen, tap the third to swap it in. */
export function PhoneCompare({ unis, rows }: { unis: University[]; rows: [string, (u: University) => string][] }) {
  const { t, locale, toggleCompare } = useApp();
  const L = useL();
  const [hidden, setHidden] = useState<string | null>(null);
  const C = t.catalog;
  const out = unis.length > 2 ? (unis.find((u) => u.id === hidden) ?? unis[2]) : null;
  const pair = unis.filter((u) => u !== out);
  // The one on the right leaves, so the left one stays put while you go through the others.
  const swap = () => { if (out) setHidden(pair[1].id); };

  return (
    <Page>
      <Head title={C.compareTitle} />
      <div className="sticky top-[var(--topbar)] z-20 -mx-[var(--gut)] bg-paper/95 px-[var(--gut)] pb-3 pt-4 backdrop-blur">
        <div className="grid grid-cols-2 gap-2.5">
          {pair.map((u) => (
            <div key={u.id} className="relative">
              <Link href={`/universities/${u.id}`} className="block active:opacity-80">
                <UniPhoto id={u.id} alt={u.name} className="h-20 rounded-2xl [&_.font-display]:!text-4xl" />
                <span className="mt-2 line-clamp-2 text-[15px] font-bold leading-tight">{nick(u.name)}</span>
              </Link>
              <button onClick={() => toggleCompare(u.id)} aria-label={`${t.onboarding.remove}: ${u.name}`} className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-paper/80 after:absolute after:-inset-1.5"><X size={15} /></button>
            </div>
          ))}
          {pair.length < 2 && <Link href="/universities" className="grid h-20 place-items-center content-center gap-1 rounded-2xl border border-dashed border-line px-2 text-center text-[13px] font-bold text-muted"><Plus size={18} /> {L("Добавить вуз", "Add a university", "Universitet qoʻshish")}</Link>}
        </div>
        {out && (
          <button onClick={swap} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-soft px-3 text-sm font-bold">
            {L("Показать", "Show", "Koʻrsatish")}: <span className="truncate text-pink">{nick(out.name)}</span>
          </button>
        )}
      </div>
      <dl className="space-y-2.5">
        {rows.map(([label, get]) => (
          <div key={label} className="card overflow-hidden">
            <dt className="bg-soft/60 px-4 py-2 text-center text-xs font-bold text-muted">{label}</dt>
            <dd className={`grid divide-x divide-line ${pair.length > 1 ? "grid-cols-2" : ""}`}>
              {pair.map((u) => <span key={u.id} className="px-3.5 py-3 text-[15px] font-semibold leading-snug hyphens-auto [overflow-wrap:anywhere]">{get(u) || "—"}</span>)}
            </dd>
          </div>
        ))}
      </dl>
      {pair.length > 1 && <AskMentor className="mt-4 w-full justify-center" q={compareQ(pair, locale)} label={L("Что из этого лучше мне?", "Which is better for me?", "Qaysi biri menga yaxshiroq?")} />}
    </Page>
  );
}
