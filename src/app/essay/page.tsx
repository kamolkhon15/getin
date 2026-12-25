"use client";

import { tx } from "@/lib/lang";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, FilePlus2, Highlighter, Lightbulb, Loader2, PenLine, Sparkles, Trash2, X } from "lucide-react";
import { useApp, newId } from "@/lib/store";
import { useAI } from "@/lib/ai";
import { PROMPTS, stats } from "@/lib/essay";
import { checkEssay, essayKey, findTopics, type TopicIdea } from "@/lib/essayCheck";
import type { EssayDoc, EssayReview, Locale } from "@/lib/types";
import { Page, PageHead } from "@/components/kit";
import { PlanEmpty } from "@/components/PlanEmpty";
import { MarkedText, ReviewPanel, type Tab } from "@/components/EssayReview";
import { place, type Placed } from "@/lib/essayMarks";

const T = (l: Locale, ru: string, uz: string, en: string) => (l === "ru" ? ru : l === "uz" ? uz : en);

/** Why the review came from rules and not from AI. Quiet when AI is simply not set up on this site. */
const aiNote = (code: string, l: Locale) =>
  code === "not_signed_in" ? T(l, "Это проверка по правилам. Войди в аккаунт, чтобы получить ещё и подробный разбор от ИИ.", "Bu qoidalar boʻyicha tekshiruv. AI batafsil tahlilini ham olish uchun akkauntga kir.", "This is the rule-based check. Sign in to get a detailed AI review too.")
    : code === "daily_limit" ? T(l, "Разборы от ИИ на сегодня закончились, завтра будут новые. Проверка по правилам работает без лимита.", "Bugungi AI tahlillari tugadi, ertaga yangilari boʻladi. Qoidalar boʻyicha tekshiruv cheklovsiz ishlaydi.", "You've used today's AI reviews; more tomorrow. The rule-based check has no limit.")
      : code === "ai_disabled" || code === "cancelled" ? null
        : code === "rate_limited" ? T(l, "ИИ сейчас перегружен. Ниже проверка по правилам, подробный разбор попробуй позже.", "AI hozir band. Quyida qoidalar boʻyicha tekshiruv, batafsil tahlilni keyinroq sinab koʻr.", "The AI is busy right now. Below is the rule-based check; try the detailed review later.")
          : T(l, "ИИ не ответил. Ниже проверка по правилам, попробуй ещё раз позже.", "AI javob bermadi. Quyida qoidalar boʻyicha tekshiruv, keyinroq yana urinib koʻr.", "The AI didn't answer. Below is the rule-based check; try again later.");

export default function EssayPage() {
  const { locale: l, profile, ready, extra, updateExtra } = useApp();
  const ai = useAI();
  const essays = extra.essays ?? [];
  const [activeId, setActiveId] = useState<string | null>(null);
  const [run, setRun] = useState<{ id: string; review: EssayReview | null } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [view, setView] = useState<"write" | "marks">("write");
  const [tab, setTab] = useState<Tab>("score");
  const [confirming, setConfirming] = useState(false);
  const stop = useRef<AbortController | null>(null);
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => () => stop.current?.abort(), []);

  const saved = essays.find((e) => e.id === activeId) ?? essays[0] ?? null;
  // While a check runs, its first results show before they are saved.
  const busy = !!run && run.id === saved?.id;
  const doc = saved && busy && run.review ? { ...saved, review: run.review } : saved;
  const s = useMemo(() => stats(doc?.text ?? ""), [doc?.text]);
  const marks = doc?.review?.marks;
  const text = doc?.text ?? "";
  const left = useMemo(() => (marks ? place(text, marks).length : 0), [marks, text]);

  if (!ready) return null;
  if (!profile) return <PlanEmpty text={T(l, "Заполни профиль, чтобы эссе проверялось с учётом твоей специальности и вузов.", "Esselar mutaxassisliging va universitetlaringga qarab tekshirilishi uchun profilni toʻldir.", "Fill in your profile so essays are checked against your major and universities.")} />;

  const patch = (id: string, fn: (d: EssayDoc) => EssayDoc) => updateExtra((e) => ({ ...e, essays: (e.essays ?? []).map((d) => (d.id === id ? fn(d) : d)) }));
  const setText = (id: string, text: string) => patch(id, (d) => ({ ...d, text, updatedAt: new Date().toISOString() }));
  const open = (id: string | null) => { setActiveId(id); setView("write"); setNote(null); setTab("score"); setConfirming(false); };
  const create = (p: Pick<EssayDoc, "kind" | "prompt" | "limit" | "idea">) => {
    const d: EssayDoc = { ...p, id: newId(), text: "", updatedAt: new Date().toISOString(), history: [] };
    updateExtra((e) => ({ ...e, essays: [d, ...(e.essays ?? [])] }));
    open(d.id);
    setPicking(false);
  };
  const remove = (id: string) => { if (run?.id === id) { stop.current?.abort(); setRun(null); } updateExtra((e) => ({ ...e, essays: (e.essays ?? []).filter((d) => d.id !== id) })); open(null); };

  const check = async () => {
    if (!saved || run || s.words < 30) return;
    const d = saved, words = s.words;
    if (d.review?.of?.key === essayKey(d) && d.review.of.locale === l) {
      setNote(T(l, "Текст не менялся, поэтому оценка та же. Исправь что-нибудь и проверь снова.", "Matn oʻzgarmagan, shuning uchun baho ham oʻsha. Biror joyini tuzatib, qayta tekshir.", "The text hasn't changed, so the score is the same. Edit something and check again."));
      return;
    }
    const ctrl = new AbortController();
    stop.current = ctrl;
    setNote(null);
    setRun({ id: d.id, review: null });
    let first = true;
    try {
      const { review, error } = await checkEssay({
        doc: d, locale: l, profile, niche: extra.niche, signal: ctrl.signal, sample: ai.sample && !ai.server ? ai.sample : null,
        onStage: (stage, r) => {
          setRun({ id: d.id, review: r });
          if (stage === "grammar" || !first) return;
          first = false;
          if (r.marks?.length) setView("marks");
          if (window.innerWidth < 1280) result.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        },
      });
      patch(d.id, (x) => ({ ...x, review, history: [...x.history, { at: review.at, words, score: review.score }].slice(-12) }));
      if (first && review.marks?.length) setView("marks");
      if (error) setNote(aiNote(error, l));
    } catch { /* stopped by the student */ }
    setRun(null);
  };

  const dropMark = (id: string) => {
    if (busy) setRun((r) => (r?.review ? { ...r, review: { ...r.review, marks: r.review.marks?.filter((m) => m.id !== id) } } : r));
    else if (doc) patch(doc.id, (d) => (d.review ? { ...d, review: { ...d.review, marks: d.review.marks?.filter((m) => m.id !== id) } } : d));
  };
  const fix = (p: Placed) => {
    if (!doc) return;
    const f = p.mark.fix ?? "";
    // Removing a word also removes the space it leaves behind.
    const to = !f && /\s/.test(doc.text[p.to] ?? "") && /(^|\s)$/.test(doc.text.slice(0, p.from)) ? p.to + 1 : p.to;
    setText(doc.id, doc.text.slice(0, p.from) + f + doc.text.slice(to));
    dropMark(p.mark.id);
  };

  const chars = doc?.kind === "ucas";
  const size = chars ? s.chars : s.words;
  const over = doc ? size > doc.limit : false;
  const showMarks = view === "marks" && !!marks;

  return (
    <Page wide>
      <PageHead title={T(l, "Эссе", "Esselar", "Essays")} lead={T(l, "Пиши здесь. Я подчеркну ошибки, подскажу идеи и проверю, не звучит ли текст как ИИ.", "Shu yerda yoz. Xatolarning tagini chizaman, gʻoya beraman va matn AIga oʻxshab yangramasligini tekshiraman.", "Write here. I'll underline mistakes, suggest ideas and check whether it sounds like AI.")}>
        {essays.length > 0 && <button onClick={() => setPicking((v) => !v)} className="btn-primary !px-4 !py-2 text-sm"><FilePlus2 size={16} /> {T(l, "Новое эссе", "Yangi esse", "New essay")}</button>}
      </PageHead>

      <AnimatePresence>
        {(picking || !essays.length) && (
          <motion.section initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <NewEssay locale={l} onCreate={create} onClose={essays.length ? () => setPicking(false) : undefined} />
          </motion.section>
        )}
      </AnimatePresence>

      {doc && (
        <div className="mt-6 grid gap-4 xl:grid-cols-12">
          <section className="card flex min-w-0 flex-col self-start p-4 sm:p-6 xl:col-span-7">
            {essays.length > 1 && (
              <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1">
                {essays.map((e) => (
                  <button key={e.id} onClick={() => open(e.id)} className={`chip shrink-0 !py-1.5 text-xs ${e.id === doc.id ? "!border-ink bg-ink text-paper" : "text-muted"}`}>
                    {e.prompt.split(":")[0].slice(0, 28)} {e.review && <b>{e.review.score}</b>}
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 text-sm font-semibold leading-snug text-muted">{doc.prompt}</p>
              {confirming ? (
                <span className="flex shrink-0 items-center gap-3 text-sm font-bold">
                  <button onClick={() => remove(doc.id)} className="text-bad">{T(l, "Удалить", "Oʻchirish", "Delete")}</button>
                  <button onClick={() => setConfirming(false)} className="text-muted">{T(l, "Оставить", "Qoldirish", "Keep")}</button>
                </span>
              ) : <button onClick={() => setConfirming(true)} className="-m-2 shrink-0 p-2 text-muted hover:text-bad" aria-label={T(l, "Удалить эссе", "Esseni oʻchirish", "Delete essay")}><Trash2 size={16} /></button>}
            </div>
            {doc.idea && <p className="mt-3 flex gap-2.5 rounded-2xl bg-soft p-3 text-sm leading-relaxed"><Lightbulb size={16} className="mt-0.5 shrink-0 text-warn" />{doc.idea}</p>}

            {marks && (
              <div role="group" className="mt-4 flex gap-1 self-start rounded-full border border-line p-1 text-sm font-bold">
                <button aria-pressed={!showMarks} onClick={() => setView("write")} className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 ${!showMarks ? "bg-ink text-paper" : "text-muted"}`}><PenLine size={14} /> {T(l, "Писать", "Yozish", "Write")}</button>
                <button aria-pressed={showMarks} onClick={() => setView("marks")} className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 ${showMarks ? "bg-ink text-paper" : "text-muted"}`}><Highlighter size={14} /> {T(l, "Замечания", "Izohlar", "Remarks")} {left}</button>
              </div>
            )}
            {showMarks
              ? <MarkedText key={doc.id} text={doc.text} marks={marks} locale={l} onFix={fix} onSkip={dropMark} />
              : (
                <textarea
                  value={doc.text}
                  onChange={(e) => setText(doc.id, e.target.value)}
                  aria-label={T(l, "Текст эссе", "Esse matni", "Essay text")}
                  placeholder={T(l, "Начни со сцены: где ты, что происходит, что ты видишь и слышишь. Можно черновиком, хоть 10 минут свободного письма.", "Sahnadan boshla: qayerdasan, nima boʻlyapti, nimani koʻryapsan va eshityapsan. 10 daqiqalik xomaki erkin yozuv ham boʻlaveradi.", "Start with a scene: where you are, what's happening, what you see and hear. A rough 10-minute free-write is fine.")}
                  className="mt-4 min-h-[320px] flex-1 resize-y rounded-2xl border border-line bg-paper/50 p-4 font-[Georgia,serif] text-[17px] leading-[1.75] outline-none transition placeholder:font-sans placeholder:text-muted/70 focus:border-pink sm:min-h-[420px] sm:p-5"
                />
              )}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
              <span className={`font-bold ${over ? "text-bad" : "text-ink"}`}>{size} / {doc.limit} {chars ? T(l, "символов", "belgi", "chars") : T(l, "слов", "soʻz", "words")}</span>
              <div className="h-1.5 min-w-[100px] flex-1 overflow-hidden rounded-full bg-soft"><div className={`h-full rounded-full ${over ? "bg-bad" : size > doc.limit * 0.85 ? "bg-mint" : "bg-pink"}`} style={{ width: `${Math.min(100, (size / doc.limit) * 100)}%` }} /></div>
              <button onClick={() => void check()} disabled={!!run || s.words < 30} className="btn-primary !py-2.5 disabled:opacity-40 max-sm:w-full">
                {busy ? <><Loader2 size={17} className="animate-spin" /> {T(l, "Читаю…", "Oʻqiyapman…", "Reading…")}</> : <><Sparkles size={17} /> {doc.review ? T(l, "Проверить ещё раз", "Yana tekshirish", "Check again") : T(l, "Проверить", "Tekshirish", "Check")}</>}
              </button>
            </div>
            {s.words < 30 && <p className="mt-2 text-xs text-muted">{T(l, "Напиши хотя бы 30 слов, и я смогу разобрать текст.", "Tekshiruv uchun kamida 30 ta soʻz yoz.", "Write at least 30 words for a check.")}</p>}
          </section>

          <aside ref={result} className="min-w-0 scroll-mt-20 xl:col-span-5">
            {note && <p role="status" className="mb-4 rounded-2xl border border-line bg-warn-soft px-4 py-3 text-sm leading-relaxed">{note}</p>}
            {doc.review ? <ReviewPanel doc={doc} locale={l} waiting={busy} tab={tab} setTab={setTab} /> : (
              <section className="card p-4 sm:p-6">
                <h2 className="font-display text-xl font-bold">{T(l, "Что ты получишь", "Nima olasan", "What you'll get")}</h2>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed">
                  {[
                    T(l, "Ошибки в тексте: грамматика, клише, расплывчатые места. Опечатки исправляются в один клик.", "Matndagi xatolar: grammatika, siyqa iboralar, noaniq joylar. Imlo xatolari bir bosishda tuzatiladi.", "Mistakes in the text: grammar, clichés, vague places. Typos are fixed in one click."),
                    T(l, "Оценку по критериям, на которые смотрит приёмная комиссия.", "Qabul komissiyasi qaraydigan mezonlar boʻyicha baho.", "A score on the criteria admissions readers use."),
                    T(l, "Идеи, как усилить именно твою историю.", "Aynan sening hikoyangni kuchaytirish uchun gʻoyalar.", "Ideas for making your own story stronger."),
                    T(l, "Проверку на ИИ с местами, которые звучат как чат-бот.", "Chat-botga oʻxshab yangraydigan joylar bilan AIga tekshiruv.", "An AI check with the places that sound like a chatbot."),
                  ].map((x) => <li key={x} className="flex gap-2.5"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-mint" />{x}</li>)}
                </ul>
              </section>
            )}
          </aside>
        </div>
      )}
    </Page>
  );
}

/** Pick a prompt (or paste your own) and, if there is no topic yet, find one. */
function NewEssay({ locale: l, onCreate, onClose }: { locale: Locale; onCreate: (p: Pick<EssayDoc, "kind" | "prompt" | "limit" | "idea">) => void; onClose?: () => void }) {
  const { profile, extra } = useApp();
  const [chosen, setChosen] = useState<Pick<EssayDoc, "kind" | "prompt" | "limit"> | null>(null);
  const [own, setOwn] = useState("");
  const [limit, setLimit] = useState("250");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [ideas, setIdeas] = useState<TopicIdea[] | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const search = async () => {
    if (!chosen) return;
    setBusy(true);
    const r = await findTopics({ ...chosen, notes, locale: l, profile, niche: extra.niche });
    setIdeas(r.ideas);
    setNote(r.ai ? null : r.error === "not_signed_in"
      ? T(l, "Это идеи по твоему профилю. Войди в аккаунт, и ИИ подберёт темы по твоему рассказу.", "Bular profiling boʻyicha gʻoyalar. Akkauntga kirsang, AI hikoyang asosida mavzu tanlaydi.", "These ideas come from your profile. Sign in and the AI will build topics from what you wrote.")
      : T(l, "ИИ сейчас недоступен, это идеи по твоему профилю.", "AI hozir mavjud emas, bular profiling boʻyicha gʻoyalar.", "The AI isn't available right now, so these ideas come from your profile."));
    setBusy(false);
  };

  return (
    <div className="card mt-6 p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-xl font-bold">{chosen ? T(l, "Уже знаешь, о чём писать?", "Nima haqida yozishni bilasanmi?", "Do you know what to write about?") : T(l, "Выбери вопрос", "Savolni tanla", "Pick a prompt")}</h2>
        {onClose && <button onClick={onClose} aria-label={T(l, "Закрыть", "Yopish", "Close")} className="-m-2 p-2 text-muted hover:text-ink"><X size={18} /></button>}
      </div>
      {!chosen ? (
        <>
          <div className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {PROMPTS.map((p) => (
              <button key={p.en} onClick={() => setChosen({ kind: p.kind, prompt: tx(p, l), limit: p.limit })} className="rounded-2xl border border-line p-4 text-left transition hover:border-pink/60 hover:bg-soft">
                <p className="text-sm font-semibold leading-snug">{tx(p, l)}</p>
                <p className="mt-1.5 text-xs text-muted">{p.limit} {p.unit === "chars" ? T(l, "символов", "belgi", "chars") : T(l, "слов", "soʻz", "words")}</p>
              </button>
            ))}
          </div>
          <form className="mt-5 border-t border-line pt-5" onSubmit={(e) => { e.preventDefault(); if (own.trim()) setChosen({ kind: /why (?:us|this|our|do you want)|почему (?:этот|наш)|nega aynan/i.test(own) ? "supplement" : "other", prompt: own.trim(), limit: Math.max(20, Math.min(3000, Number(limit) || 250)) }); }}>
            <label htmlFor="own-prompt" className="label">{T(l, "Или вставь вопрос своего вуза", "Yoki universitetingning savolini qoʻy", "Or paste your university's question")}</label>
            <div className="flex flex-wrap gap-2">
              <input id="own-prompt" value={own} onChange={(e) => setOwn(e.target.value)} maxLength={600} className="input min-w-0 flex-1 basis-full sm:basis-64" />
              <label className="flex items-center gap-2 text-sm text-muted"><input value={limit} onChange={(e) => setLimit(e.target.value.replace(/\D/g, ""))} inputMode="numeric" aria-label={T(l, "Лимит слов", "Soʻz limiti", "Word limit")} className="input !w-24" />{T(l, "слов", "soʻz", "words")}</label>
              <button disabled={!own.trim()} className="btn-ghost disabled:opacity-40">{T(l, "Выбрать", "Tanlash", "Use it")}</button>
            </div>
          </form>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm leading-snug text-muted">{chosen.prompt}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => onCreate(chosen)} className="btn-primary"><PenLine size={16} /> {T(l, "Да, начать писать", "Ha, yozishni boshlash", "Yes, start writing")}</button>
            <button onClick={() => { setChosen(null); setIdeas(null); setNote(null); }} className="btn-ghost">{T(l, "Другой вопрос", "Boshqa savol", "Another prompt")}</button>
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <label htmlFor="topic-notes" className="label">{T(l, "Нет? Расскажи о себе пару фактов, и я предложу темы", "Yoʻqmi? Oʻzing haqingda bir-ikki fakt yoz, mavzu taklif qilaman", "Not yet? Tell me a few facts about yourself and I'll suggest topics")}</label>
            <textarea id="topic-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} rows={3} className="input resize-y" placeholder={T(l, "Например: чиню старые радио с дедом, веду канал про физику, переехал из Нукуса в Ташкент", "Masalan: bobom bilan eski radiolarni tuzataman, fizika kanalini yuritaman, Nukusdan Toshkentga koʻchganman", "For example: I fix old radios with my grandfather, run a physics channel, moved from Nukus to Tashkent")} />
            <button onClick={() => void search()} disabled={busy} className="btn-ghost mt-3 disabled:opacity-50">{busy ? <Loader2 size={16} className="animate-spin" /> : <Lightbulb size={16} />} {busy ? T(l, "Ищу темы…", "Mavzu qidiryapman…", "Looking for topics…") : T(l, "Предложить темы", "Mavzu taklif qilish", "Suggest topics")}</button>
          </div>
          {ideas && (
            <div className="mt-5">
              {note && <p className="mb-3 text-sm text-muted">{note}</p>}
              <div className="grid gap-3 md:grid-cols-2">
                {ideas.map((x) => (
                  <article key={x.title} className="flex flex-col rounded-2xl border border-line p-4 text-sm leading-relaxed">
                    <h3 className="font-bold">{x.title}</h3>
                    <p className="mt-2">{x.scene}</p>
                    <p className="mt-2 text-muted">{x.why}</p>
                    <button onClick={() => onCreate({ ...chosen, idea: `${x.title}. ${x.start}` })} className="mt-3 self-start text-sm font-bold text-pink hover:underline">{T(l, "Писать об этом", "Shu haqida yozish", "Write about this")}</button>
                  </article>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
