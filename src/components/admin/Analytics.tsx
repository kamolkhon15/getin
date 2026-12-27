"use client";

import { useState, type ReactNode } from "react";
import type { OverviewData, Share, Step } from "@/lib/admin";
import { SECTIONS } from "@/lib/sections";
import { DayBars } from "./DayBars";
import { num, percent, shortDay, students } from "./format";

const STEPS: Record<Step, string> = { signup: "Создали аккаунт", profile: "Заполнили анкету", targets: "Выбрали вузы", tasks: "Сделали задачу", returned: "Вернулись в другой день" };
const SPLITS = { country: "Страны", grade: "Классы", major: "Направления", unis: "Вузы", locale: "Языки" } as const;

const Card = ({ title, lead, children, className = "" }: { title: string; lead?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`card p-5 ${className}`}><h2 className="font-bold">{title}</h2>{lead && <p className="mt-1 text-sm text-muted">{lead}</p>}{children}</section>
);
const Empty = ({ children }: { children: ReactNode }) => <p className="mt-4 text-sm text-muted">{children}</p>;

/** Names with bars and numbers. */
function Bars({ rows, of }: { rows: Share[]; of?: number }) {
  const top = Math.max(1, ...rows.map((r) => r.n));
  return (
    <ul className="mt-4 space-y-2.5 text-sm">
      {rows.map((r) => (
        <li key={r.name} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 sm:grid-cols-[minmax(0,12rem)_1fr_auto]">
          <span className="truncate font-semibold" title={r.name}>{r.name}</span>
          <span className="block h-3 rounded-r bg-lilac" style={{ width: `${(r.n / top) * 100}%` }} />
          <span className="min-w-14 text-right tabular-nums"><b>{num(r.n)}</b>{of ? <span className="ml-1.5 text-muted">{percent(r.n, of)}</span> : null}</span>
        </li>
      ))}
    </ul>
  );
}

function Funnel({ data }: { data: OverviewData }) {
  const total = data.funnel[0]?.n ?? 0;
  const lost = data.funnel.slice(1).map((s, i) => ({ step: s.step, n: data.funnel[i].n - s.n }));
  const worst = lost.reduce((a, b) => (b.n > a.n ? b : a), { step: "signup" as Step, n: 0 });
  return (
    <Card title="Путь ученика" lead={`Кто зарегистрировался за ${data.period} дней и до какого шага дошёл`}>
      {total ? (
        <ol className="mt-5 space-y-4">
          {data.funnel.map((s, i) => (
            <li key={s.step}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold">{STEPS[s.step]}</span>
                <span className="tabular-nums"><b>{num(s.n)}</b><span className="ml-1.5 text-muted">{percent(s.n, total)}</span></span>
              </div>
              <div className="mt-1.5 h-3 overflow-hidden rounded-r bg-soft"><span className="block h-full rounded-r bg-lilac" style={{ width: `${(s.n / total) * 100}%` }} /></div>
              {i > 0 && lost[i - 1].n > 0 && <p className={`mt-1 text-xs ${worst.step === s.step ? "font-semibold text-bad" : "text-muted"}`}>не дошли: {num(lost[i - 1].n)}{worst.step === s.step && ", самая большая потеря"}</p>}
            </li>
          ))}
        </ol>
      ) : <Empty>За этот период никто не зарегистрировался.</Empty>}
    </Card>
  );
}

function ComeBack({ data }: { data: OverviewData }) {
  const { nextDay, later } = data.back;
  const width = Math.max(1, ...data.cohorts.map((c) => c.back.length));
  return (
    <Card title="Возвращаются ли" lead="По всем аккаунтам, период сверху на это не влияет">
      <dl className="mt-4 grid grid-cols-2 gap-3">
        {([["На следующий день", nextDay], ["Через неделю и позже", later]] as const).map(([name, x]) => (
          <div key={name} className="flex flex-col-reverse justify-end rounded-2xl bg-soft p-4">
            <dt className="mt-1 text-xs text-muted">{name}<br />{x.of ? `${num(x.n)} из ${num(x.of)}` : "ещё рано считать"}</dt>
            <dd className="font-display text-2xl font-bold">{percent(x.n, x.of)}</dd>
          </div>
        ))}
      </dl>
      {data.cohorts.length > 0 && (
        <>
        <p className="mt-5 text-sm text-muted">Сколько процентов заходили через столько недель после регистрации</p>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-md border-separate border-spacing-0.5 text-center text-xs tabular-nums">
            <thead><tr className="text-muted"><th className="pr-2 text-left font-semibold">Неделя с</th><th className="px-1 font-semibold">Новых</th>{Array.from({ length: width }, (_, k) => <th key={k} className="font-semibold">{k}</th>)}</tr></thead>
            <tbody>
              {data.cohorts.map((c) => (
                <tr key={c.week}>
                  <th scope="row" className="whitespace-nowrap pr-2 text-left font-semibold">{shortDay(c.week)}</th>
                  <td className="text-muted">{num(c.size)}</td>
                  {Array.from({ length: width }, (_, k) => {
                    const n = c.back[k];
                    if (n === undefined) return <td key={k} />;
                    const share = n / c.size;
                    return <td key={k} title={`${num(n)} из ${num(c.size)}`} className="h-8 min-w-9 rounded font-semibold" style={{ background: `color-mix(in srgb, var(--lilac) ${Math.round(share * 45)}%, var(--soft))` }}>{Math.round(share * 100)}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </Card>
  );
}

export function Analytics({ data }: { data: OverviewData }) {
  const [split, setSplit] = useState<keyof typeof SPLITS>("country");
  const rows = data.splits[split];
  const { ai } = data;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Funnel data={data} />
      <ComeBack data={data} />

      <Card title="Чем пользуются" lead={`Сколько учеников открывали раздел за ${data.period} дней`}>
        {data.sections.length ? (
          <>
            <Bars rows={data.sections.filter((s) => s.users > 0).map((s) => ({ name: SECTIONS[s.section] ?? s.section, n: s.users }))} />
            {data.sections.some((s) => s.guestOpens > 0) && (
              <p className="mt-5 border-t border-line pt-4 text-sm text-muted"><b className="text-ink">Визиты гостей:</b> {[...data.sections].filter((s) => s.guestOpens > 0).sort((a, b) => b.guestOpens - a.guestOpens).map((s) => `${SECTIONS[s.section] ?? s.section} ${num(s.guestOpens)}`).join(", ")}</p>
            )}
          </>
        ) : <Empty>За этот период посещений ещё нет.</Empty>}
      </Card>

      <Card title="Кто они" lead={split === "unis" ? "Какие вузы выбирают чаще всего" : split === "locale" ? "Язык сайта" : "По заполненным анкетам"}>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(Object.keys(SPLITS) as (keyof typeof SPLITS)[]).map((k) => (
            <button key={k} onClick={() => setSplit(k)} aria-pressed={split === k} className={`chip !px-3 !py-1.5 ${split === k ? "!border-ink bg-ink text-paper" : "text-muted"}`}>{SPLITS[k]}</button>
          ))}
        </div>
        {rows.length ? <Bars rows={rows.slice(0, 10)} of={split === "unis" ? undefined : rows.reduce((n, r) => n + r.n, 0)} /> : <Empty>Пока нет данных.</Empty>}
        {rows.length > 10 && <p className="mt-3 text-xs text-muted">И ещё {num(rows.length - 10)}.</p>}
      </Card>

      <section className="card p-5 lg:col-span-2">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="font-bold">Расход ИИ сегодня</h2>
            <p className="mt-1 text-sm text-muted">{ai.provider ? `Сейчас первым отвечает: ${ai.provider}` : "ИИ не подключён"}. Счёт обнуляется в 5:00 по Ташкенту.</p>
            <dl className="mt-4 space-y-2.5 text-sm">
              {([["Запросы к ментору", ai.mentorToday, `до ${ai.mentorLimit} на ученика`], ["Эссе и ниша", ai.otherToday, `до ${ai.otherLimit} на ученика`]] as const).map(([name, n, note]) => (
                <div key={name} className="flex items-baseline justify-between gap-3"><dt>{name}<span className="block text-xs text-muted">{note}</span></dt><dd className="font-display text-xl font-bold">{num(n)}</dd></div>
              ))}
            </dl>
            <p className="mt-4 border-t border-line pt-3 text-sm text-muted">{ai.full ? <>Упёрлись в свой лимит: <b className="text-ink">{students(ai.full)}</b></> : "В свой дневной лимит никто не упёрся."}</p>
          </div>
          <DayBars title="Запросы к ИИ по дням" points={ai.days} color="var(--lilac)" total={`${num(ai.days.reduce((n, d) => n + d.value, 0))} за ${data.period} дней`} />
        </div>
      </section>
    </div>
  );
}
