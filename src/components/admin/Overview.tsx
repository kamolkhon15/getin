"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Bot, ChevronRight, Eye, MessageCircle, Sparkles, UserPlus } from "lucide-react";
import type { FeedItem, Measure, OverviewData } from "@/lib/admin";
import { pluralRu } from "@/lib/lang";
import { SECTIONS, isSection } from "@/lib/sections";
import { DayBars } from "./DayBars";
import type { Filters } from "./People";
import { ago, num, students } from "./format";

const FEED = {
  signup: [UserPlus, "text-mint"], visit: [Eye, "text-muted"], mentor: [Bot, "text-lilac"], ideas: [Sparkles, "text-warn"], feedback: [MessageCircle, "text-pink"],
} as const;
const what = (x: FeedItem) =>
  x.kind === "signup" ? "новый аккаунт"
  : x.kind === "visit" ? `раздел «${isSection(x.what) ? SECTIONS[x.what] : x.what}»`
  : x.kind === "mentor" ? `${x.n} ${pluralRu(x.n, "сообщение", "сообщения", "сообщений")} ментору`
  : x.kind === "ideas" ? `${x.n} ${pluralRu(x.n, "идея", "идеи", "идей")} для ниши`
  : x.what === "idea" ? "отзыв: идея" : x.what === "bug" ? "отзыв: ошибка" : "отзыв";

const MEASURES = {
  active: ["Активные ученики", "var(--lilac)"], signups: ["Регистрации", "var(--pink-line)"], guests: ["Гости", "var(--lilac)"], messages: ["Сообщения ментору", "var(--lilac)"],
} as const;
type Key = keyof typeof MEASURES;

function Delta({ m }: { m: Measure }) {
  const d = m.now - m.before;
  if (!d) return <span>как в прошлый период</span>;
  const Icon = d > 0 ? ArrowUp : ArrowDown;
  return <><Icon size={14} className={`shrink-0 ${d > 0 ? "text-mint" : "text-bad"}`} aria-label={d > 0 ? "больше на" : "меньше на"} /><b className="text-ink">{num(Math.abs(d))}</b><span>было {num(m.before)}</span></>;
}

export function Overview({ data, onUser, onFeedback, onPeople }: { data: OverviewData; onUser: (id: string) => void; onFeedback: () => void; onPeople: (f: Partial<Filters>) => void }) {
  const [key, setKey] = useState<Key>("active");
  const [title, color] = MEASURES[key];
  const count = (f: (u: OverviewData["list"][number]) => boolean) => data.list.filter(f).length;
  const todo = [
    { n: data.feedbackNew, text: pluralRu(data.feedbackNew, "новый отзыв", "новых отзыва", "новых отзывов"), hint: "ждут ответа", go: onFeedback },
    { n: count((u) => u.status === "quiet" && u.days > 1), text: "перестали заходить", hint: "были активны, но не заходили неделю", go: () => onPeople({ status: "quiet", stage: "returned" }) },
    { n: count((u) => !u.profile), text: "без анкеты", hint: "зарегистрировались и не заполнили", go: () => onPeople({ stage: "noProfile" }) },
    { n: count((u) => u.profile && !u.targets), text: "без вузов", hint: "анкета есть, вузы не выбраны", go: () => onPeople({ stage: "noTargets" }) },
  ].filter((x) => x.n > 0);

  return (
    <div className="space-y-4">
      <section className="card overflow-hidden">
        <div className="grid grid-cols-2 gap-px border-b border-line bg-line lg:grid-cols-4">
          {(Object.keys(MEASURES) as Key[]).map((k) => (
            <button key={k} onClick={() => setKey(k)} aria-pressed={key === k} className={`relative p-4 text-left transition sm:p-5 ${key === k ? "bg-soft" : "bg-card hover:bg-soft/60"}`}>
              {key === k && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-pink" />}
              <span className="block text-sm font-semibold text-muted">{MEASURES[k][0]}</span>
              <span className="mt-2 block font-display text-3xl font-bold tracking-tight sm:text-4xl">{num(data.measures[k].now)}</span>
              <span className="mt-1.5 flex flex-wrap items-center gap-1 text-xs text-muted sm:text-sm"><Delta m={data.measures[k]} /></span>
            </button>
          ))}
        </div>
        <div className="p-4 sm:p-5">
          <DayBars key={key} title={`${title} по дням`} points={data.days.map((d) => ({ day: d.day, value: d[key] }))} color={color} height="h-44 sm:h-56" total={`за ${data.period} дней`} />
          {key === "guests" && <p className="mt-3 text-xs text-muted">Гость считается один раз в день в одном браузере.</p>}
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.3fr]">
        <section className="card p-5">
          <h2 className="font-bold">Требует внимания</h2>
          {todo.length ? (
            <ul className="mt-2 divide-y divide-line">
              {todo.map((x) => (
                <li key={x.text}>
                  <button onClick={x.go} className="group flex w-full items-center gap-4 py-3 text-left">
                    <span className="w-12 shrink-0 text-right font-display text-2xl font-bold">{num(x.n)}</span>
                    <span className="min-w-0 flex-1"><b className="block">{x.text}</b><span className="text-sm text-muted">{x.hint}</span></span>
                    <ChevronRight size={18} className="shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-sm text-muted">Всё в порядке: новых отзывов нет, анкеты заполнены.</p>}
          <p className="mt-3 border-t border-line pt-4 text-sm text-muted">Всего на сайте {students(data.users)}.</p>
        </section>

        <section className="card p-5">
          <h2 className="font-bold">Последние события</h2>
          {data.feed.length ? (
            <ul className="mt-2 max-h-96 divide-y divide-line overflow-y-auto">
              {data.feed.map((x, i) => {
                const [Icon, tone] = FEED[x.kind];
                return (
                  <li key={i}>
                    <button onClick={() => (x.kind === "feedback" ? onFeedback() : x.userId && onUser(x.userId))} className="flex w-full items-center gap-3 py-2.5 text-left text-sm">
                      <Icon size={17} className={`shrink-0 ${tone}`} />
                      <span className="min-w-0 flex-1"><b className="block truncate">{x.who ?? "Гость"}</b><span className="text-muted">{what(x)}</span></span>
                      <span className="shrink-0 pr-1 text-xs text-muted">{ago(x.at)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : <p className="mt-3 text-sm text-muted">Пока ничего не происходило.</p>}
        </section>
      </div>
    </div>
  );
}
