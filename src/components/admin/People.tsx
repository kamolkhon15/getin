"use client";

import { useEffect, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { Sheet } from "@/components/Sheet";
import type { Status, UserDetail, UserRow } from "@/lib/admin";
import { pluralRu } from "@/lib/lang";
import { SECTIONS } from "@/lib/sections";
import { ago, fullDate, num, shortDay, students, time } from "./format";

export interface Filters { find: string; status: Status | ""; stage: keyof typeof STAGES | ""; country: string; grade: string; major: string; sort: keyof typeof SORTS }
export const NO_FILTERS: Filters = { find: "", status: "", stage: "", country: "", grade: "", major: "", sort: "seen" };

const STATUS: Record<Status, [name: string, dot: string, hint: string]> = {
  active: ["Активные", "bg-mint", "активность за последние 7 дней"], quiet: ["Затихли", "bg-warn", "нет активности от 7 до 30 дней"], gone: ["Пропали", "bg-bad", "нет активности больше 30 дней"],
};
const STAGES: Record<"noProfile" | "noTargets" | "noTasks" | "returned" | "mentor", [string, (u: UserRow) => boolean]> = {
  noProfile: ["Без анкеты", (u) => !u.profile],
  noTargets: ["Анкета есть, вузов нет", (u) => u.profile && !u.targets],
  noTasks: ["Вузы есть, задач не делали", (u) => u.targets > 0 && !u.tasks],
  returned: ["Возвращались", (u) => u.days > 1],
  mentor: ["Писали ментору", (u) => u.messages > 0],
};
const SORTS: Record<"seen" | "new" | "days" | "tasks", [string, (a: UserRow, b: UserRow) => number]> = {
  seen: ["Недавно заходили", (a, b) => Date.parse(b.seen_at) - Date.parse(a.seen_at)],
  new: ["Недавно зарегистрировались", (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)],
  days: ["Больше всего дней", (a, b) => b.days - a.days],
  tasks: ["Больше всего задач", (a, b) => b.tasks - a.tasks],
};
const PAGE = 50;
const about = (u: UserRow) => [u.country, u.grade && `${u.grade} класс`, u.major].filter(Boolean).join(" · ") || "анкета не заполнена";
const daysText = (n: number) => `${num(n)} ${pluralRu(n, "день", "дня", "дней")}`;
const options = (list: string[]) => [...new Set(list.filter(Boolean))].sort((a, b) => a.localeCompare(b, "ru", { numeric: true }));

function Pick({ label, value, all, onChange }: { label: string; value: string; all: [string, string][]; onChange: (v: string) => void }) {
  return (
    <select className={`chip max-w-56 bg-transparent ${value ? "!border-pink" : "text-muted"}`} value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
      <option value="">{label}</option>
      {all.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
    </select>
  );
}

export function People({ users, total, filters: f, onFilters, onUser }: { users: UserRow[]; total: number; filters: Filters; onFilters: (f: Filters) => void; onUser: (id: string) => void }) {
  const [limit, setLimit] = useState(PAGE);
  const set = (x: Partial<Filters>) => { setLimit(PAGE); onFilters({ ...f, ...x }); };
  const find = f.find.trim().toLowerCase();
  const pool = users.filter((u) =>
    (!find || `${u.name} ${u.email} ${about(u)}`.toLowerCase().includes(find)) && (!f.stage || STAGES[f.stage][1](u))
    && (!f.country || u.country === f.country) && (!f.grade || u.grade === f.grade) && (!f.major || u.major === f.major));
  const shown = pool.filter((u) => !f.status || u.status === f.status).sort(SORTS[f.sort][1]);
  const filtered = !!(find || f.status || f.stage || f.country || f.grade || f.major);
  const same = (l: string[]): [string, string][] => options(l).map((x) => [x, x]);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-56 flex-1">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input !pl-11" value={f.find} onChange={(e) => set({ find: e.target.value })} placeholder="Имя, почта, страна" aria-label="Поиск" />
        </label>
        <select className="input !w-auto" value={f.sort} onChange={(e) => set({ sort: e.target.value as Filters["sort"] })} aria-label="Порядок">
          {Object.entries(SORTS).map(([k, [v]]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="no-scrollbar bleed mt-3 flex gap-2 overflow-x-auto sm:flex-wrap">
        {(Object.keys(STATUS) as Status[]).map((s) => (
          <button key={s} onClick={() => set({ status: f.status === s ? "" : s })} aria-pressed={f.status === s} title={STATUS[s][2]} className={`chip ${f.status === s ? "!border-ink bg-ink text-paper" : "text-muted"}`}>
            <span className={`h-2 w-2 rounded-full ${STATUS[s][1]}`} /> {STATUS[s][0]} <b>{num(pool.filter((u) => u.status === s).length)}</b>
          </button>
        ))}
        <Pick label="Любой шаг" value={f.stage} all={Object.entries(STAGES).map(([k, [v]]) => [k, v])} onChange={(v) => set({ stage: v as Filters["stage"] })} />
        <Pick label="Все страны" value={f.country} all={same(users.map((u) => u.country))} onChange={(country) => set({ country })} />
        <Pick label="Все классы" value={f.grade} all={options(users.map((u) => u.grade)).map((g) => [g, `${g} класс`])} onChange={(grade) => set({ grade })} />
        <Pick label="Все направления" value={f.major} all={same(users.map((u) => u.major))} onChange={(major) => set({ major })} />
        {filtered && <button onClick={() => { setLimit(PAGE); onFilters({ ...NO_FILTERS, sort: f.sort }); }} className="chip text-muted"><X size={14} /> Сбросить</button>}
      </div>
      <p className="mt-4 text-sm text-muted" aria-live="polite">{filtered ? `Нашлось: ${students(shown.length)}` : students(total)}{total > users.length && `. Поиск идёт по ${num(users.length)} последним активным`}</p>
      <ul className="card mt-3 divide-y divide-line overflow-hidden">
        {shown.slice(0, limit).map((u) => (
          <li key={u.id}>
            <button onClick={() => onUser(u.id)} className="grid w-full gap-x-5 gap-y-1.5 px-4 py-3.5 text-left transition hover:bg-soft/60 sm:px-5 lg:grid-cols-[1.2fr_1.3fr_1.3fr_10rem] lg:items-center">
              <span className="flex min-w-0 items-center gap-3">
                <span title={STATUS[u.status][2]} className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS[u.status][1]}`}><span className="sr-only">{STATUS[u.status][0]}</span></span>
                <span className="min-w-0"><b className="block truncate">{u.name || u.email}</b>{u.name && <span className="block truncate text-sm text-muted">{u.email}</span>}</span>
              </span>
              <span className="min-w-0 text-sm text-muted lg:truncate">{about(u)}</span>
              <span className="flex min-w-0 flex-wrap gap-1.5">
                {[u.targets > 0 && `Вузы ${u.targets}`, u.tasks > 0 && `Задачи ${num(u.tasks)}`, u.messages > 0 && `Ментор ${num(u.messages)}`, u.essays > 0 && `Эссе ${u.essays}`].filter(Boolean).map((x) => (
                  <span key={String(x)} className="rounded-full bg-soft px-2.5 py-0.5 text-xs font-semibold">{x}</span>
                ))}
              </span>
              <span className="text-xs text-muted lg:text-right"><span className="block">{ago(u.seen_at)}</span><span className="block">активность: {daysText(u.days)}</span></span>
            </button>
          </li>
        ))}
        {!shown.length && <li className="p-8 text-center text-muted">{users.length ? "Никого не нашлось." : "Пока никто не зарегистрировался."}</li>}
      </ul>
      {shown.length > limit && <div className="mt-4 text-center"><button onClick={() => setLimit(limit + PAGE)} className="btn-ghost">Показать ещё</button></div>}
    </div>
  );
}

/** The last 13 weeks as a calendar: one square per day, weeks in columns. */
function Calendar({ active, today: now }: { active: string[]; today: string }) {
  const on = new Set(active);
  const today = new Date(`${now}T00:00:00Z`);
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7) - 12 * 7);
  const days = Array.from({ length: 13 * 7 }, (_, i) => new Date(start.getTime() + i * 864e5).toISOString().slice(0, 10));
  return (
    <div>
      <div className="grid grid-flow-col grid-rows-7 gap-1" role="img" aria-label={`Дни с активностью за 13 недель: ${days.filter((d) => on.has(d)).length}`}>
        {days.map((d) => (
          <span key={d} title={`${shortDay(d)}${on.has(d) ? ": активность" : ""}`} className={`h-4 rounded-[4px] ${d > now ? "invisible" : on.has(d) ? "bg-lilac" : d < active[0] ? "border border-line" : "bg-soft"}`} />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted" aria-hidden><span>{shortDay(days[0])}</span><span>сегодня</span></div>
    </div>
  );
}

/** Everything the owner may know about one student. `id` null keeps the sheet closed. */
export function UserSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const [got, setGot] = useState<{ id: string; data: UserDetail | null } | null>(null);
  useEffect(() => {
    if (!id) return;
    let alive = true;
    void fetch(`/api/admin/user?id=${encodeURIComponent(id)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((data) => { if (alive) setGot({ id, data }); });
    return () => { alive = false; };
  }, [id]);
  const mine = got && got.id === id ? got : null;
  const d = mine?.data;
  const u = d?.user;
  return (
    <Sheet open={!!id} onClose={onClose} title={u ? u.name || u.email : "Ученик"} closeLabel="Закрыть">
      {!mine && <p className="py-10 text-center text-muted">Загружаю…</p>}
      {mine && !d && <p role="alert" className="py-10 text-center font-semibold text-bad">Не получилось загрузить.</p>}
      {d && u && (
        <div className="space-y-6 pb-2 text-sm">
          <div className="space-y-1 text-muted">
            <p className="select-all break-all text-base text-ink">{u.email}</p>
            <p>{about(u)}</p>
            <p className="flex items-center gap-2"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS[u.status][1]}`} /> {STATUS[u.status][2]}, последний раз {ago(u.seen_at)}</p>
            <p>Аккаунт с {fullDate(u.created_at)}{u.google && " · вход через Google"}</p>
          </div>
          <ul className="flex flex-wrap gap-1.5" aria-label="Пройденные шаги">
            {([["Анкета", u.profile], ["Вузы", u.targets > 0], ["Задачи", u.tasks > 0], ["Возвращение", u.days > 1]] as const).map(([k, ok]) => (
              <li key={k} className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold ${ok ? "border-mint bg-good-soft" : "border-line text-muted"}`}>{ok ? <Check size={14} className="text-mint" /> : <X size={14} />} {k}<span className="sr-only">{ok ? ": да" : ": нет"}</span></li>
            ))}
          </ul>
          <dl className="grid grid-cols-5 gap-2 text-center">
            {([["Дни", u.days], ["Задачи", u.tasks], ["Ментор", u.messages], ["Эссе", u.essays], ["Идеи", u.ideas]] as const).map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse rounded-2xl bg-soft px-1 py-3"><dt className="text-xs text-muted">{k}</dt><dd className="font-display text-lg font-bold">{num(v)}</dd></div>
            ))}
          </dl>
          <div><h3 className="mb-2.5 font-bold">Активные дни</h3><Calendar active={d.active} today={d.today} /></div>
          {d.unis.length > 0 && <div><h3 className="font-bold">Выбранные вузы</h3><p className="mt-1.5 leading-relaxed text-muted">{d.unis.join(", ")}</p></div>}
          <div>
            <h3 className="font-bold">Подробно по дням</h3>
            {d.days.length ? (
              <ul className="mt-2 divide-y divide-line">
                {d.days.map((x) => (
                  <li key={x.day} className="flex gap-4 py-2.5">
                    <span className="w-16 shrink-0 font-semibold">{shortDay(x.day)}</span>
                    <span className="min-w-0 text-muted">
                      {[...x.visits.map((v) => `${SECTIONS[v.section] ?? v.section}${v.opens > 1 ? ` ×${v.opens}` : ""} (${time(v.last_at)})`),
                        ...(x.messages ? [`${x.messages} ${pluralRu(x.messages, "сообщение", "сообщения", "сообщений")} ментору`] : [])].join(", ")}
                    </span>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-1.5 text-muted">С начала учёта посещений не было визитов.</p>}
          </div>
        </div>
      )}
    </Sheet>
  );
}
