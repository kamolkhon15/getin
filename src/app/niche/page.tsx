"use client";

import { uzOn } from "@/lib/lang";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Bot, Check, ChevronDown, Copy, Flag, Lightbulb, NotebookPen, RefreshCw, Rocket, Sparkles, Target, Wand2 } from "lucide-react";
import { useApp, today } from "@/lib/store";
import { projectStepsDone } from "@/lib/brain";
import { usePlan } from "@/lib/usePlan";
import { useAI } from "@/lib/ai";
import { askLater } from "@/lib/mentorBus";
import { AskMentor } from "@/components/AskMentor";
import { TYPES, nt, activeMilestone, activityLine, buildMilestones, currentWeek, guessField, nicheProgress, planPrompt, sanitizeIdeas, sanitizePlan } from "@/lib/niche";
import { NICHE_RULES, cleanAnswers, developPrompt, localIdeas, nicheBrief, pickCores, questionDone, questionsFor, type Feedback } from "@/lib/nicheIdeas";
import type { NicheIdea, NicheState } from "@/lib/types";
import { Bar, Page, PageHead, Tick } from "@/components/kit";
import { Ring } from "@/components/motion";
import { PastProjects } from "@/components/FieldSwitch";
import { PlanEmpty } from "@/components/PlanEmpty";

const emptyNiche = (): NicheState => ({ answers: {}, ideas: [], chosen: null, milestones: [], doneTasks: [], log: [], startedAt: null, source: "local" });
const TYPE_COLOR: Record<string, string> = { research: "bg-lilac", product: "bg-pink", social: "bg-mint", creative: "bg-warn", startup: "bg-hot" };

export default function NichePage() {
  const { locale, profile, ready, extra, updateExtra } = useApp();
  const plan = usePlan();
  const ai = useAI();
  const ru = locale === "ru";
  const niche = extra.niche ?? emptyNiche();
  // The saved ideas arrive a moment after the page, so the start screen is worked out each time until the student moves on.
  const [picked, setMode] = useState<"intro" | "consult" | "ideas" | null>(null);
  const mode = picked ?? (niche.ideas.length ? "ideas" : "intro");
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  if (!ready) return null;
  if (!profile) return <PlanEmpty text={ru ? "Сначала заполни профиль: ниша строится под тебя и твои вузы." : uzOn() ? "Avval profilni toʻldir: nisha senga va universitetlaringga qarab tanlanadi." : "Fill in your profile first: the niche is built around you and your universities."} />;

  const save = (fn: (n: NicheState) => NicheState) => updateExtra((e) => ({ ...e, niche: fn(e.niche ?? emptyNiche()) }));

  const generate = async (answers: NicheState["answers"], feedback?: Feedback) => {
    setBusy(ru ? "Ищу идею, которой нет ни у кого…" : uzOn() ? "Hech kimda yoʻq gʻoyani qidiryapman…" : "Looking for an idea nobody else has…");
    setNote(null);
    // New answers start a new search, but ideas already shown never come back.
    const seen = [...new Set([...(niche.seen ?? []), ...niche.ideas.flatMap((i) => [i.title, ...(i.key ? [i.key] : [])])])].slice(-60);
    let ideas: NicheIdea[] = [];
    let source: NicheState["source"] = "local";
    if (ai.server || !ai.sample) {
      const r = await fetch("/api/niche", { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ answers, profile: { ...profile, name: "" }, locale, city: extra.city, seen, feedback }) })
        .then((x) => (x.ok ? x.json() : null)).catch(() => null) as { ideas?: NicheIdea[]; source?: NicheState["source"]; limited?: boolean } | null;
      if (r?.ideas?.length) { ideas = r.ideas; source = r.source ?? "local"; }
      if (r?.limited) setNote(ru ? "Лимит ИИ на сегодня исчерпан. Эти идеи из базы Getin, завтра ИИ придумает новые из твоих слов." : uzOn() ? "Bugungi AI limiti tugadi. Bular Getin bazasidan, ertaga AI sening soʻzlaringdan yangilarini oʻylab topadi." : "Today's AI limit is used up. These come from Getin's bank; tomorrow the AI will build new ones from your words.");
    } else {
      try {
        const brief = nicheBrief(answers, profile, plan.unis, extra.city);
        const raw = await ai.sample.json(`${NICHE_RULES}\n\n${developPrompt(brief, locale, null, pickCores(answers, profile, 3, { seen }), seen.filter((x) => /\s/.test(x)), feedback)}`, { cache: false });
        ideas = sanitizeIdeas(raw).slice(0, 3);
        if (ideas.length) source = "ai";
      } catch (e) {
        ai.fail(e);
      }
    }
    if (!ideas.length) ideas = localIdeas(answers, profile, plan.unis, locale, { seen, feedback });
    save((n) => ({ ...n, answers, ideas, source, seen }));
    setBusy(null);
    setMode("ideas");
  };

  const choose = async (idea: NicheIdea) => {
    setBusy(ru ? "Собираю план по неделям…" : uzOn() ? "Haftama-hafta reja tuzyapman…" : "Building a week-by-week plan…");
    let milestones = buildMilestones(idea, locale);
    if (ai.sample) {
      try {
        const raw = await ai.sample.json(planPrompt(idea, profile, locale, Math.max(2, Math.min(8, Math.round(profile.hoursPerWeek / 2)))), { cache: false });
        const m = sanitizePlan(raw);
        if (m.length >= 4) milestones = m;
      } catch (e) { ai.fail(e); }
    }
    save((n) => ({ ...n, chosen: idea, milestones, doneTasks: [], startedAt: today(), log: [] }));
    setBusy(null);
  };

  if (busy) return <Thinking text={busy} ai={!!ai.sample} />;

  if (niche.chosen) return <Workspace niche={niche} save={save} reset={() => { save((n) => ({ ...n, chosen: null, milestones: [], doneTasks: [], startedAt: null })); setMode("ideas"); }} />;

  return (
    <Page>
      <AnimatePresence mode="wait">
        {mode === "intro" && (
          <motion.div key="intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <div className="relative overflow-hidden rounded-[32px] border border-line bg-card p-8 sm:p-12">
              <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-lilac/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-pink/15 blur-3xl" />
              <span className="chip relative border-lilac/40 text-lilac"><Sparkles size={14} /> {ru ? "Ниша" : uzOn() ? "Nisha" : "Niche"}</span>
              <h1 className="relative mt-5 max-w-2xl font-display text-[34px] font-bold leading-[1.05] tracking-tight sm:text-[52px]">
                {ru ? <>SAT есть у всех.<br /><span className="text-pink">Твой проект</span> есть только у тебя.</> : uzOn() ? <>SAT hammada bor.<br /><span className="text-pink">Sening loyihang</span> faqat senda.</> : <>Everyone has an SAT.<br /><span className="text-pink">Your project</span> is yours alone.</>}
              </h1>
              <p className="relative mt-5 max-w-xl text-lg text-muted">
                {ru ? "Топ-вузы выбирают людей с «пиком»: одним глубоким делом, которым они живут. Я задам 8 вопросов: каждый следующий зависит от твоих ответов. Из них получатся 3 идеи, которые нельзя передать другому, и план по неделям." : uzOn() ? "Top universitetlar bitta ishga chuqur kirib, u bilan yashaydigan odamlarni tanlaydi. Men 8 ta savol beraman: har biri oldingi javoblaringga bogʻliq. Ulardan boshqaga berib boʻlmaydigan 3 ta gʻoya va haftalik reja chiqadi." : "Top universities pick people with a spike: one deep thing they live for. I'll ask 8 questions, each one shaped by your answers. They turn into 3 ideas that couldn't belong to anyone else, and a weekly plan."}
              </p>
              <div className="relative mt-8 flex flex-wrap gap-3">
                <button onClick={() => setMode("consult")} className="btn-primary">{ru ? "Начать консультацию" : uzOn() ? "Konsultatsiyani boshlash" : "Start the consultation"} <ArrowRight size={18} /></button>
                <span className="flex items-center gap-2 text-sm text-muted"><Bot size={16} /> {ru ? "Около 4 минут" : uzOn() ? "Taxminan 4 daqiqa" : "About 4 minutes"}</span>
              </div>
              <div className="relative mt-10 grid gap-3 sm:grid-cols-3">
                {[
                  [Target, ru ? "Не как у всех" : uzOn() ? "Hammanikidek emas" : "Not like everyone's", ru ? "Сайт помнит, какие идеи уже получили другие, и ищет новую" : uzOn() ? "Sayt boshqalar olgan gʻoyalarni eslaydi va yangisini qidiradi" : "Getin remembers which ideas others got and looks for a new one"],
                  [Flag, ru ? "План по неделям" : uzOn() ? "Haftalik reja" : "Weekly plan", ru ? "Шаги сами попадают в задачи дня" : uzOn() ? "Qadamlar kundalik vazifalaringga tushadi" : "Steps land in your daily tasks"],
                  [NotebookPen, ru ? "Готово для заявки" : uzOn() ? "Arizaga tayyor" : "Application-ready", ru ? "Строка для Common App и угол для эссе" : uzOn() ? "Common App uchun satr va esse uchun gʻoya" : "A Common App line and an essay angle"],
                ].map(([Icon, a, b]) => {
                  const I = Icon as typeof Target;
                  return (
                    <div key={a as string} className="rounded-2xl border border-line bg-paper/40 p-4">
                      <I size={20} className="text-pink" />
                      <p className="mt-3 font-bold">{a as string}</p>
                      <p className="mt-1 text-sm text-muted">{b as string}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
        {mode === "consult" && <Consult key="consult" initial={niche.answers.world ? niche.answers : { field: guessField(profile) ? [guessField(profile)!] : [] }} onBack={() => setMode(niche.ideas.length ? "ideas" : "intro")} onDone={generate} />}
        {mode === "ideas" && (
          <motion.div key="ideas" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <PageHead title={ru ? "3 идеи из твоих ответов" : uzOn() ? "Javoblaringdan chiqqan 3 ta gʻoya" : "3 ideas from your answers"} lead={ru ? "Выбери ту, от которой хочется начать прямо сегодня. Это важнее, чем «правильная»." : uzOn() ? "Bugun boshlashni xohlaganingni tanla. Bu «toʻgʻri»sini tanlashdan muhimroq." : "Pick the one you want to start today. That matters more than the 'right' one."}>
              <span className={`chip ${niche.source === "ai" ? "border-mint/40 text-mint" : "text-muted"}`}><Sparkles size={14} /> {niche.source === "ai" && niche.ideas.some((i) => i.key) ? (ru ? "Идеи ИИ и базы Getin" : uzOn() ? "AI va Getin bazasi gʻoyalari" : "From the AI and Getin's bank") : niche.source === "ai" ? (ru ? "ИИ придумал из твоих слов" : uzOn() ? "AI sening soʻzlaringdan oʻylab topdi" : "Made by AI from your words") : (ru ? "Из базы Getin" : uzOn() ? "Getin bazasidan" : "From Getin's bank")}</span>
              <button onClick={() => setMode("consult")} className="chip text-muted hover:text-ink"><RefreshCw size={14} /> {ru ? "Изменить ответы" : uzOn() ? "Javoblarni oʻzgartirish" : "Change answers"}</button>
            </PageHead>
            {!niche.answers.world && (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-pink/40 bg-card p-4">
                <p className="min-w-60 flex-1 text-sm font-semibold">{ru ? "Вопросы и идеи стали другими: теперь они строятся на том, что есть только у тебя." : uzOn() ? "Savollar va gʻoyalar yangilandi: endi ular faqat senda bor narsaga asoslanadi." : "The questions and ideas are new: they now build on what only you have."}</p>
                <button onClick={() => setMode("consult")} className="btn-primary !py-2.5 text-sm">{ru ? "Пройти заново" : uzOn() ? "Qaytadan oʻtish" : "Try it"} <ArrowRight size={16} /></button>
              </div>
            )}
            {note && <p className="mt-4 text-sm text-warn">{note}</p>}
            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              {niche.ideas.map((idea, i) => <IdeaCard key={idea.id} idea={idea} i={i} onChoose={() => void choose(idea)} />)}
            </div>
            {niche.answers.world && (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="mr-1 flex items-center gap-1.5 text-sm font-bold text-muted"><Wand2 size={15} /> {ru ? "Ещё 3 идеи, потому что эти:" : uzOn() ? "Yana 3 ta gʻoya, chunki bular:" : "3 more ideas, because these are:"}</span>
                {([
                  ["common", ru ? "слишком обычные" : uzOn() ? "juda oddiy" : "too ordinary"],
                  ["hard", ru ? "слишком сложные" : uzOn() ? "juda qiyin" : "too hard"],
                  ["notme", ru ? "не про меня" : uzOn() ? "menga aloqasi yoʻq" : "not about me"],
                ] as [Feedback, string][]).map(([id, label]) => (
                  <button key={id} onClick={() => void generate(niche.answers, id)} className="chip min-h-10 hover:border-pink/60 hover:text-ink">{label}</button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {mode !== "consult" && <PastProjects />}
    </Page>
  );
}

function Thinking({ text, ai }: { text: string; ai: boolean }) {
  const ru = useApp().locale === "ru";
  return (
    <div className="grid min-h-[70vh] place-items-center px-5">
      <div className="text-center">
        <div className="relative mx-auto h-24 w-24">
          <motion.span className="absolute inset-0 rounded-full bg-pink/30" animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }} transition={{ duration: 1.8, repeat: Infinity }} />
          <motion.span className="absolute inset-3 rounded-full bg-lilac/40" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1.8, repeat: Infinity, delay: 0.3 }} />
          <span className="absolute inset-6 grid place-items-center rounded-full bg-pink text-on-primary"><Lightbulb size={22} /></span>
        </div>
        <p className="mt-6 font-display text-2xl font-bold">{text}</p>
        {ai && <p className="mt-2 text-sm text-muted">{uzOn() ? "Odatda bir daqiqagacha: avval qoralamalar, keyin eng yaxshi uchtasi" : ru ? "Обычно до минуты: сначала черновики, потом три лучших" : "Usually under a minute: rough drafts first, then the best three"}</p>}
      </div>
    </div>
  );
}

function Consult({ initial, onBack, onDone }: { initial: NicheState["answers"]; onBack: () => void; onDone: (a: NicheState["answers"]) => void }) {
  const { locale } = useApp();
  const ru = locale === "ru";
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<NicheState["answers"]>(initial);
  const questions = questionsFor(answers);
  const q = questions[step];
  const val = answers[q.id];
  const arr = Array.isArray(val) ? val : val ? [val] : [];
  const pick = (id: string) => {
    if (q.multi) {
      const next = arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id].slice(-(q.max ?? 3));
      setAnswers(cleanAnswers({ ...answers, [q.id]: next }));
    } else {
      setAnswers({ ...answers, [q.id]: id });
      setTimeout(() => setStep((s) => Math.min(questions.length - 1, s + 1)), 220);
    }
  };
  const canNext = questionDone(q, answers);
  const empty = !!q.texts && q.texts.every((t) => !String(answers[t.key] ?? "").trim());
  const last = step === questions.length - 1;
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mx-auto max-w-3xl">
      <div className="flex items-center gap-3">
        <button onClick={() => (step ? setStep(step - 1) : onBack())} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-ink/40" aria-label="Back"><ArrowLeft size={18} /></button>
        <div className="flex flex-1 gap-1.5">{questions.map((x, i) => <span key={x.id} className={`h-1.5 flex-1 rounded-full transition ${i <= step ? "bg-pink" : "bg-soft"}`} />)}</div>
        <span className="text-sm font-bold text-muted">{step + 1}/{questions.length}</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="mt-10">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lilac text-on-primary"><Bot size={19} /></span>
            <div>
              <h2 className="font-display text-[26px] font-bold leading-tight sm:text-[34px]">{nt(q.q, locale)}</h2>
              {q.hint && <p className="mt-2 text-muted">{nt(q.hint, locale)}</p>}
            </div>
          </div>
          {q.options && (
            <div className="mt-8 flex flex-wrap gap-2.5">
              {q.options.map((o) => {
                const on = arr.includes(o.id);
                const tp = q.id === "type" ? TYPES.find((x) => x.id === o.id) : null;
                return (
                  <button key={o.id} onClick={() => pick(o.id)} className={`rounded-2xl border px-4 py-3 text-left text-[15px] font-semibold transition ${on ? "border-pink bg-pink text-on-primary" : "border-line bg-card hover:border-pink/60"}`}>
                    {nt(o.label, locale)}
                    {tp && <span className={`block text-xs font-medium ${on ? "text-on-primary/70" : "text-muted"}`}>{nt(tp.desc, locale)}</span>}
                  </button>
                );
              })}
            </div>
          )}
          {q.texts && (
            <div className="mt-8 space-y-5">
              {q.texts.map((t, i) => (
                <label key={t.key} className="block">
                  {t.label && <span className="mb-2 block font-bold leading-snug">{nt(t.label, locale)}</span>}
                  <textarea
                    autoFocus={i === 0}
                    rows={q.texts!.length > 1 ? 2 : 4}
                    maxLength={800}
                    aria-label={nt(t.label ?? q.q, locale)}
                    className="input resize-none text-lg"
                    value={String(answers[t.key] ?? "")}
                    onChange={(e) => setAnswers({ ...answers, [t.key]: e.target.value })}
                    placeholder={nt(t.ph, locale)}
                  />
                </label>
              ))}
            </div>
          )}
          {(q.multi || q.texts || last) && (
            <div className="mt-8 flex justify-end">
              <button disabled={!canNext} onClick={() => (last ? onDone(answers) : setStep(step + 1))} className="btn-primary disabled:opacity-40">
                {last ? <><Sparkles size={18} /> {ru ? "Придумать идеи" : uzOn() ? "Gʻoyalarni topish" : "Find my ideas"}</> : <>{q.optional && empty ? (ru ? "Пропустить" : uzOn() ? "Oʻtkazib yuborish" : "Skip") : ru ? "Дальше" : uzOn() ? "Keyingi" : "Next"} <ArrowRight size={18} /></>}
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

function IdeaCard({ idea, i, onChoose }: { idea: NicheIdea; i: number; onChoose: () => void }) {
  const { locale } = useApp();
  const ru = locale === "ru";
  const tp = TYPES.find((x) => x.id === idea.type);
  return (
    <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12 }} className="card flex flex-col p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-bold text-on-primary ${TYPE_COLOR[idea.type]}`}>{tp ? nt(tp.label, locale) : ""}</span>
        <span className="flex items-center gap-1 text-xs font-bold text-muted" title={ru ? "Сложность" : uzOn() ? "Qiyinlik" : "Difficulty"}>
          {[1, 2, 3].map((d) => <span key={d} className={`h-1.5 w-4 rounded-full ${d <= idea.difficulty ? "bg-pink" : "bg-soft"}`} />)}
          <span className="ml-1">{idea.weeks} {ru ? "нед" : uzOn() ? "hafta" : "wk"}</span>
        </span>
      </div>
      <h3 className="mt-4 font-display text-xl font-bold leading-tight">{idea.title}</h3>
      <p className="mt-3 rounded-2xl bg-soft px-4 py-3 text-[15px] font-semibold leading-snug text-pink">{idea.hook}</p>
      <p className="mt-4 text-sm leading-relaxed text-muted"><b className="text-ink">{ru ? "Почему ты: " : uzOn() ? "Nega aynan sen: " : "Why you: "}</b>{idea.why}</p>
      {idea.edge && <p className="mt-2 text-sm leading-relaxed text-muted"><b className="text-ink">{ru ? "Почему не повторят: " : uzOn() ? "Nega takrorlay olishmaydi: " : "Why nobody can copy it: "}</b>{idea.edge}</p>}
      <p className="mt-2 text-sm leading-relaxed text-muted"><b className="text-ink">{ru ? "Для вузов: " : uzOn() ? "Universitetlar uchun: " : "For universities: "}</b>{idea.uniFit}</p>
      <p className="eyebrow mt-5">{ru ? "Как это сделать" : uzOn() ? "Buni qanday qilish" : "How to do it"}</p>
      <ol className="mt-2 space-y-2 text-sm">
        {idea.firstSteps.map((s, j) => <li key={j} className="flex gap-2.5"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-soft text-[11px] font-bold">{j + 1}</span>{s}</li>)}
      </ol>
      <p className="mt-4 flex gap-2 text-sm"><Target size={16} className="mt-0.5 shrink-0 text-mint" /><span><b>{ru ? "В итоге: " : uzOn() ? "Natija: " : "Result: "}</b>{idea.outcome}</span></p>
      {idea.skills.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{idea.skills.map((s) => <span key={s} className="rounded-full border border-line px-2.5 py-0.5 text-xs font-semibold text-muted">{s}</span>)}</div>}
      <button onClick={onChoose} className="btn-primary mt-6 w-full"><Rocket size={17} /> {ru ? "Беру этот проект" : uzOn() ? "Shu loyihani tanlayman" : "I'll take this one"}</button>
      <AskMentor className="mt-2 w-full justify-center" q={ru ? `Оцени честно идею «${idea.title}»: что в ней сильное, что слабое и как сделать её заметнее?` : uzOn() ? `«${idea.title}» gʻoyasini halol bahola: nimasi kuchli, nimasi zaif va uni qanday koʻzga tashlanadigan qilsam boʻladi?` : `Judge the idea “${idea.title}” honestly: what's strong, what's weak and how do I make it stand out?`} label={ru ? "Честное мнение ментора" : uzOn() ? "Mentorning halol fikri" : "The mentor's honest opinion"} />
    </motion.article>
  );
}

function Workspace({ niche, save, reset }: { niche: NicheState; save: (fn: (n: NicheState) => NicheState) => void; reset: () => void }) {
  const { locale, extra, updateExtra } = useApp();
  const router = useRouter();
  const ru = locale === "ru";
  const idea = niche.chosen!;
  const [entry, setEntry] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const date = today();
  const viaTasks = new Set(projectStepsDone(extra));
  const isDone = (id: string) => niche.doneTasks.includes(id) || viaTasks.has(id);
  const full: NicheState = { ...niche, doneTasks: [...new Set([...niche.doneTasks, ...viaTasks])] };
  const pct = nicheProgress(full);
  const active = activeMilestone(full);
  const week = currentWeek(niche, date);
  const toggle = (id: string) => {
    if (!isDone(id)) { save((n) => ({ ...n, doneTasks: [...n.doneTasks, id] })); return; }
    // Unticking also clears the same step in the daily lists, otherwise it would stay done.
    updateExtra((e) => ({
      ...e,
      niche: e.niche && { ...e.niche, doneTasks: e.niche.doneTasks.filter((x) => x !== id) },
      tasksDone: Object.fromEntries(Object.entries(e.tasksDone).map(([d, ids]) => [d, ids.filter((x) => !x.endsWith(`:project:${id}`))])),
    }));
  };
  const line = activityLine(niche, locale);
  const ask = (q: string) => { askLater(q); router.push("/mentor"); };

  return (
    <Page wide>
      <div className="grid gap-4 lg:grid-cols-12">
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[28px] bg-pink p-7 text-on-primary lg:col-span-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/25 blur-2xl" />
          <p className="eyebrow relative !text-on-primary/75">{ru ? "Моя ниша" : uzOn() ? "Mening nisham" : "My niche"} · {(() => { const tp = TYPES.find((x) => x.id === idea.type); return tp ? nt(tp.label, locale) : ""; })()}</p>
          <h1 className="relative mt-3 font-display text-[28px] font-extrabold leading-[1.08] tracking-tight sm:text-[40px]">{idea.title}</h1>
          <p className="relative mt-4 max-w-2xl text-[17px] font-semibold opacity-80">{idea.hook}</p>
          <div className="relative mt-6 flex flex-wrap gap-2 text-sm font-bold">
            <span className="rounded-full bg-on-primary/10 px-3 py-1">{ru ? `Неделя ${week} из ${idea.weeks}` : uzOn() ? `${week}-hafta, jami ${idea.weeks} hafta` : `Week ${week} of ${idea.weeks}`}</span>
            {active && <span className="rounded-full bg-on-primary/10 px-3 py-1">{ru ? "Сейчас" : uzOn() ? "Hozir" : "Now"}: {active.title}</span>}
          </div>
        </motion.section>
        <section className="card flex items-center gap-5 p-4 sm:p-6 lg:col-span-4">
          <Ring value={pct} size={104} stroke={9} />
          <div>
            <p className="eyebrow">{ru ? "Готово" : uzOn() ? "Bajarildi" : "Done"}</p>
            <p className="mt-1 text-sm text-muted">{full.doneTasks.length} / {niche.milestones.flatMap((m) => m.tasks).length} {ru ? "шагов" : uzOn() ? "qadam" : "steps"}</p>
            <p className="mt-3 text-sm"><Target size={14} className="mr-1 inline text-mint" />{idea.outcome}</p>
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <section className="card p-4 sm:p-6 lg:col-span-7">
          <h2 className="font-display text-xl font-bold">{ru ? "План по неделям" : uzOn() ? "Haftama-hafta reja" : "Week-by-week plan"}</h2>
          <p className="mt-1 text-sm text-muted">{ru ? "Следующий шаг сам появляется в задачах дня." : uzOn() ? "Keyingi qadam kundalik vazifalaringda chiqadi." : "The next step shows up in your daily tasks."}</p>
          <ol className="relative mt-6 space-y-5 border-l border-line pl-6">
            {niche.milestones.map((m) => {
              const doneAll = m.tasks.every((t) => isDone(t.id));
              const isActive = active?.id === m.id;
              return (
                <li key={m.id} className="group/ms relative">
                  <input type="checkbox" id={`ms-${m.id}`} defaultChecked={isActive} className="peer sr-only sm:hidden" aria-label={m.title} />
                  <span className={`absolute -left-[31px] top-0.5 grid h-4 w-4 place-items-center rounded-full border-2 ${doneAll ? "border-mint bg-mint" : isActive ? "border-pink bg-pink" : "border-line bg-paper"}`}>{doneAll && <Check size={10} className="text-on-primary" />}</span>
                  <label htmlFor={`ms-${m.id}`} className="flex items-baseline justify-between gap-3 max-sm:min-h-9 peer-checked:[&>svg]:rotate-180 max-sm:cursor-pointer">
                    <span className={`font-bold ${isActive ? "text-pink" : doneAll ? "text-muted" : ""}`}>{m.title}</span>
                    <span className="ml-auto shrink-0 text-xs font-bold text-muted">{ru ? `нед. ${m.week}` : uzOn() ? `${m.week}-hafta` : `wk ${m.week}`}</span>
                    <ChevronDown size={16} className="shrink-0 self-start text-muted transition-transform sm:hidden" />
                  </label>
                  <ul className="mt-2 hidden space-y-1.5 peer-checked:block sm:block">
                    {m.tasks.map((t) => (
                      <li key={t.id} className={`flex items-center gap-3 rounded-xl px-2 py-1.5 ${isDone(t.id) ? "opacity-50" : "hover:bg-soft"}`}>
                        <Tick on={isDone(t.id)} onClick={() => toggle(t.id)} label={t.title} />
                        <span className={`flex-1 text-sm font-semibold ${isDone(t.id) ? "line-through" : ""}`}>{t.title}</span>
                        <span className="shrink-0 text-xs font-bold text-muted">{t.minutes} {ru ? "мин" : uzOn() ? "daq" : "min"}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="space-y-4 lg:col-span-5">
          <section className="card p-4 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Bot size={20} className="text-lilac" /> {ru ? "Ментор по проекту" : uzOn() ? "Loyiha mentori" : "Project mentor"}</h2>
            <div className="mt-4 flex flex-col gap-2">
              {(ru
                ? [`Я на этапе «${active?.title ?? "старт"}». Что сделать на этой неделе, чтобы был результат?`, "Где найти первых пользователей или участников?", "Как посчитать эффект проекта в цифрах?", "Как рассказать об этом проекте в эссе?"]
                : uzOn() ? [`Men "${active?.title ?? "boshlanish"}" bosqichidaman. Natija boʻlishi uchun bu hafta nima qilay?`, "Birinchi foydalanuvchilar yoki ishtirokchilarni qayerdan topaman?", "Loyiha taʼsirini raqamlarda qanday hisoblayman?", "Bu loyiha haqida essega qanday yozaman?"]
                : [`I'm at "${active?.title ?? "the start"}". What should I do this week to get a result?`, "Where do I find my first users or participants?", "How do I measure the project's impact?", "How do I write about this project in my essay?"]
              ).map((p) => (
                <button key={p} onClick={() => ask(p)} className="rounded-2xl border border-line px-3 py-2.5 text-left text-sm font-semibold transition hover:border-pink/50 hover:bg-soft">{p}</button>
              ))}
            </div>
          </section>

          <section className="card p-4 sm:p-6">
            <h2 className="font-display text-xl font-bold">{ru ? "Дневник проекта" : uzOn() ? "Loyiha kundaligi" : "Project log"}</h2>
            <p className="mt-1 text-sm text-muted">{ru ? "Записывай цифры и моменты. Из них потом пишется эссе." : uzOn() ? "Raqamlar va lahzalarni yozib bor. Esseng aynan shulardan chiqadi." : "Log numbers and moments. Your essay comes from these."}</p>
            <form onSubmit={(e) => { e.preventDefault(); if (!entry.trim()) return; save((n) => ({ ...n, log: [...n.log, { date, text: entry.trim() }] })); setEntry(""); }} className="mt-4 flex gap-2">
              <input className="input" value={entry} onChange={(e) => setEntry(e.target.value)} placeholder={ru ? "Что сегодня получилось?" : uzOn() ? "Bugun nimaga erishding?" : "What worked today?"} />
              <button className="btn-primary !px-4" aria-label="Add"><NotebookPen size={17} /></button>
            </form>
            <ul className="mt-4 space-y-3">
              {[...niche.log].reverse().slice(0, 5).map((x, i) => (
                <li key={i} className="flex gap-3 text-sm"><span className="shrink-0 text-xs font-bold text-muted">{x.date.slice(8, 10)}.{x.date.slice(5, 7)}</span><span>{x.text}</span></li>
              ))}
            </ul>
          </section>

          <section className="card p-4 sm:p-6">
            <h2 className="font-display text-xl font-bold">{ru ? "Для заявки" : uzOn() ? "Arizang uchun" : "For your application"}</h2>
            <p className="eyebrow mt-4">Common App · Activities (150)</p>
            <div className="mt-2 rounded-2xl bg-soft p-3 text-sm">{line}</div>
            <div className="mt-2 flex items-center justify-between text-xs text-muted">
              <span>{line.length}/150</span>
              <button onClick={() => { void navigator.clipboard?.writeText(line).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="flex items-center gap-1 font-bold text-pink"><Copy size={13} /> {copied ? (ru ? "Скопировано" : uzOn() ? "Nusxalandi" : "Copied") : (ru ? "Копировать" : uzOn() ? "Nusxalash" : "Copy")}</button>
            </div>
            <p className="eyebrow mt-5">{ru ? "Угол для эссе" : uzOn() ? "Esse uchun gʻoya" : "Essay angle"}</p>
            <p className="mt-2 text-sm text-muted">{ru ? `Не «я сделал проект», а момент, когда ты понял, зачем он. Возьми самую живую запись из дневника и начни эссе с неё.` : uzOn() ? `"Men loyiha qildim" emas, balki u nega muhimligini tushungan lahzang. Esseni kundaligingdagi eng yorqin yozuvdan boshla.` : `Not "I made a project" but the moment you understood why it matters. Start the essay from your most vivid log entry.`}</p>
            <Link href="/essay" className="btn-ghost mt-4 w-full !py-2.5 text-sm">{ru ? "Открыть эссе" : uzOn() ? "Esselarni ochish" : "Open essays"} <ArrowRight size={15} /></Link>
          </section>

          <div className="flex items-center justify-between px-1">
            <Bar value={pct} color="bg-mint" />
          </div>
          <button onClick={() => (confirm ? reset() : setConfirm(true))} onBlur={() => setConfirm(false)} className={`w-full text-center text-sm font-semibold ${confirm ? "text-bad" : "text-muted hover:text-ink"}`}>
            {confirm ? (ru ? "Точно сменить? Нажми ещё раз" : uzOn() ? "Ishonchingmi? Yana bos" : "Sure? Click again") : (ru ? "Выбрать другой проект" : uzOn() ? "Boshqa loyiha tanlash" : "Pick another project")}
          </button>
        </div>
      </div>
      <PastProjects />
    </Page>
  );
}
