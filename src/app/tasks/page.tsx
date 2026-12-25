"use client";
import { fmtDateL } from "@/lib/lang";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { ArrowUpRight, Brain, Clock, Flame, Plus, Trash2 } from "lucide-react";
import { today, useApp } from "@/lib/store";
import { usePlan } from "@/lib/usePlan";
import { Bar, Page, PageHead, Tick } from "@/components/kit";
import { ReminderPrompt } from "@/components/Reminders";
import { PlanEmpty } from "@/components/PlanEmpty";
import { Sheet } from "@/components/Sheet";
import { Head } from "@/components/phone/parts";
import { PhoneDay } from "@/components/phone/PhoneTasks";
import { usePhone } from "@/lib/usePhone";

const AREA_COLOR: Record<string, string> = {
  sat: "bg-pink", english: "bg-lilac", grades: "bg-warn", activities: "bg-mint", subject: "bg-pink", essays: "bg-hot", recs: "bg-lilac", interview: "bg-lilac", admission: "bg-warn", language: "bg-mint", project: "bg-lilac", event: "bg-mint", custom: "bg-ink",
};

export default function Tasks() {
  const { t, locale, profile, ready, extra, toggleTask, addCustomTask, removeCustomTask } = useApp();
  const plan = usePlan();
  const T = t.tasks;
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState(30);
  const [adding, setAdding] = useState(false);
  const phone = usePhone();

  if (!ready) return null;
  if (!profile) return <PlanEmpty text={t.dashboard.empty} />;

  const doneCount = plan.tasks.filter((x) => plan.doneToday.includes(x.id)).length;
  const pct = plan.tasks.length ? Math.round((doneCount / plan.tasks.length) * 100) : 0;
  const total = plan.tasks.reduce((s, x) => s + x.minutes, 0);
  const left = plan.tasks.filter((x) => !plan.doneToday.includes(x.id)).reduce((s, x) => s + x.minutes, 0);
  const raw = fmtDateL(new Date(`${plan.date}T12:00:00`), locale, { weekday: "long", day: "numeric", month: "long" });
  const dateLabel = raw.charAt(0).toUpperCase() + raw.slice(1);

  const form = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        addCustomTask(title.trim(), Math.min(600, Math.max(5, minutes || 30)));
        setTitle("");
        setAdding(false);
      }}
      className="flex flex-wrap items-center gap-3 sm:card sm:mt-6 sm:p-4"
    >
      <span className="eyebrow w-full max-sm:hidden">{T.add}</span>
      <input className="input min-w-[200px] flex-1 max-sm:w-full max-sm:flex-none" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={T.addPh} />
      <label className="flex items-center gap-2">
        <input className="input !w-24" type="number" min={5} step={5} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} aria-label={T.minutes} />
        <span className="text-sm text-muted">{T.minutes}</span>
      </label>
      <button className="btn-primary max-sm:flex-1"><Plus size={18} /> {T.addBtn}</button>
    </form>
  );

  return (
    <Page>
      {phone ? (
        <>
          <Head title={T.title} over={dateLabel}>
            <button onClick={() => setAdding(true)} aria-label={T.add} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pink text-on-primary"><Plus size={22} /></button>
          </Head>
          <PhoneDay pct={pct} count={doneCount} total={plan.tasks.length} left={left} streak={plan.streakDays} date={plan.date} />
        </>
      ) : (
      <>
      <PageHead title={T.title} lead={locale === "ru" ? "Getin собирает день сам: из твоих пробелов, даты экзамена, проекта и того, что ты реально делаешь." : locale === "uz" ? "Getin kuningni tuzadi: kamchiliklaring, imtihon sanang, loyihang va aslida nima qilayotganingdan kelib chiqib." : "Getin builds your day: from your gaps, exam date, project and what you actually do."}>
        <span className="chip text-muted">{dateLabel}</span>
      </PageHead>

      <div className="mt-5 grid grid-cols-3 gap-2.5 sm:mt-6 sm:gap-4">
        <div className="rounded-[22px] bg-mint p-3 text-on-primary sm:p-5">
          <p className="eyebrow !text-on-primary/60 max-sm:!tracking-normal max-sm:!normal-case">{T.progress}</p>
          <p className="mt-2 font-display sm:mt-3 text-[26px] font-extrabold sm:text-5xl">{pct}%</p>
          <p className="mt-1 text-xs font-semibold opacity-70 sm:text-sm">{doneCount} / {plan.tasks.length}</p>
        </div>
        <div className="card p-3 sm:p-5">
          <p className="eyebrow flex items-center gap-2 max-sm:!tracking-normal max-sm:!normal-case"><Clock size={14} className="max-sm:hidden" /> {T.focus}</p>
          <p className="mt-2 font-display sm:mt-3 text-[26px] font-bold sm:text-5xl">{total}<span className="ml-1 font-sans text-xs text-muted sm:text-base">{T.min}</span></p>
          <p className="mt-1 text-xs leading-tight text-muted sm:text-sm">{locale === "ru" ? `осталось ${left} мин` : locale === "uz" ? `${left} daqiqa qoldi` : `${left} min left`}</p>
        </div>
        <div className="card p-3 sm:p-5">
          <p className="eyebrow flex items-center gap-2 max-sm:!tracking-normal max-sm:!normal-case"><Flame size={14} className="max-sm:hidden" /> {T.streak}</p>
          <p className="mt-2 font-display sm:mt-3 text-[26px] font-bold sm:text-5xl">{plan.streakDays}</p>
          <p className="mt-1 text-xs leading-tight text-muted sm:text-sm">{t.shell.streak}</p>
        </div>
      </div>
      <div className="mt-4"><Bar value={pct} color="bg-mint" /></div>
      <Week date={plan.date} done={extra.tasksDone} />
      </>
      )}
      <ReminderPrompt />

      <ul className="mt-4 space-y-2.5 sm:mt-6">
        <AnimatePresence initial={false}>
          {plan.tasks.map((x) => {
            const on = plan.doneToday.includes(x.id);
            return (
              <motion.li layout key={x.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className={`card flex items-start gap-3 !rounded-2xl p-3.5 sm:items-center sm:gap-4 sm:p-4 transition ${on ? "opacity-55" : "hover:border-ink/25"}`}>
                <Tick on={on} onClick={() => toggleTask(x.id, plan.date)} label={x.title[locale]} />
                <div className="min-w-0 flex-1">
                  <p className={`font-semibold ${on ? "line-through" : ""}`}>{x.title[locale]}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-muted"><span className={`h-2 w-2 rounded-full ${AREA_COLOR[x.area]}`} />{T.area[x.area]}</span>
                    <span className={`rounded-full px-2 py-0.5 ${x.priority === "high" ? "bg-bad-soft text-bad" : x.priority === "medium" ? "bg-warn-soft text-warn" : "bg-soft text-muted"}`}>{T.prio[x.priority]}</span>
                    <span className="text-muted sm:hidden">{x.minutes} {T.min}</span>
                    {x.href && <Link href={x.href} className="-my-2 flex items-center gap-0.5 py-2 text-pink hover:underline">{locale === "ru" ? "открыть" : locale === "uz" ? "ochish" : "open"} <ArrowUpRight size={12} /></Link>}
                  </div>
                  {x.why && <p className="mt-2 flex gap-1.5 text-[13px] leading-snug text-muted"><Brain size={14} className="mt-0.5 shrink-0 text-lilac" />{x.why[locale]}</p>}
                </div>
                <span className="hidden shrink-0 font-display text-lg font-bold text-muted sm:inline">{x.minutes}<span className="ml-0.5 font-sans text-xs">{T.min}</span></span>
                {x.custom && <button onClick={() => removeCustomTask(x.id)} aria-label={t.progress.remove} className="-m-2 p-2 text-muted hover:text-bad"><Trash2 size={16} /></button>}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {pct === 100 && <p className="mt-4 text-center font-display text-lg font-bold text-mint">{T.allDone}</p>}

      {phone
        ? <Sheet open={adding} onClose={() => setAdding(false)} title={T.add} closeLabel={locale === "ru" ? "Закрыть" : locale === "uz" ? "Yopish" : "Close"}>{form}</Sheet>
        : form}
    </Page>
  );
}

/** The last seven days at a glance: how many tasks were closed on each. */
function Week({ date, done }: { date: string; done: Record<string, string[]> }) {
  const { locale } = useApp();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${date}T12:00:00`);
    d.setDate(d.getDate() - 6 + i);
    return { d, n: done[today(d)]?.length ?? 0, now: i === 6 };
  });
  return (
    <ol className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2" aria-label={locale === "ru" ? "Последние 7 дней" : locale === "uz" ? "Soʻnggi 7 kun" : "Last 7 days"}>
      {days.map(({ d, n, now }) => (
        <li key={d.getTime()} title={fmtDateL(d, locale, { day: "numeric", month: "long" })} className={`rounded-xl border py-2 text-center ${now ? "border-pink" : "border-line"} ${n ? "bg-good-soft" : ""}`}>
          <span className="block text-[11px] font-bold uppercase text-muted">{locale === "uz" ? ["ya", "du", "se", "ch", "pa", "ju", "sh"][d.getDay()] : fmtDateL(d, locale, { weekday: "short" })}</span>
          <span className={`block font-display text-lg font-bold ${n ? "text-good" : "text-muted"}`}>{n}</span>
        </li>
      ))}
    </ol>
  );
}
