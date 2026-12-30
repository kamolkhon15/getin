"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowRight, CheckCircle2, GraduationCap, ListChecks, Map, Repeat2, Sparkles, TriangleAlert, Undo2, X } from "lucide-react";
import { today, useApp } from "@/lib/store";
import { restoreNiche, switchField, undoSwitch, type FieldOffer } from "@/lib/fieldChange";
import { cleanExtra, majorName, majorOf, MAJORS, trackOf, TRACKS, UNDECIDED, ukTests, shortUni } from "@/lib/fields";
import { subjectName, subjectPlace, subjectsOf, suggestUnis } from "@/lib/subjects";
import { universityById } from "@/data/universities";
import { daysUntil } from "@/data/events";
import { buildPlan } from "@/lib/plan";
import type { Extra } from "@/lib/store";
import type { Locale, StudentProfile, University } from "@/lib/types";
import { Picker } from "./Picker";
import { Sheet } from "./Sheet";
import { AfterBachelorNote } from "./UniSuggest";

interface Request extends FieldOffer {
  /** The profile form: its unsaved answers, already with the new field. */
  form?: StudentProfile;
  /** Called with the profile to go on with, whichever way the student decided. */
  then?: (p: StudentProfile) => void;
}
const OPEN = "getin:field";
/** Opens "your profile will change" from anywhere. Nothing is saved until the student confirms. */
export const openFieldSwitch = (r: Request = {}) => window.dispatchEvent(new CustomEvent(OPEN, { detail: r }));

const say = (l: Locale) => (ru: string, en: string, uz: string) => (l === "ru" ? ru : l === "uz" ? uz : en);
const nameOf = (id: string, l: Locale) => majorName({ major: id }, l) || say(l)("не выбрана", "not chosen", "tanlanmagan");
const uniName = (u: University, biz: boolean) => `${u.name.replace(/ \(.*\)/, "")}${biz && u.id === "upenn" ? " (Wharton)" : ""}`;
const groupsOf = (l: Locale) => Object.fromEntries(Object.values(TRACKS).map((x) => [x.id, x.group[l]]));

/** The first task of the field that really stands in the plan, with its day: the student can open that day and see it. */
function firstTask(p: StudentProfile, extra: Extra, done: string[], l: Locale) {
  const unis = p.targets.flatMap((t) => universityById(t.universityId) ?? []);
  for (const w of buildPlan(p, unis, extra, done, today()).weeks) for (const d of w.days) {
    const x = d.tasks.find((t) => t.area === "subject");
    if (x) return `${d.date === today() ? say(l)("Сегодня", "Today", "Bugun") : `${d.date.slice(8, 10)}.${d.date.slice(5, 7)}`}: ${x.title[l]}`;
  }
  return null;
}

export function FieldSwitch() {
  const { locale, profile } = useApp();
  const [req, setReq] = useState<{ n: number; r: Request } | null>(null);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const L = say(locale);
  useEffect(() => {
    const show = (e: Event) => { setReq((x) => ({ n: (x?.n ?? 0) + 1, r: (e as CustomEvent<Request>).detail })); setDone(false); setOpen(true); };
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);
  if (!profile) return null;
  return (
    <Sheet open={open} onClose={() => setOpen(false)} closeLabel={L("Закрыть", "Close", "Yopish")}
      title={done ? L("Профиль обновлён", "Profile updated", "Profil yangilandi") : req?.r.to ? L("Профиль поменяется", "Your profile will change", "Profiling oʻzgaradi") : L("Сменить сферу", "Change your field", "Sohani oʻzgartirish")}>
      {req && open && (done
        ? <Changes onLeave={() => setOpen(false)} />
        : <Form key={req.n} req={req.r} saved={profile} onClose={() => setOpen(false)} onDone={() => setDone(true)} />)}
    </Sheet>
  );
}

function Form({ req, saved, onClose, onDone }: { req: Request; saved: StudentProfile; onClose: () => void; onDone: () => void }) {
  const { locale, extra, done, saveProfile, updateExtra } = useApp();
  const L = say(locale);
  const base = req.form ?? saved;
  const [to, setTo] = useState(req.to ?? "");
  const [both, setBoth] = useState(false);
  const oldTrack = trackOf(saved);
  const project = extra.niche?.chosen ?? null;
  /** The student's own answer about the project; until then a new area of study suggests a new project. */
  const [fresh, setFresh] = useState<boolean | null>(null);
  const [drop, setDrop] = useState<string[]>([]);
  const [add, setAdd] = useState<string[]>(req.unis ?? []);

  const next = useMemo<StudentProfile>(() => {
    const also = [...(both ? [saved.major] : []), ...(req.also ?? []), ...(base.extraMajors ?? [])];
    return { ...base, major: to, extraMajors: cleanExtra(to, also) };
  }, [base, both, req.also, saved.major, to]);
  const track = trackOf(next);
  const newNiche = fresh ?? track?.niche !== oldTrack?.niche;
  const biz = track?.id === "biz";
  const subject = subjectsOf(next)[0];
  const offers = useMemo(() => {
    if (!to) return [];
    const named = (req.unis ?? []).flatMap((id) => universityById(id) ?? []);
    const more = suggestUnis(next).map((x) => x.uni).filter((u) => !named.includes(u));
    return [...named, ...more].filter((u) => !next.targets.some((t) => t.universityId === u.id)).slice(0, Math.max(4, named.length));
  }, [next, req.unis, to]);
  const mine = next.targets.flatMap((t) => universityById(t.universityId) ?? []);
  const tests = track ? ukTests(next, mine.filter((u) => !drop.includes(u.id))) : [];
  // Worked out for the profile as it will be, so the day shown here is the day in the plan afterwards.
  const task = useMemo(() => {
    if (!to) return null;
    const r = switchField(saved, next, extra, { add, drop, newNiche }, today());
    return firstTask(r.profile, r.extra, done, locale);
  }, [add, done, drop, extra, locale, newNiche, next, saved, to]);
  const changed = !!track && to !== saved.major;

  const apply = () => {
    if (!changed) return;
    const r = switchField(saved, next, extra, { add, drop, newNiche }, today());
    saveProfile(r.profile);
    // Worked out again on the newest state: the page may have written something meanwhile.
    updateExtra((e) => switchField(saved, next, e, { add, drop, newNiche }, r.extra.fieldChange!.date, r.extra.fieldChange!.at).extra);
    onDone();
    req.then?.(r.profile);
  };
  const keep = () => {
    onClose();
    // The other answers of the form are still saved, only the field stays.
    if (req.form) req.then?.({ ...req.form, major: saved.major, extraMajors: cleanExtra(saved.major, saved.extraMajors) });
  };
  const flip = (list: string[], set: (v: string[]) => void, id: string) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const place = (u: University) => (subject ? subjectPlace(u.id, subject) : undefined);

  return (
    <div className="pb-2">
      {to && (
        <p className="flex gap-3 rounded-2xl bg-warn-soft p-3.5 text-sm font-semibold leading-snug text-warn">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" />
          {L("Сейчас ещё ничего не сохранено. Проверь, что поменяется, и подтверди.", "Nothing is saved yet. Check what will change and confirm.", "Hozircha hech narsa saqlanmadi. Nima oʻzgarishini koʻrib, tasdiqla.")}
        </p>
      )}
      <p className="mt-4 text-sm text-muted">{L("Сейчас в профиле", "In your profile now", "Hozir profilda")}: <span className={`font-semibold text-ink ${changed ? "line-through decoration-muted" : ""}`}>{nameOf(saved.major, locale)}</span></p>
      <div className="mt-3">
        <Picker label={L("Новая сфера", "New field", "Yangi soha")} placeholder={L("Выбери из списка", "Choose from the list", "Roʻyxatdan tanla")} value={to} options={MAJORS.filter((m) => m.track && m.id !== saved.major)} groups={groupsOf(locale)} locale={locale} onChange={(v) => { setTo(v); setAdd(req.unis ?? []); }} />
      </div>

      {changed && (
        <>
          {!!oldTrack && saved.major !== UNDECIDED && (
            <Check on={both} onChange={() => { setBoth(!both); setAdd(req.unis ?? []); }}>
              {L(`Оставить «${nameOf(saved.major, locale)}» второй сферой`, `Keep ${nameOf(saved.major, locale)} as a second field`, `«${nameOf(saved.major, locale)}»ni ikkinchi soha qilib qoldirish`)}
            </Check>
          )}
          <Part Icon={ListChecks} title={L("Задачи дня", "Daily tasks", "Kunlik vazifalar")}>{task ?? track.signal[locale]}</Part>
          <Part Icon={Map} title={L("Дорожная карта", "Roadmap", "Reja")}>
            {track.contest.title[locale]}. {track.project[locale]}.
            {tests.length > 0 && <> {L("Тесты", "Tests", "Testlar")}: {tests.map((x) => `${shortUni(x.uni)} ${x.test}`).join(", ")}.</>}
          </Part>
          <Part Icon={Sparkles} title={L("Ниша", "Niche", "Nisha")}>
            {project ? (
              <span className="mt-2 grid gap-2">
                <Choice on={newNiche} onClick={() => setFresh(true)} title={L("Подобрать новый проект под эту сферу", "Find a new project for this field", "Shu sohaga yangi loyiha topish")} text={L(`«${project.title}» сохранится в «Прошлых проектах», его можно вернуть.`, `“${project.title}” moves to Past projects and can be brought back.`, `«${project.title}» «Oldingi loyihalar»da saqlanadi, uni qaytarish mumkin.`)} />
                <Choice on={!newNiche} onClick={() => setFresh(false)} title={L("Оставить нынешний проект", "Keep the current project", "Hozirgi loyihani qoldirish")} text={project.title} />
              </span>
            ) : L("Идеи проекта подберём заново под эту сферу.", "Project ideas will be picked again for this field.", "Loyiha gʻoyalari shu sohaga qayta tanlanadi.")}
          </Part>
          <Part Icon={GraduationCap} title={L("Вузы", "Universities", "Universitetlar")}>
            {subject && <>{L("Место в QS по предмету", "QS place in the subject", "Fan boʻyicha QS oʻrni")} «{subjectName(subject, locale)}». {L("Сними галочку, чтобы убрать вуз из списка.", "Untick a university to take it off your list.", "Roʻyxatdan olib tashlash uchun belgini ol.")}</>}
            <span className="mt-2 block divide-y divide-line rounded-2xl border border-line px-3">
              {mine.map((u) => <Uni key={u.id} on={!drop.includes(u.id)} onChange={() => flip(drop, setDrop, u.id)} name={uniName(u, biz)} place={place(u)} locale={locale} />)}
              {offers.map((u) => <Uni key={u.id} on={add.includes(u.id)} onChange={() => flip(add, setAdd, u.id)} name={uniName(u, biz)} place={place(u)} locale={locale} fresh />)}
            </span>
            <AfterBachelorNote profile={next} locale={locale} className="mt-3" />
          </Part>
        </>
      )}

      <div className="sticky bottom-[calc(-1.25rem-env(safe-area-inset-bottom))] -mx-1 mt-5 flex flex-col gap-2 bg-card px-1 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 max-sm:[&>button]:!py-2.5 sm:-bottom-6 sm:flex-row-reverse">
        <button onClick={apply} disabled={!changed} className="btn-primary flex-1 disabled:opacity-40">{L("Обновить профиль", "Update my profile", "Profilni yangilash")}</button>
        <button onClick={keep} className="btn-ghost flex-1">{L("Оставить как было", "Leave it as it was", "Avvalgidek qoldirish")}</button>
      </div>
    </div>
  );
}

function Part({ Icon, title, children }: { Icon: typeof Map; title: string; children: ReactNode }) {
  return (
    <div className="mt-4 flex gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-pink"><Icon size={17} /></span>
      <div className="min-w-0 flex-1 text-sm leading-snug text-muted"><p className="mb-0.5 text-[15px] font-bold text-ink">{title}</p>{children}</div>
    </div>
  );
}
function Check({ on, onChange, children }: { on: boolean; onChange: () => void; children: ReactNode }) {
  return <label className="mt-3 flex cursor-pointer items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={on} onChange={onChange} className="h-5 w-5 shrink-0 accent-[var(--pink)]" /><span>{children}</span></label>;
}
function Choice({ on, onClick, title, text }: { on: boolean; onClick: () => void; title: string; text: string }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`rounded-2xl border p-3 text-left ${on ? "border-pink bg-accent-soft" : "border-line"}`}>
      <span className="block font-bold text-ink">{title}</span><span className="mt-0.5 block text-[13px]">{text}</span>
    </button>
  );
}
function Uni({ on, onChange, name, place, locale, fresh }: { on: boolean; onChange: () => void; name: string; place?: string; locale: Locale; fresh?: boolean }) {
  const L = say(locale);
  return (
    <label className="flex cursor-pointer items-center gap-3 py-2.5">
      <input type="checkbox" checked={on} onChange={onChange} className="h-5 w-5 shrink-0 accent-[var(--pink)]" />
      <span className={`min-w-0 flex-1 font-semibold ${on ? "text-ink" : ""}`}>{name}{fresh && <span className="ml-2 whitespace-nowrap text-xs font-bold text-pink">{L("предлагаем", "suggested", "tavsiya")}</span>}</span>
      <span className="shrink-0 text-xs font-bold">{place ? `№ ${place.replace(/^=/, "")}` : L("нет в списке", "not listed", "roʻyxatda yoʻq")}</span>
    </label>
  );
}

/** What the last change did, with links to the places where it can be seen. */
function Changes({ onLeave }: { onLeave?: () => void }) {
  const { locale, profile, extra, done, saveProfile, updateExtra } = useApp();
  const L = say(locale);
  const c = extra.fieldChange;
  const task = useMemo(() => (profile ? firstTask(profile, extra, done, locale) : null), [done, extra, locale, profile]);
  const track = trackOf(profile);
  if (!c || !profile || !track) return null;
  const biz = track.id === "biz";
  const names = (ids: string[]) => ids.flatMap((id) => universityById(id) ?? []).map((u) => uniName(u, biz)).join(", ");
  const rows: [string, string, string][] = [
    ["/tasks", L("Задачи", "Tasks", "Vazifalar"), task ?? track.signal[locale]],
    ["/roadmap", L("План", "Plan", "Reja"), track.contest.title[locale]],
    ...(c.added.length || c.dropped.length ? [["/universities", L("Вузы", "Universities", "Universitetlar"), [c.added.length ? `+ ${names(c.added)}` : "", c.dropped.length ? `− ${names(c.dropped.map((d) => d.universityId))}` : ""].filter(Boolean).join(" · ")] as [string, string, string]] : []),
    ["/niche", L("Ниша", "Niche", "Nisha"), extra.niche?.chosen?.title ?? L("Подбери новый проект под эту сферу", "Find a new project for this field", "Shu sohaga yangi loyiha top")],
  ];
  const undo = () => {
    const r = undoSwitch(profile, extra, today());
    saveProfile(r.profile);
    updateExtra((e) => undoSwitch(profile, e, today()).extra);
    onLeave?.();
  };
  return (
    <div className={onLeave ? "pb-4" : ""}>
      <p className="text-[15px] font-semibold leading-snug"><span className="text-muted line-through">{nameOf(c.from, locale)}</span> <ArrowRight size={15} className="mx-0.5 inline text-pink" /> {nameOf(c.to, locale)}</p>
      <ul className={`mt-3 ${onLeave ? "divide-y divide-line" : "grid gap-x-6 sm:grid-cols-2"}`}>
        {rows.map(([href, k, v]) => (
          <li key={href}>
            <Link href={href} onClick={onLeave} className="group flex items-start gap-2.5 py-2.5 text-sm leading-snug">
              <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-mint" />
              <span className="min-w-0 flex-1"><b>{k}.</b> <span className="text-muted group-hover:text-ink">{v}</span></span>
              <ArrowRight size={15} className="mt-0.5 shrink-0 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
      <div className={`mt-3 flex flex-wrap items-center gap-2 ${onLeave ? "max-sm:flex-col max-sm:items-stretch" : ""}`}>
        {!extra.niche?.chosen && <Link href="/niche" onClick={onLeave} className="btn-primary !py-2.5 text-sm"><Sparkles size={16} /> {L("Подобрать новую нишу", "Find a new niche", "Yangi nisha topish")}</Link>}
        {onLeave && <button onClick={onLeave} className="btn-ghost !py-2.5 text-sm">{L("Готово", "Done", "Tayyor")}</button>}
        <button onClick={undo} className="btn !py-2.5 text-sm text-muted hover:text-ink"><Undo2 size={15} /> {L("Вернуть как было", "Undo the change", "Avvalgisini qaytarish")}</button>
      </div>
    </div>
  );
}

/** The note on the overview after a change: stays for two weeks or until it is closed. */
export function FieldChanged({ className = "" }: { className?: string }) {
  const { locale, profile, extra, updateExtra } = useApp();
  const L = say(locale);
  const c = extra.fieldChange;
  if (!c || c.hidden || !profile || profile.major !== c.to || daysUntil(today(), c.date) > 14) return null;
  return (
    <section className={`relative rounded-[22px] border border-mint/40 bg-good-soft/40 p-4 sm:p-6 ${className}`}>
      <h2 className="pr-10 font-display text-lg font-bold">{L("Профиль перестроен под новую сферу", "Your profile now follows the new field", "Profiling yangi sohaga moslandi")}</h2>
      <button onClick={() => updateExtra((e) => (e.fieldChange ? { ...e, fieldChange: { ...e.fieldChange, hidden: true } } : e))} aria-label={L("Скрыть", "Hide", "Yashirish")} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-muted hover:text-ink"><X size={17} /></button>
      <div className="mt-2"><Changes /></div>
    </section>
  );
}

/** Top of the profile page: the field in use, what it was, and the way to change it. */
export function FieldNow() {
  const { locale, profile, extra } = useApp();
  const L = say(locale);
  if (!profile || !majorOf(profile)?.track) return null;
  const c = extra.fieldChange?.to === profile.major ? extra.fieldChange : null;
  const second = cleanExtra(profile.major, profile.extraMajors).map((x) => nameOf(x, locale)).join(", ");
  return (
    <section className="card mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:p-5">
      <div className="min-w-0 flex-1 basis-56">
        <p className="eyebrow">{L("Моя сфера", "My field", "Mening soham")}</p>
        <p className="mt-1 font-display text-xl font-bold leading-tight">{nameOf(profile.major, locale)}{second && <span className="text-muted"> + {second}</span>}</p>
        {c && <p className="mt-1 text-[13px] text-muted">{L("Было", "Before", "Avval")}: {nameOf(c.from, locale)} · {c.date.slice(8, 10)}.{c.date.slice(5, 7)}</p>}
        <p className="mt-1 text-[13px] text-muted">{L("Проект", "Project", "Loyiha")}: {extra.niche?.chosen?.title ?? L("ещё не выбран", "not chosen yet", "hali tanlanmagan")}</p>
      </div>
      <button onClick={() => openFieldSwitch()} className="btn-ghost !py-2.5 text-sm max-sm:w-full"><Repeat2 size={16} /> {L("Сменить сферу", "Change field", "Sohani oʻzgartirish")}</button>
    </section>
  );
}

/** Projects put away with an earlier field. */
export function PastProjects() {
  const { locale, profile, extra, updateExtra } = useApp();
  const L = say(locale);
  const list = extra.pastNiches ?? [];
  if (!list.length || !profile) return null;
  return (
    <section className="card mt-4 p-4 sm:p-6">
      <h2 className="font-display text-xl font-bold">{L("Прошлые проекты", "Past projects", "Oldingi loyihalar")}</h2>
      <ul className="mt-3 divide-y divide-line">
        {list.map((x) => (
          <li key={x.at} className="flex flex-wrap items-center gap-3 py-3">
            <span className="min-w-0 flex-1 basis-52"><span className="block font-semibold leading-snug">{x.niche.chosen?.title}</span><span className="text-[13px] text-muted">{nameOf(x.major, locale)}</span></span>
            <button onClick={() => updateExtra((e) => restoreNiche(e, x.at, profile.major, today()))} className="btn-ghost !py-2 text-sm"><Undo2 size={15} /> {L("Вернуть", "Bring back", "Qaytarish")}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
