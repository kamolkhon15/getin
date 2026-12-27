"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Sheet } from "@/components/Sheet";
import type { UserDetail, UserRow } from "@/lib/admin";
import { pluralRu } from "@/lib/lang";
import { SECTIONS, type Section } from "@/lib/sections";
import { ago, fullDate, shortDay, time } from "./format";

const SORTS = { seen_at: "Сначала активные", created_at: "Сначала новые" } as const;
const top = (u: UserRow) => (Object.entries(u.sections) as [Section, number][]).sort((a, b) => b[1] - a[1]);
const about = (u: UserRow) => [u.country, u.grade && `${u.grade} класс`, u.major].filter(Boolean).join(" · ") || "анкета не заполнена";

export function People({ users, total, onUser }: { users: UserRow[]; total: number; onUser: (id: string) => void }) {
  const [find, setFind] = useState("");
  const [sort, setSort] = useState<keyof typeof SORTS>("seen_at");
  const f = find.trim().toLowerCase();
  const shown = users
    .filter((u) => !f || `${u.name} ${u.email} ${about(u)}`.toLowerCase().includes(f))
    .sort((a, b) => new Date(b[sort]).getTime() - new Date(a[sort]).getTime());
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-56 flex-1">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input !pl-11" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Имя, почта, страна" aria-label="Поиск" />
        </label>
        <select className="input !w-auto" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} aria-label="Порядок">
          {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      {total > users.length && <p className="mt-3 text-sm text-muted">Показаны {users.length} последних активных из {total}.</p>}
      <ul className="card mt-4 divide-y divide-line overflow-hidden">
        {shown.map((u) => (
          <li key={u.id}>
            <button onClick={() => onUser(u.id)} className="grid w-full gap-x-5 gap-y-1.5 px-4 py-3.5 text-left transition hover:bg-soft/60 sm:px-5 lg:grid-cols-[1.2fr_1.4fr_1.3fr_10rem] lg:items-center">
              <span className="min-w-0"><b className="block truncate">{u.name || u.email}</b>{u.name && <span className="block truncate text-sm text-muted">{u.email}</span>}</span>
              <span className="min-w-0 text-sm text-muted lg:truncate">{about(u)}</span>
              <span className="flex min-w-0 flex-wrap gap-1.5">
                {top(u).slice(0, 3).map(([s]) => <span key={s} className="rounded-full bg-soft px-2.5 py-0.5 text-xs font-semibold">{SECTIONS[s] ?? s}</span>)}
                {u.messages > 0 && <span className="rounded-full bg-soft px-2.5 py-0.5 text-xs font-semibold">Ментору: {u.messages}</span>}
              </span>
              <span className="text-xs text-muted lg:text-right"><span className="block">был(а) {ago(u.seen_at)}</span><span className="block">с {fullDate(u.created_at)}</span></span>
            </button>
          </li>
        ))}
        {!shown.length && <li className="p-8 text-center text-muted">{users.length ? "Никого не нашлось." : "Пока никто не зарегистрировался."}</li>}
      </ul>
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
  return (
    <Sheet open={!!id} onClose={onClose} title={d ? d.user.name || d.user.email : "Ученик"} closeLabel="Закрыть">
      {!mine && <p className="py-10 text-center text-muted">Загружаю…</p>}
      {mine && !d && <p role="alert" className="py-10 text-center font-semibold text-bad">Не получилось загрузить.</p>}
      {d && (
        <div className="space-y-5 pb-2 text-sm">
          <div className="space-y-1 text-muted">
            <p className="select-all break-all text-base text-ink">{d.user.email}</p>
            <p>{about(d.user)}</p>
            <p>Аккаунт с {fullDate(d.user.created_at)}{d.user.google && " · вход через Google"} · был(а) {ago(d.user.seen_at)}</p>
          </div>
          <dl className="grid grid-cols-4 gap-2 text-center">
            {([["Вузы", d.user.targets], ["Эссе", d.user.essays], ["Ментору", d.user.messages], ["Идеи", d.user.ideas]] as const).map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse rounded-2xl bg-soft px-1 py-3"><dt className="text-xs text-muted">{k}</dt><dd className="font-display text-xl font-bold">{v}</dd></div>
            ))}
          </dl>
          {d.unis.length > 0 && <div><h3 className="font-bold">Выбранные вузы</h3><p className="mt-1.5 leading-relaxed text-muted">{d.unis.join(", ")}</p></div>}
          <div>
            <h3 className="font-bold">Что делал(а) по дням</h3>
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
            ) : <p className="mt-1.5 text-muted">С начала учёта посещений ещё не заходил(а).</p>}
          </div>
        </div>
      )}
    </Sheet>
  );
}
