"use client";

import { uzOn } from "@/lib/lang";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { emptyProfile, today, useApp } from "@/lib/store";
import { universities } from "@/data/universities";
import type { Activity, StudentProfile, TestType } from "@/lib/types";
import { Picker } from "@/components/Picker";
import { homeName, homeOptions, isHomeCode } from "@/lib/countries";
import { cleanExtra, MAJORS, MAX_EXTRA, TRACKS, UNDECIDED, majorOf, testMajorsOf, trackOf } from "@/lib/fields";
import { FINAL_GRADES, finalGradeOf, gradYearOf, usualFinalGrade } from "@/lib/schoolYears";
import { FieldTest } from "@/components/FieldTest";
import { sortBySubjects, subjectsOf } from "@/lib/subjects";
import { AfterBachelorNote, SubjectPlaces, UniSuggest } from "@/components/UniSuggest";
import { UniPhoto } from "@/components/UniPhoto";
import Link from "next/link";
import { readConsent, saveConsent } from "@/lib/legal";

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

const TESTS: { type: TestType; max: number; step: number }[] = [
  { type: "SAT", max: 1600, step: 10 },
  { type: "ACT", max: 36, step: 1 },
  { type: "IELTS", max: 9, step: 0.5 },
  { type: "TOEFL", max: 120, step: 1 },
  { type: "DUOLINGO", max: 160, step: 5 },
];

export default function Onboarding() {
  const { profile, ready } = useApp();
  if (!ready) return null;
  return <OnboardingForm initial={profile} />;
}

function OnboardingForm({ initial }: { initial: StudentProfile | null }) {
  const { t, locale, saveProfile, updateExtra, extra, user, authReady, hasServer } = useApp();
  const O = t.onboarding;
  const router = useRouter();
  const [p, setP] = useState<StudentProfile>(() => initial ?? emptyProfile());
  // "Choose a field" on the dashboard opens the last step at once.
  const [step, setStepRaw] = useState(() => (typeof window !== "undefined" && window.location.search.includes("step=field") ? O.steps.length - 1 : 0));
  const [sawSchool, setSawSchool] = useState(step === 0);
  const [dir, setDir] = useState(1);
  const setStep = (v: number | ((s: number) => number)) =>
    setStepRaw((s) => {
      const n = typeof v === "function" ? v(s) : v;
      setDir(n >= s ? 1 : -1);
      return n;
    });
  /** Next, Back and the step bar: every step starts from its top. */
  const go = (n: number) => { if (n === 0) setSawSchool(true); setStep(n); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const [find, setFind] = useState("");
  const needle = find.trim().toLowerCase();
  /** Universities already on the list when the form opened come first (the order must not jump while choosing). */
  const [initialPicked] = useState(() => new Set((initial?.targets ?? []).map((x) => x.universityId)));
  const picked = new Set(p.targets.map((x) => x.universityId));
  const set = <K extends keyof StudentProfile>(k: K, v: StudentProfile[K]) => setP((s) => ({ ...s, [k]: v }));

  /** Country and grades decide the graduation year, so it follows them. It can still be typed in: a gap year is a choice. */
  const setSchool = (patch: Partial<Pick<StudentProfile, "country" | "grade" | "finalGrade">>) => setP((s) => { const n = { ...s, ...patch }; return { ...n, graduationYear: gradYearOf(n) }; });
  const final = finalGradeOf(p);
  const byGrades = gradYearOf(p);
  const home = isHomeCode(p.country) ? homeName(p.country, locale) : "";

  const testScore = (type: TestType) => p.tests.find((x) => x.type === type)?.score ?? "";
  const setTest = (type: TestType, v: string) => {
    const others = p.tests.filter((x) => x.type !== type);
    set("tests", v === "" ? others : [...others, { type, score: Number(v) }]);
  };

  const updateActivity = (id: string, patch: Partial<Activity>) =>
    set("activities", p.activities.map((a) => (a.id === id ? { ...a, ...patch } : a)));

  const countries = useMemo(() => homeOptions(locale), [locale]);
  const groups = Object.fromEntries(Object.values(TRACKS).map((x) => [x.id, x.group[locale]]));
  const track = trackOf(p);
  const extras = cleanExtra(p.major, p.extraMajors);
  const setMajor = (v: string) => setP((s) => ({ ...s, major: v, extraMajors: cleanExtra(v, s.extraMajors) }));
  /** An empty id removes the field at this place. */
  const setExtra = (i: number, v: string) => setP((s) => { const list = [...extras]; list[i] = v; return { ...s, extraMajors: cleanExtra(s.major, list.filter(Boolean)) }; });
  const subjects = useMemo(() => subjectsOf({ major: p.major, extraMajors: p.extraMajors }), [p.major, p.extraMajors]);
  const ranked = useMemo(() => sortBySubjects(universities, subjects), [subjects]);
  /** The field test exists only for "Not decided yet": it opens on that choice and from the dashboard card. */
  const [testing, setTesting] = useState(() => initial?.major === UNDECIDED && typeof window !== "undefined" && window.location.search.includes("test=1"));
  const suggested = testMajorsOf(p);
  /** Finish was pressed without a country or a field: show where. */
  const [missing, setMissing] = useState(false);

  const last = step === O.steps.length - 1;
  const [exams, setExams] = useState<Partial<Record<TestType, string>>>(() => ({ ...extra.examDates }));
  const ru = locale === "ru";
  const toggleFocus = (f: string) => set("focus", (p.focus ?? []).includes(f) ? (p.focus ?? []).filter((x) => x !== f) : [...(p.focus ?? []), f]);
  const [agreed, setAgreed] = useState(() => readConsent() !== null);
  const [minor, setMinor] = useState(() => readConsent()?.minor ?? true);
  const finish = () => {
    if (!agreed) return;
    // Both answers shape the plan, so they must come from the lists.
    if (!isHomeCode(p.country) || !majorOf(p)) {
      setMissing(true);
      go(isHomeCode(p.country) ? O.steps.length - 1 : 0);
      return;
    }
    saveConsent(minor);
    // The link to the field step skips the question about the last grade: then it stays unanswered.
    saveProfile(sawSchool ? { ...p, finalGrade: final } : p);
    const dates = Object.fromEntries(Object.entries(exams).filter(([, v]) => v)) as Partial<Record<TestType, string>>;
    updateExtra((e) => ({ ...e, examDates: { ...e.examDates, ...dates } }));
    // A guest is offered an account right away, while the filled-in profile is worth keeping. It can be skipped.
    router.push(authReady && hasServer && !user ? "/login?mode=up&next=/dashboard" : "/dashboard");
  };

  return (
    <div className="mx-auto max-w-2xl px-[var(--gut)] pt-5 sm:py-10">
      <h1 className="font-display text-[clamp(26px,7.6vw,32px)] font-bold tracking-tight sm:text-[44px]">{O.title}</h1>
      <p className="mt-3 text-sm font-semibold sm:hidden">{step + 1} / {O.steps.length} <span className="text-muted">·</span> {O.steps[step]}</p>
      <ol className="mt-1 flex gap-1.5 sm:mt-6 sm:gap-2">
        {O.steps.map((s, i) => (
          <li key={s} className="flex-1">
            <button onClick={() => go(i)} aria-label={s} aria-current={i === step ? "step" : undefined} className="w-full py-2.5 text-left sm:py-0">
              <div className="h-1.5 overflow-hidden rounded-full bg-line">
                <motion.div className="h-full bg-primary" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} />
              </div>
              <span className={`mt-2 hidden text-xs font-medium sm:block ${i === step ? "text-ink" : "text-muted"}`}>{s}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="card mt-2 overflow-hidden p-4 sm:mt-8 sm:p-6">
      <AnimatePresence mode="wait" initial={false} custom={dir}>
      <motion.div
        key={step}
        custom={dir}
        initial={{ opacity: 0, x: 40 * dir }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -40 * dir }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-5"
      >
        {step === 0 && (
          <>
            <Field label={O.name}><input className="input" autoComplete="given-name" enterKeyHint="next" value={p.name} onChange={(e) => set("name", e.target.value)} /></Field>
            <Picker label={O.country} placeholder={O.countryPh} value={p.country} options={countries} locale={locale} onChange={(v) => setSchool({ country: v })} error={missing && !isHomeCode(p.country) ? O.pickOne : undefined} />
            <div>
              <span className="label">{O.finalGrade}</span>
              <div className="flex flex-wrap gap-2">
                {FINAL_GRADES.map((g) => (
                  <button key={g} type="button" aria-pressed={final === g} disabled={g < p.grade} onClick={() => setSchool({ finalGrade: g })} className={`min-h-11 rounded-full border px-5 py-2 text-sm font-bold transition disabled:opacity-40 ${final === g ? "border-pink bg-pink text-on-primary" : "border-line hover:border-pink/60"}`}>{g}</button>
                ))}
              </div>
              <span className="mt-1 block text-xs text-muted">{home && `${O.finalUsual.replace("{c}", home).replace("{g}", String(usualFinalGrade(p.country, p.grade)))} `}{O.finalHint}</span>
            </div>
            <div className="grid grid-cols-2 items-end gap-3 sm:gap-4">
              <Field label={O.grade}>
                <select className="input" value={p.grade} onChange={(e) => { const grade = Number(e.target.value); setSchool({ grade, ...(p.finalGrade && p.finalGrade < grade ? { finalGrade: undefined } : {}) }); }}>
                  {[8, 9, 10, 11, 12, 13].map((g) => <option key={g}>{g}</option>)}
                </select>
              </Field>
              <Field label={O.gradYear}>
                <input className="input" type="number" inputMode="numeric" value={p.graduationYear} onChange={(e) => set("graduationYear", Number(e.target.value))} />
              </Field>
            </div>
            {p.graduationYear !== byGrades && (
              <p className="text-sm text-muted">{O.yearDiffers.replace("{y}", String(byGrades))}{" "}<button type="button" className="font-bold text-pink hover:underline" onClick={() => set("graduationYear", byGrades)}>{O.yearFix.replace("{y}", String(byGrades))}</button></p>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <Field label={O.curriculum}>
              <select className="input" value={p.curriculum} onChange={(e) => set("curriculum", e.target.value as StudentProfile["curriculum"])}>
                {Object.entries(O.curricula).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label={O.gpa} hint={O.gpaHint}>
              <input className="input" type="number" inputMode="decimal" min={0} max={100} value={p.gpa ?? ""} onChange={(e) => set("gpa", e.target.value === "" ? null : Number(e.target.value))} />
            </Field>
            <label className="flex items-center gap-3 text-[15px]">
              <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={p.nativeEnglish} onChange={(e) => set("nativeEnglish", e.target.checked)} />
              {O.native}
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-sm text-muted">{O.testsHint}</p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {TESTS.map((x) => (
                <Field key={x.type} label={x.type === "DUOLINGO" ? "Duolingo" : x.type}>
                  <input className="input" type="number" inputMode="decimal" min={0} max={x.max} step={x.step} placeholder={`max ${x.max}`} value={testScore(x.type)} onChange={(e) => setTest(x.type, e.target.value)} />
                </Field>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <span className="label">{O.prepHours}</span>
              <div className="flex flex-wrap gap-2">
                {[3, 5, 8, 12, 20].map((h) => (
                  <button key={h} type="button" onClick={() => set("hoursPerWeek", h)} className={`rounded-full border px-4 py-2 text-sm font-bold transition ${p.hoursPerWeek === h ? "border-pink bg-pink text-on-primary" : "border-line hover:border-pink/60"}`}>
                    {h}{ru ? " ч" : uzOn() ? " soat" : " h"}
                  </button>
                ))}
                <input aria-label={O.prepHours} className="input !w-24" type="number" inputMode="numeric" min={1} max={60} value={p.hoursPerWeek} onChange={(e) => set("hoursPerWeek", Math.max(1, Number(e.target.value) || 1))} />
              </div>
              <span className="mt-1 block text-xs text-muted">{ru ? `Это примерно ${Math.round((p.hoursPerWeek * 60) / 7)} минут в день. План не даст больше, чем ты реально тянешь.` : uzOn() ? `Kuniga taxminan ${Math.round((p.hoursPerWeek * 60) / 7)} daqiqa. Reja bundan koʻpini hech qachon soʻramaydi.` : `About ${Math.round((p.hoursPerWeek * 60) / 7)} minutes a day. The plan never asks for more than that.`}</span>
            </div>
            <div>
              <span className="label">{ru ? "Когда планируешь сдавать экзамены?" : uzOn() ? "Imtihonlarni qachon topshirmoqchisan?" : "When do you plan to take your exams?"}</span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(["SAT", "IELTS", "TOEFL"] as TestType[]).map((x) => (
                  <Field key={x} label={x}>
                    <input className="input" type="date" min={today()} value={exams[x] ?? ""} onChange={(e) => setExams((s) => ({ ...s, [x]: e.target.value }))} />
                  </Field>
                ))}
              </div>
              <span className="mt-1 block text-xs text-muted">{ru ? "Не знаешь? Оставь пустым, я сам предложу дату под твой темп." : uzOn() ? "Bilmaysanmi? Boʻsh qoldir, men senga mos sanani taklif qilaman." : "Not sure? Leave it empty and I'll suggest a date for your pace."}</span>
            </div>
            <div>
              <span className="label">{ru ? "Что сейчас даётся сложнее всего?" : uzOn() ? "Hozir eng qiyini nima?" : "What feels hardest right now?"}</span>
              <div className="flex flex-wrap gap-2">
                {(ru ? ["SAT / математика", "Английский", "Эссе", "Свой проект и ниша", "Деньги и гранты", "Выбор вузов", "Не знаю, с чего начать", "Тайм-менеджмент"] : uzOn() ? ["SAT / matematika", "Ingliz tili", "Esse", "Oʻz loyiham va nisha", "Pul va grantlar", "Universitet tanlash", "Nimadan boshlashni bilmayman", "Vaqtni boshqarish"] : ["SAT / math", "English", "Essays", "My own project", "Money and scholarships", "Choosing universities", "Where to start", "Time management"]).map((f) => {
                  const on = (p.focus ?? []).includes(f);
                  return <button key={f} type="button" aria-pressed={on} onClick={() => toggleFocus(f)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-pink bg-accent-soft" : "border-line text-muted hover:text-ink"}`}>{f}</button>;
                })}
              </div>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            {p.activities.map((a) => (
              <div key={a.id} className="space-y-3 rounded-2xl border border-line p-4">
                <input className="input" placeholder={O.activityTitle} value={a.title} onChange={(e) => updateActivity(a.id, { title: e.target.value })} />
                <div className="grid gap-3 sm:grid-cols-3">
                  <select className="input" value={a.category} onChange={(e) => updateActivity(a.id, { category: e.target.value as Activity["category"] })}>
                    {Object.entries(O.categories).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  <select className="input" value={a.level} onChange={(e) => updateActivity(a.id, { level: e.target.value as Activity["level"] })}>
                    {Object.entries(O.levels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  <input className="input" type="number" inputMode="numeric" min={0} title={O.hours} aria-label={O.hours} value={a.hoursPerWeek} onChange={(e) => updateActivity(a.id, { hoursPerWeek: Number(e.target.value) })} />
                </div>
                <button className="-mx-2 px-2 py-2 text-sm font-semibold text-bad" onClick={() => set("activities", p.activities.filter((x) => x.id !== a.id))}>{O.remove}</button>
              </div>
            ))}
            <button
              className="btn-ghost max-sm:w-full"
              onClick={() => set("activities", [...p.activities, { id: newId(), title: "", category: "olympiad", level: "school", hoursPerWeek: 2 }])}
            >
              + {O.addActivity}
            </button>
          </>
        )}

        {step === 5 && (
          <>
            <div>
              <Picker label={O.major} placeholder={O.majorPh} value={p.major} options={MAJORS} groups={groups} locale={locale} onChange={(v) => { setMajor(v); if (v === UNDECIDED) setTesting(true); }} error={missing && !majorOf(p) ? O.pickOne : undefined} />
              <p className="mt-2 text-sm text-muted">{track ? <><span className="font-semibold text-ink">{O.majorEffect}</span> {track.signal[locale]}.</> : O.majorHint}</p>
              {p.major === UNDECIDED && (
                <div className="mt-3 rounded-2xl border border-pink/40 bg-accent-soft p-4">
                  <p className="text-[15px] font-bold">{suggested.length ? O.testDone : O.testLead}</p>
                  {suggested.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {suggested.map((m) => <button key={m.id} type="button" className="chip !whitespace-normal bg-card text-left" onClick={() => set("major", m.id)}>{m.label[locale]}</button>)}
                    </div>
                  )}
                  <button type="button" className={`mt-3 max-sm:w-full ${suggested.length ? "btn-ghost" : "btn-primary"}`} onClick={() => setTesting(true)}>{suggested.length ? O.testOpen : O.testStart}</button>
                </div>
              )}
              <FieldTest open={testing} onClose={() => setTesting(false)} locale={locale} onResult={(ids) => set("testMajors", ids)} onPick={(ids) => { setP((s) => ({ ...s, major: ids[0], extraMajors: ids.slice(1) })); setTesting(false); }} />
            </div>
            {track && Array.from({ length: Math.min(MAX_EXTRA, extras.length + 1) }, (_, i) => (
              <Picker key={i} label={O.extraMajor} placeholder={O.extraMajorPh} value={extras[i] ?? ""} options={MAJORS.filter((m) => m.track && m.id !== p.major && !extras.some((x, j) => x === m.id && j !== i))} groups={groups} locale={locale} onChange={(v) => setExtra(i, v)} onClear={extras[i] ? () => setExtra(i, "") : undefined} />
            ))}
            <label className="flex items-center gap-3 text-[15px]">
              <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={p.needsFinancialAid} onChange={(e) => set("needsFinancialAid", e.target.checked)} />
              {O.aid}
            </label>
            <div>
              <span className="label">{O.chooseUnis} · {p.targets.length}</span>
              {subjects.length > 0 && <div className="mb-3">{p.targets.length < 6 && <UniSuggest profile={p} onAdd={(add) => set("targets", [...p.targets, ...add])} />}<AfterBachelorNote profile={p} locale={locale} className="mt-3" /></div>}
              <div className="relative mb-3">
                <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input className="input !rounded-full !pl-11" type="search" enterKeyHint="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={t.unis.search} aria-label={t.unis.search} />
              </div>
              <div className="grid max-h-[58dvh] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:max-h-[420px] sm:grid-cols-3">
                {(needle ? ranked.filter((u) => u.name.toLowerCase().includes(needle)) : [...ranked.filter((u) => initialPicked.has(u.id)), ...ranked.filter((u) => !initialPicked.has(u.id))]).map((u) => {
                  const target = picked.has(u.id) ? p.targets.find((x) => x.universityId === u.id) : undefined;
                  return (
                    <div key={u.id} className={`overflow-hidden rounded-2xl border-2 transition ${target ? "border-pink" : "border-transparent"}`}>
                      <button
                        type="button"
                        aria-pressed={!!target}
                        onClick={() => set("targets", target ? p.targets.filter((x) => x.universityId !== u.id) : [...p.targets, { universityId: u.id, tier: "dream" }])}
                        className="on-photo group relative block w-full text-left"
                      >
                        <UniPhoto id={u.id} className="aspect-[4/3]" />
                        <span className={`absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full text-sm font-bold ${target ? "bg-pink text-on-primary" : "bg-paper/70 text-ink"}`}>{target ? "✓" : "+"}</span>
                        <span className="absolute inset-x-2 bottom-1.5 text-sm font-bold leading-tight">{u.name.replace(/ \(.*\)/, "")}</span>
                      </button>
                      <SubjectPlaces id={u.id} subjects={subjects} locale={locale} className="px-2 py-1.5 text-xs font-semibold leading-snug" />
                      {target && (
                        <select
                          aria-label={O.chooseUnis}
                          className="w-full bg-pink px-2 py-1.5 text-xs font-bold text-on-primary outline-none"
                          value={target.tier}
                          onChange={(e) => set("targets", p.targets.map((x) => (x.universityId === u.id ? { ...x, tier: e.target.value as typeof x.tier } : x)))}
                        >
                          {Object.entries(O.tiers).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </motion.div>
      </AnimatePresence>
      </div>

      {last && <ConsentBox agreed={agreed} setAgreed={setAgreed} minor={minor} setMinor={setMinor} />}

      {/* On phones the buttons stay under the thumb. */}
      <div className="sticky bottom-0 z-20 -mx-[var(--gut)] mt-4 flex justify-between gap-3 border-t border-line bg-paper/95 px-[var(--gut)] pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:static sm:mx-0 sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <button className={`btn-ghost ${step === 0 ? "max-sm:hidden sm:invisible" : ""}`} onClick={() => go(Math.max(0, step - 1))}>← {O.back}</button>
        {last ? (
          <button className="btn-primary disabled:opacity-40 max-sm:flex-1" onClick={finish} disabled={!agreed}>{O.finish} →</button>
        ) : (
          <button className="btn-primary max-sm:flex-1" onClick={() => go(step + 1)}>{O.next} →</button>
        )}
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

function ConsentBox({ agreed, setAgreed, minor, setMinor }: { agreed: boolean; setAgreed: (v: boolean) => void; minor: boolean; setMinor: (v: boolean) => void }) {
  const { locale } = useApp();
  const ru = locale === "ru";
  const a = "font-bold text-pink hover:underline";
  return (
    <div className="card mt-4 space-y-3 p-4 text-sm sm:mt-6 sm:p-5">
      <div className="flex flex-wrap gap-2">
        {([[true, ru ? "Мне меньше 18" : uzOn() ? "Men 18 yoshga toʻlmaganman" : "I am under 18"], [false, ru ? "Мне 18 или больше" : uzOn() ? "Men 18 yosh yoki undan kattaman" : "I am 18 or older"]] as const).map(([v, label]) => (
          <button key={label} type="button" onClick={() => setMinor(v)} className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${minor === v ? "border-pink bg-accent-soft" : "border-line text-muted"}`}>{label}</button>
        ))}
      </div>
      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--pink)]" />
        <span className="text-ink/85">
          {ru ? "Я принимаю " : uzOn() ? "Men " : "I accept the "}
          <Link href="/legal/offer" target="_blank" className={a}>{ru ? "Публичную оферту" : uzOn() ? "Ommaviy oferta" : "Terms"}</Link>
          {ru ? ", " : uzOn() ? ", " : ", "}
          <Link href="/legal/privacy" target="_blank" className={a}>{ru ? "Политику конфиденциальности" : uzOn() ? "Maxfiylik siyosati" : "Privacy Policy"}</Link>
          {ru ? " и даю " : uzOn() ? "ni qabul qilaman va " : " and give "}
          <Link href="/legal/consent" target="_blank" className={a}>{ru ? "согласие на обработку персональных данных" : uzOn() ? "shaxsga doir maʼlumotlarni qayta ishlashga rozilik" : "consent to personal data processing"}</Link>
          {!ru && uzOn() && " beraman."}
                  {minor && (ru ? ". Мой родитель или законный представитель ознакомился с документами и согласен." : uzOn() ? " Ota-onam yoki qonuniy vakilim bu hujjatlarni oʻqib chiqqan va rozi." : ". My parent or legal guardian has read these documents and agrees.")}
        </span>
      </label>
    </div>
  );
}
