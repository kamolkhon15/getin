"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Flag, GraduationCap, Trophy } from "lucide-react";
import { fmtDateL, intlTag, pluralRu } from "@/lib/lang";
import { useApp } from "@/lib/store";
import type { Mark, Plan, PlanWeek } from "@/lib/plan";
import { finalGradeOf, inFinalGrade } from "@/lib/schoolYears";
import { daysBetween } from "@/lib/plan/dates";
import { useL } from "@/components/phone/parts";
import { AREA_COLOR, GROUPS, STAGE } from "./copy";

const noon = (d: string) => new Date(`${d}T12:00:00`);
const ICON = { deadline: Flag, exam: GraduationCap, result: Trophy };
const TONE = { deadline: "bg-bad-soft text-bad", exam: "bg-accent-soft text-pink", result: "bg-good-soft text-good" };

/** The whole road on one page: how far, which stages, what the time goes to, the milestones, and every week down to the day. */
export function PlanMap({ plan }: { plan: Plan }) {
  const { locale, extra, profile } = useApp();
  const L = useL();
  const day = (d: string, year = false) => fmtDateL(noon(d), locale, { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) }).replace(" г.", "").replace(".", "");
  const total = Math.max(1, daysBetween(plan.start, plan.end) + 1);
  const goal = plan.apply ?? plan.end;
  const left = daysBetween(plan.start, goal);
  const now = plan.stages[0];
  const sum = plan.balance.reduce((s, b) => s + b.minutes, 0) || 1;
  const groups = GROUPS.map((g) => ({ ...g, pct: Math.round((plan.balance.filter((b) => g.areas.includes(b.area)).reduce((s, b) => s + b.minutes, 0) / sum) * 100) })).filter((g) => g.pct > 0);
  const closed = Object.values(extra.tasksDone).reduce((s, l) => s + l.length, 0);

  return (
    <>
      <section className="mt-5 rounded-[26px] bg-pink p-5 text-on-primary sm:mt-6 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <p>
            <span className="font-display text-5xl font-extrabold leading-none tracking-tight sm:text-7xl">{left}</span>
            <span className="ml-2 text-base font-bold sm:text-lg">{plan.apply
              ? L(`${pluralRu(left, "день", "дня", "дней")} до первого дедлайна`, "days to your first deadline", "kun birinchi muddatgacha")
              : L(`${pluralRu(left, "день", "дня", "дней")} до начала учёбы`, "days until university starts", "kun oʻqish boshlanishigacha")}</span>
          </p>
          <p className="text-sm font-semibold opacity-75">{L(`${plan.weeks.length} ${pluralRu(plan.weeks.length, "неделя", "недели", "недель")} плана, до ${day(plan.end, true)}`, `${plan.weeks.length} weeks planned, to ${day(plan.end, true)}`, `${plan.weeks.length} haftalik reja, ${day(plan.end, true)} gacha`)}{closed > 0 && L(` · сделано задач: ${closed}`, ` · tasks done: ${closed}`, ` · bajarilgan vazifalar: ${closed}`)}</p>
        </div>
        <ol className="mt-5 flex gap-1" aria-label={L("Этапы", "Stages", "Bosqichlar")}>
          {plan.stages.map((s) => (
            <li key={s.id} style={{ flexGrow: Math.max(0.08, (daysBetween(s.from, s.to) + 1) / total), flexBasis: 0 }} className={`h-3 rounded-full ${s === now ? "bg-on-primary" : "bg-on-primary/25"}`} title={`${STAGE[s.id].name[locale]}: ${day(s.from)} – ${day(s.to)}`} />
          ))}
        </ol>
        <p className="mt-3 text-[15px] font-bold">{L("Сейчас", "Now", "Hozir")}: {STAGE[now.id].name[locale]}<span className="font-semibold opacity-75">{plan.stages[1] && <> · {L("дальше", "next", "keyin")}: {STAGE[plan.stages[1].id].name[locale]}, {L("с", "from", "")} {day(plan.stages[1].from)}{locale === "uz" ? "dan" : ""}</>}</span></p>
        {profile && (
          <p className="mt-1 text-sm font-semibold opacity-75">
            {inFinalGrade(profile)
              ? L(`Ты в ${profile.grade} классе, он последний. Выпуск в ${profile.graduationYear}.`, `You are in grade ${profile.grade}, your last one. You finish in ${profile.graduationYear}.`, `${profile.grade}-sinfdasan, bu oxirgi sinf. Bitirish: ${profile.graduationYear}.`)
              : L(`Ты в ${profile.grade} классе, последний будет ${finalGradeOf(profile)}. Выпуск в ${profile.graduationYear}.`, `You are in grade ${profile.grade}, your last one is ${finalGradeOf(profile)}. You finish in ${profile.graduationYear}.`, `${profile.grade}-sinfdasan, oxirgisi ${finalGradeOf(profile)}-sinf. Bitirish: ${profile.graduationYear}.`)}{" "}
            <Link href="/onboarding" className="underline underline-offset-2">{L("Изменить", "Change", "Oʻzgartirish")}</Link>
          </p>
        )}
      </section>

      <h2 className="mt-8 font-display text-xl font-bold">{L("Этапы", "Stages", "Bosqichlar")}</h2>
      <ol className={`mt-3 swipe gap-3 sm:grid sm:grid-cols-2 ${plan.stages.length === 4 ? "xl:grid-cols-4" : "lg:grid-cols-3"}`}>
        {plan.stages.map((s) => (
          <li key={s.id} className={`rounded-[22px] border p-5 ${s === now ? "border-pink bg-accent-soft/40" : "border-line bg-card"}`}>
            <p className="font-display text-lg font-bold">{STAGE[s.id].name[locale]}</p>
            <p className="mt-0.5 text-sm font-semibold text-muted">{day(s.from, true)} – {day(s.to, true)}</p>
            <ul className="mt-3 space-y-1.5 text-[15px] leading-snug">
              {STAGE[s.id].goals.map((g) => <li key={g.en} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lilac" />{g[locale]}</li>)}
            </ul>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-4 lg:grid-cols-2 lg:items-start">
        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold">{L("Куда уходит время", "Where your time goes", "Vaqt nimaga ketadi")}</h2>
          <div className="mt-4 flex h-4 gap-1" aria-hidden>
            {groups.map((g) => <span key={g.id} className={`rounded-full ${g.color}`} style={{ flexGrow: g.pct, flexBasis: 0 }} />)}
          </div>
          <ul className="mt-4 space-y-2.5">
            {groups.map((g) => (
              <li key={g.id} className="flex items-center gap-3 text-[15px]"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${g.color}`} /><span className="flex-1">{g.name[locale]}</span><b>{g.pct}%</b></li>
            ))}
          </ul>
          {(plan.exams.length > 0 || plan.late.length > 0) && (
            <ul className="mt-5 space-y-3 border-t border-line pt-4 text-sm leading-relaxed">
              {plan.exams.map((e) => {
                const short = e.planned < e.hoursNeeded * 0.8;
                return (
                  <li key={e.test}>
                    <b>{e.test}, {day(e.date!, true)}{e.dateIsSuggested || e.approx ? " ≈" : ""}</b>{" "}
                    {L(`План даёт около ${e.planned} ч подготовки.`, `The plan gives about ${e.planned} h of prep.`, `Reja taxminan ${e.planned} soat tayyorgarlik beradi.`)}{" "}
                    {short && <span className="text-muted">{L(`Для балла ${e.target} обычно нужно ближе к ${e.hoursNeeded} ч: добавь часы в анкете или занимайся больше летом.`, `A score of ${e.target} usually takes closer to ${e.hoursNeeded} h: add hours in your profile or study more in summer.`, `${e.target} ball uchun odatda ${e.hoursNeeded} soatga yaqin kerak: anketada soat qoʻsh yoki yozda koʻproq oʻqi.`)} </span>}
                    <Link href="/progress" className="font-bold text-pink hover:underline">{L("Изменить дату", "Change the date", "Sanani oʻzgartirish")}</Link>
                  </li>
                );
              })}
              {plan.late.map((e) => <li key={e.test} className="text-warn">{L(`${e.test} уже не успеть до дедлайнов твоих вузов. Проверь, где он не обязателен, или добавь вузы с более поздней подачей.`, `It's too late to sit the ${e.test} before your deadlines. Check where it's optional or add universities with later dates.`, `${e.test}ni universitetlaring muddatigacha topshirib boʻlmaydi. Qayerda shart emasligini tekshir yoki kechroq qabul qiladigan universitet qoʻsh.`)}</li>)}
            </ul>
          )}
        </section>
        <Marks marks={plan.marks} day={day} />
      </div>

      <Weeks plan={plan} day={day} />
    </>
  );
}

function Marks({ marks, day }: { marks: Mark[]; day: (d: string, year?: boolean) => string }) {
  const { locale } = useApp();
  const L = useL();
  const [all, setAll] = useState(false);
  // Practice tests are visible in the weeks; here they would drown the milestones.
  const main = marks.filter((m) => m.kind !== "result" || (m.area !== "sat" && m.area !== "english"));
  if (!main.length) return null;
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold">{L("Вехи", "Milestones", "Marralar")}</h2>
      <ol className="mt-4 space-y-3">
        {(all ? main : main.slice(0, 7)).map((m, i) => {
          const Icon = ICON[m.kind];
          return (
            <li key={`${m.date}${i}`} className="flex items-center gap-3">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${TONE[m.kind]}`}><Icon size={17} /></span>
              <span className="min-w-0 flex-1 text-[15px] font-semibold leading-snug">{m.title[locale]}</span>
              <span className="shrink-0 text-right text-[13px] font-semibold text-muted">{m.approx || m.kind === "result" ? "≈ " : ""}{day(m.date, true)}</span>
            </li>
          );
        })}
      </ol>
      {main.length > 7 && <button onClick={() => setAll(!all)} aria-expanded={all} className="btn-ghost mt-4 w-full !py-2.5 text-sm">{all ? L("Свернуть", "Show fewer", "Yigʻish") : L(`Показать все: ${main.length}`, `Show all ${main.length}`, `Hammasi: ${main.length}`)}</button>}
    </section>
  );
}

const monthOf = (w: PlanWeek) => w.days[0].date.slice(0, 7);

function Weeks({ plan, day }: { plan: Plan; day: (d: string) => string }) {
  const { locale } = useApp();
  const L = useL();
  const months = [...new Set(plan.weeks.map(monthOf))];
  const [picked, setPicked] = useState<string | null>(null);
  const cur = picked && months.includes(picked) ? picked : months[0];
  const [open, setOpen] = useState<string | null>(plan.weeks[0]?.from ?? null);
  const strip = useRef<HTMLDivElement>(null);
  const name = (m: string) => { const s = fmtDateL(noon(`${m}-15`), locale, { month: "short" }).replace(".", ""); return s.charAt(0).toUpperCase() + s.slice(1); };

  useEffect(() => {
    const box = strip.current;
    const el = box?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (box && el) box.scrollTo({ left: el.offsetLeft - 16, behavior: "smooth" });
  }, [cur]);

  return (
    <section className="mt-8">
      <h2 className="font-display text-xl font-bold">{L("По неделям и дням", "By week and day", "Hafta va kunlar boʻyicha")}</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">{L("Пропустишь день, план сдвинется сам. Чем дальше неделя, тем сильнее она может измениться.", "Miss a day and the plan moves by itself. The further away a week is, the more it can change.", "Bir kun oʻtkazib yuborsang, reja oʻzi suriladi. Hafta qancha uzoq boʻlsa, shuncha oʻzgarishi mumkin.")}</p>
      <div ref={strip} className="no-scrollbar relative mt-4 flex gap-2 pb-1 max-sm:bleed max-sm:overflow-x-auto sm:flex-wrap">
        {months.map((m, i) => (
          <button key={m} onClick={() => { setPicked(m); setOpen(plan.weeks.find((w) => monthOf(w) === m)?.from ?? null); }} aria-pressed={m === cur} className={`min-h-11 shrink-0 rounded-2xl border px-4 py-1.5 text-sm font-bold ${m === cur ? "border-pink bg-accent-soft/60" : "border-line bg-card text-muted"}`}>
            {name(m)}{(i === 0 || m.endsWith("-01")) && <span className="ml-1 font-semibold text-muted">{m.slice(0, 4)}</span>}
          </button>
        ))}
      </div>
      <ol className="mt-3 space-y-3">
        {plan.weeks.filter((w) => monthOf(w) === cur).map((w) => (
          <Week key={w.from} week={w} first={w === plan.weeks[0]} open={open === w.from} toggle={() => setOpen(open === w.from ? null : w.from)} day={day} />
        ))}
      </ol>
    </section>
  );
}

function Week({ week: w, first, open, toggle, day }: { week: PlanWeek; first: boolean; open: boolean; toggle: () => void; day: (d: string) => string }) {
  const { locale, t } = useApp();
  const L = useL();
  const hours = (w.minutes / 60).toLocaleString(intlTag(locale), { maximumFractionDigits: 1 });
  return (
    <li className={`rounded-[22px] border bg-card ${first ? "border-pink" : "border-line"}`}>
      <button onClick={toggle} aria-expanded={open} className="flex w-full items-start gap-3 p-4 text-left sm:p-5">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="font-display text-base font-bold sm:text-lg">{day(w.days[0].date)}{w.days.length > 1 && ` – ${day(w.days[w.days.length - 1].date)}`}</span>
            <span className="text-[13px] font-semibold text-muted">{first ? L("эта неделя", "this week", "shu hafta") : STAGE[w.stage].name[locale]} · {hours} {L("ч", "h", "soat")}</span>
          </span>
          {w.marks.length > 0 && <span className="mt-2 flex flex-wrap gap-1.5">{w.marks.map((m, i) => <span key={i} className={`rounded-full px-2.5 py-1 text-xs font-bold ${TONE[m.kind]}`}>{m.title[locale]}</span>)}</span>}
          {!open && <span className="mt-2 block space-y-1 text-[15px] leading-snug text-muted">{w.focus.map((f, i) => <span key={i} className="block">{f[locale]}</span>)}</span>}
        </span>
        <ChevronDown size={20} className={`mt-1 shrink-0 text-muted transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ol className="divide-y divide-line border-t border-line px-4 sm:px-5">
          {w.days.map((d) => (
            <li key={d.date} className="py-3.5 sm:flex sm:gap-5">
              <p className="shrink-0 text-sm font-bold text-muted sm:w-28">{locale === "uz" ? ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"][noon(d.date).getDay()] : fmtDateL(noon(d.date), locale, { weekday: "short" })}, {day(d.date)}</p>
              <ul className="min-w-0 flex-1 space-y-2 max-sm:mt-2">
                {d.tasks.map((x) => (
                  <li key={x.id} className="flex gap-2.5 text-[15px] leading-snug">
                    <span title={t.tasks.area[x.area]} className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${AREA_COLOR[x.area]}`} />
                    <span className="min-w-0 flex-1">{x.title[locale]}</span>
                    <span className="shrink-0 text-[13px] font-semibold text-muted">{x.minutes} {t.tasks.min}</span>
                  </li>
                ))}
                {!d.tasks.length && <li className="text-[15px] text-muted">{L("День отдыха", "Rest day", "Dam olish kuni")}</li>}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}
