"use client";

import { fmtDateL } from "@/lib/lang";
import { today, useApp } from "@/lib/store";
import { Ring } from "@/components/motion";
import { useL } from "./parts";

/** Phones: the day in one card, with the last seven days as bars. */
export function PhoneDay({ pct, count, total, left, streak, date }: { pct: number; count: number; total: number; left: number; streak: number; date: string }) {
  const { locale, extra } = useApp();
  const L = useL();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${date}T12:00:00`);
    d.setDate(d.getDate() - 6 + i);
    return { d, n: extra.tasksDone[today(d)]?.length ?? 0 };
  });
  const max = Math.max(3, ...days.map((x) => x.n));
  return (
    <section className="card mt-4 p-4">
      <div className="flex items-center gap-4">
        <Ring value={pct} size={92} stroke={9} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold">{L(`${count} из ${total}`, `${count} of ${total}`, `${count} / ${total}`)}</p>
          <p className="mt-0.5 text-sm font-semibold text-muted">{left ? L(`Осталось ${left} мин`, `${left} min left`, `${left} daqiqa qoldi`) : L("На сегодня всё", "Done for today", "Bugunga hammasi tayyor")}</p>
          <p className="mt-1 text-sm font-semibold text-pink">{L(`Серия: ${streak} дн.`, `Streak: ${streak} days`, `Seriya: ${streak} kun`)}</p>
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-2 border-t border-line pt-4" aria-label={L("Последние 7 дней", "Last 7 days", "Soʻnggi 7 kun")}>
        {days.map(({ d, n }, i) => (
          <li key={d.getTime()} className="text-center">
            <span className="flex h-16 flex-col justify-end">
              <span className={`mb-1 text-xs font-bold ${n ? "" : "text-muted"}`}>{n}</span>
              <span className={`mx-auto w-full max-w-7 rounded-lg ${n ? (i === 6 ? "bg-pink" : "bg-mint") : "bg-soft"}`} style={{ height: `${n ? 16 + (n / max) * 26 : 6}px` }} />
            </span>
            <span className={`mt-1.5 block text-[11px] font-bold uppercase ${i === 6 ? "text-pink" : "text-muted"}`}>{locale === "uz" ? ["ya", "du", "se", "ch", "pa", "ju", "sh"][d.getDay()] : fmtDateL(d, locale, { weekday: "short" })}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
