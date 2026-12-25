"use client";

import { useState, type ReactNode } from "react";
import { Lock, Plus, Trash2 } from "lucide-react";
import { fmtDateL } from "@/lib/lang";
import { useApp } from "@/lib/store";
import type { TestType } from "@/lib/types";
import { Bar } from "@/components/kit";
import { Sheet } from "@/components/Sheet";
import { Sec, Segments, useL } from "./parts";
import { PhoneChart } from "./PhoneChart";

type Series = { type: TestType; color: string; points: { id: string; score: number; date: string }[] };
const name = (x: TestType) => (x === "DUOLINGO" ? "Duolingo" : x);

/** Phones: one exam at a time, with a chart as wide as the screen and a form that opens on demand. */
export function PhoneScores({ series, form }: { series: Series[]; form: (close: () => void) => ReactNode }) {
  const { t, locale, removeScore } = useApp();
  const L = useL();
  const [picked, setPicked] = useState<TestType | null>(null);
  const [adding, setAdding] = useState(false);
  const P = t.progress;
  const s = series.find((x) => x.type === picked) ?? series[0];
  const year = (d: string) => d.slice(0, 4);
  const mixed = s && new Set(s.points.map((p) => year(p.date))).size > 1;
  const label = (d: string) => `${fmtDateL(new Date(`${d}T12:00:00`), locale, { month: "short" }).replace(".", "")}${mixed ? ` ’${d.slice(2, 4)}` : ""}`;
  const gain = s ? Math.round((s.points[s.points.length - 1].score - s.points[0].score) * 10) / 10 : 0;
  const rows = s ? s.points.filter((p) => p.id !== "p").reverse() : [];

  return (
    <Sec title={L("Экзамены", "Exams", "Imtihonlar")}>
      {series.length > 1 && <div className="mb-3"><Segments id="exam" value={s.type} onChange={setPicked} items={series.map((x) => ({ key: x.type, label: name(x.type) }))} /></div>}
      <div className="card px-3 pb-3 pt-4">
        {s ? (
          <>
            <p className="flex items-baseline gap-2 px-1"><span className="font-display text-4xl font-bold">{s.points[s.points.length - 1].score}</span> {gain !== 0 && <span className={`text-sm font-bold ${gain > 0 ? "text-mint" : "text-bad"}`}>{gain > 0 ? "+" : ""}{gain} {P.change}</span>}</p>
            {s.points.length > 1
              ? <PhoneChart key={s.type} points={s.points.map((p) => ({ label: label(p.date), value: p.score }))} color={s.color} height={210} />
              : <p className="mt-1 px-1 text-sm text-muted">{L("Добавь следующий результат, и появится график роста.", "Add the next result to see your growth on a chart.", "Keyingi natijani qoʻsh, oʻsish grafigi paydo boʻladi.")}</p>}
            {rows.length > 0 && (
              <ul className="mt-2 divide-y divide-line border-t border-line">
                {rows.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-1 py-1">
                    <span className="w-16 font-display font-bold">{p.score}</span>
                    <span className="flex-1 text-sm font-semibold text-muted">{fmtDateL(new Date(`${p.date}T12:00:00`), locale, { day: "numeric", month: "long", year: "numeric" })}</span>
                    <button onClick={() => removeScore(p.id)} aria-label={P.remove} className="grid h-11 w-11 place-items-center text-muted"><Trash2 size={16} /></button>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : <p className="px-1 text-sm text-muted">{P.noScores}</p>}
        <button onClick={() => setAdding(true)} className="btn-primary mt-3 w-full"><Plus size={18} /> {P.addScore}</button>
      </div>
      <Sheet open={adding} onClose={() => setAdding(false)} title={P.addScore} closeLabel={L("Закрыть", "Close", "Yopish")}>{form(() => setAdding(false))}</Sheet>
    </Sec>
  );
}

export function PhoneStrength({ rows }: { rows: { key: string; label: string; value: number }[] }) {
  const { t } = useApp();
  return (
    <Sec title={t.progress.strength}>
      <ul className="card divide-y divide-line px-4">
        {rows.map((a) => (
          <li key={a.key} className="py-3.5">
            <div className="mb-2 flex items-baseline justify-between gap-3"><span className="text-[15px] font-semibold leading-snug">{a.label}</span><span className="font-display font-bold">{a.value}%</span></div>
            <Bar value={a.value} color={a.value >= 75 ? "bg-mint" : a.value >= 45 ? "bg-warn" : "bg-pink"} />
          </li>
        ))}
      </ul>
    </Sec>
  );
}

/** Badges in a row to swipe through, unlocked first. */
export function PhoneBadges({ items }: { items: { id: string; name: string; desc: string; unlocked: boolean; icon: ReactNode }[] }) {
  const { t } = useApp();
  const open = items.filter((x) => x.unlocked).length;
  return (
    <Sec title={<>{t.progress.achievements} <span className="text-muted">{open}/{items.length}</span></>}>
      <ul className="bleed no-scrollbar flex snap-x gap-3 overflow-x-auto">
        {[...items].sort((a, b) => Number(b.unlocked) - Number(a.unlocked)).map((a) => (
          <li key={a.id} className={`w-32 shrink-0 snap-start rounded-[22px] border p-3.5 text-center ${a.unlocked ? "border-pink/40 bg-accent-soft/50" : "border-line text-muted"}`}>
            <span className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${a.unlocked ? "bg-pink text-on-primary" : "bg-soft"}`}>{a.unlocked ? a.icon : <Lock size={18} />}</span>
            <p className="mt-2.5 text-[13px] font-bold leading-tight">{a.name}</p>
            <p className="mt-1 text-xs leading-snug text-muted">{a.desc}</p>
          </li>
        ))}
      </ul>
    </Sec>
  );
}
