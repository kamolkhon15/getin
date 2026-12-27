"use client";

import { Bot, Eye, MessageCircle, Sparkles, UserPlus } from "lucide-react";
import type { FeedItem, OverviewData } from "@/lib/admin";
import { pluralRu } from "@/lib/lang";
import { SECTIONS, isSection } from "@/lib/sections";
import { DayBars } from "./DayBars";
import { ago } from "./format";

const FEED = {
  signup: [UserPlus, "text-mint"], visit: [Eye, "text-muted"], mentor: [Bot, "text-lilac"], ideas: [Sparkles, "text-warn"], feedback: [MessageCircle, "text-pink"],
} as const;
const what = (x: FeedItem) =>
  x.kind === "signup" ? "новый аккаунт"
  : x.kind === "visit" ? `раздел «${isSection(x.what) ? SECTIONS[x.what] : x.what}»`
  : x.kind === "mentor" ? `${x.n} ${pluralRu(x.n, "сообщение", "сообщения", "сообщений")} ментору`
  : x.kind === "ideas" ? `${x.n} ${pluralRu(x.n, "идея", "идеи", "идей")} для ниши`
  : x.what === "idea" ? "прислал(а) идею" : x.what === "bug" ? "сообщил(а) об ошибке" : "оставил(а) отзыв";

function Tile({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="card p-4 sm:p-5">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">{value.toLocaleString("ru-RU")}</p>
      <p className="mt-1.5 text-xs text-muted sm:text-sm">{note}</p>
    </div>
  );
}

export function Overview({ data, onUser, onFeedback }: { data: OverviewData; onUser: (id: string) => void; onFeedback: () => void }) {
  const { totals: T, days, sections, feed } = data;
  const top = Math.max(1, ...sections.map((s) => s.users));
  const signups = days.reduce((n, d) => n + d.signups, 0);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Tile label="Всего аккаунтов" value={T.users} note={T.newToday ? `сегодня +${T.newToday}` : "сегодня новых нет"} />
        <Tile label="Новые за 7 дней" value={T.newWeek} note={`неделей раньше: ${T.newPrevWeek}`} />
        <Tile label="Заходили сегодня" value={T.activeToday} note={`за 7 дней: ${T.activeWeek}`} />
        <Tile label="Гости сегодня" value={T.guestsToday} note="без аккаунта" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DayBars title="Регистрации по дням" points={days.map((d) => ({ day: d.day, value: d.signups }))} color="var(--pink-line)" total={`${signups} за 30 дней`} unit={"новых"} />
        <DayBars title="Активные ученики по дням" points={days.map((d) => ({ day: d.day, value: d.active }))} color="var(--lilac)" total="за 30 дней" unit={"активных"} />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-bold">Чем пользуются</h2>
          <p className="mt-1 text-sm text-muted">Сколько учеников открывали раздел за 30 дней</p>
          {sections.length ? (
            <table className="mt-4 w-full text-sm">
              <thead><tr className="text-left text-xs text-muted"><th className="pb-2 font-semibold">Раздел</th><th className="w-1/2" /><th className="pb-2 text-right font-semibold">Ученики</th><th className="pb-2 pl-3 text-right font-semibold">Визиты гостей</th></tr></thead>
              <tbody>
                {sections.map((s) => (
                  <tr key={s.section}>
                    <th scope="row" className="py-1.5 pr-3 text-left font-semibold">{SECTIONS[s.section] ?? s.section}</th>
                    <td><span className="block h-3 rounded-r" style={{ width: `${(s.users / top) * 100}%`, background: "var(--lilac)" }} /></td>
                    <td className="text-right font-bold tabular-nums">{s.users}</td>
                    <td className="text-right tabular-nums text-muted">{s.guestOpens}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="mt-5 text-sm text-muted">Посещения начали считаться только что. Данные появятся, когда кто-нибудь зайдёт на сайт.</p>}
        </section>

        <section className="card p-5">
          <h2 className="font-bold">Последние события</h2>
          {feed.length ? (
            <ul className="mt-3 max-h-[28rem] divide-y divide-line overflow-y-auto">
              {feed.map((x, i) => {
                const [Icon, tone] = FEED[x.kind];
                return (
                  <li key={i}>
                    <button onClick={() => (x.kind === "feedback" ? onFeedback() : x.userId && onUser(x.userId))} className="flex w-full items-center gap-3 py-2.5 text-left text-sm">
                      <Icon size={17} className={`shrink-0 ${tone}`} />
                      <span className="min-w-0 flex-1"><b className="block truncate">{x.who ?? "Гость"}</b><span className="text-muted">{what(x)}</span></span>
                      <span className="shrink-0 text-xs text-muted">{ago(x.at)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : <p className="mt-5 text-sm text-muted">Пока ничего не происходило.</p>}
        </section>
      </div>
    </div>
  );
}
