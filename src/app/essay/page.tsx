"use client";

import { tx, uzOn } from "@/lib/lang";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Bot, CheckCircle2, FilePlus2, HelpCircle, Loader2, PenLine, Quote, Sparkles, Trash2, Wrench } from "lucide-react";
import { useApp, newId } from "@/lib/store";
import { useAI, aiErrorText } from "@/lib/ai";
import { PROMPTS, essayPrompt, localReview, sanitizeReview, stats } from "@/lib/essay";
import type { EssayDoc } from "@/lib/types";
import { Page, PageHead } from "@/components/kit";
import { Ring } from "@/components/motion";
import { PlanEmpty } from "@/components/PlanEmpty";

export default function EssayPage() {
  const { locale, profile, ready, extra, updateExtra } = useApp();
  const ai = useAI();
  const ru = locale === "ru";
  const essays = extra.essays ?? [];
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const doc = essays.find((e) => e.id === activeId) ?? essays[0] ?? null;
  const s = useMemo(() => stats(doc?.text ?? ""), [doc?.text]);

  if (!ready) return null;
  if (!profile) return <PlanEmpty text={ru ? "Заполни профиль, чтобы эссе проверялось с учётом твоей специальности и вузов." : uzOn() ? "Esselar mutaxassisliging va universitetlaringga qarab tekshirilishi uchun profilni toʻldir." : "Fill in your profile so essays are checked against your major and universities."} />;

  const patch = (id: string, fn: (d: EssayDoc) => EssayDoc) => updateExtra((e) => ({ ...e, essays: (e.essays ?? []).map((d) => (d.id === id ? fn(d) : d)) }));
  const create = (p: (typeof PROMPTS)[number]) => {
    const d: EssayDoc = { id: newId(), kind: p.kind, prompt: tx(p, locale), limit: p.limit, text: "", updatedAt: new Date().toISOString(), history: [] };
    updateExtra((e) => ({ ...e, essays: [d, ...(e.essays ?? [])] }));
    setActiveId(d.id);
    setPicking(false);
  };
  const remove = (id: string) => { updateExtra((e) => ({ ...e, essays: (e.essays ?? []).filter((d) => d.id !== id) })); setActiveId(null); };

  const check = async () => {
    if (!doc || s.words < 30) return;
    setBusy(true);
    setErr(null);
    let review = null;
    if (ai.sample) {
      try {
        review = sanitizeReview(await ai.sample.json(essayPrompt(doc, locale, profile, extra.niche), { cache: false }));
      } catch (e) {
        const code = ai.fail(e);
        const msg = aiErrorText(code, ru);
        if (msg) setErr(msg);
      }
    }
    if (!review) {
      if (!ai.sample) await new Promise((r) => setTimeout(r, 600));
      review = localReview(doc, locale, profile);
    }
    const r = review;
    patch(doc.id, (d) => ({ ...d, review: r, history: [...d.history, { at: r.at, words: s.words, score: r.score }].slice(-12) }));
    setBusy(false);
  };

  const unit = doc?.kind === "ucas" ? "chars" : "words";
  const size = unit === "chars" ? s.chars : s.words;
  const over = doc ? size > doc.limit : false;

  return (
    <Page wide>
      <PageHead title={ru ? "Эссе" : uzOn() ? "Esselar" : "Essays"} lead={ru ? "Пиши здесь, а я прочитаю как приёмная комиссия: что цепляет, что скучно и как сделать сильнее." : uzOn() ? "Shu yerda yoz, men uni qabul komissiyasi xodimidek oʻqiyman: nima eʼtiborni tortadi, nima zerikarli va qanday kuchaytirish mumkin." : "Write here and I'll read it like an admissions officer: what hooks, what's flat, how to make it stronger."}>
        <span className={`chip ${ai.sample ? "border-mint/40 text-mint" : "text-muted"}`}><Sparkles size={14} /> {ai.sample ? (ru ? "Проверяет Claude" : uzOn() ? "Claude tekshiradi" : "Reviewed by Claude") : (ru ? "Проверяет движок Getin" : uzOn() ? "Getin tekshiradi" : "Checked by Getin")}</span>
        <button onClick={() => setPicking(true)} className="btn-primary !px-4 !py-2 text-sm"><FilePlus2 size={16} /> {ru ? "Новое эссе" : uzOn() ? "Yangi esse" : "New essay"}</button>
      </PageHead>

      <AnimatePresence>
        {(picking || !essays.length) && (
          <motion.section initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="card mt-6 p-4 sm:p-6">
            <h2 className="font-display text-xl font-bold">{ru ? "Выбери тему" : uzOn() ? "Mavzuni tanla" : "Pick a prompt"}</h2>
            <div className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
              {PROMPTS.map((p) => (
                <button key={p.en} onClick={() => create(p)} className="rounded-2xl border border-line p-4 text-left transition hover:border-pink/60 hover:bg-soft">
                  <p className="text-xs font-bold uppercase tracking-wider text-pink">{p.kind === "ucas" ? "UCAS" : p.kind === "supplement" ? "Supplement" : "Common App"} · {p.limit} {p.unit === "chars" ? (ru ? "символов" : uzOn() ? "belgi" : "chars") : (ru ? "слов" : uzOn() ? "soʻz" : "words")}</p>
                  <p className="mt-1.5 text-sm font-semibold leading-snug">{tx(p, locale)}</p>
                </button>
              ))}
            </div>
            {essays.length > 0 && <button onClick={() => setPicking(false)} className="mt-4 text-sm font-semibold text-muted hover:text-ink">{ru ? "Отмена" : uzOn() ? "Bekor qilish" : "Cancel"}</button>}
          </motion.section>
        )}
      </AnimatePresence>

      {doc && (
        <div className="mt-6 grid gap-4 xl:grid-cols-12">
          <section className="card flex flex-col p-5 sm:p-6 xl:col-span-7">
            {essays.length > 1 && (
              <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1">
                {essays.map((e) => (
                  <button key={e.id} onClick={() => setActiveId(e.id)} className={`chip shrink-0 !py-1.5 text-xs ${e.id === doc.id ? "!border-ink bg-ink text-paper" : "text-muted"}`}>
                    {e.prompt.split(":")[0].slice(0, 28)} {e.review && <b>· {e.review.score}</b>}
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold leading-snug text-muted"><PenLine size={14} className="mr-1.5 inline text-pink" />{doc.prompt}</p>
              <button onClick={() => remove(doc.id)} className="shrink-0 text-muted hover:text-bad" aria-label={ru ? "Удалить" : uzOn() ? "Oʻchirish" : "Delete"}><Trash2 size={16} /></button>
            </div>
            <textarea
              value={doc.text}
              onChange={(e) => patch(doc.id, (d) => ({ ...d, text: e.target.value, updatedAt: new Date().toISOString() }))}
              placeholder={ru ? "Начни со сцены: где ты, что происходит, что ты видишь и слышишь. Можно черновиком, хоть 10 минут свободного письма." : uzOn() ? "Sahnadan boshla: qayerdasan, nima boʻlyapti, nimani koʻryapsan va eshityapsan. 10 daqiqalik xomaki erkin yozuv ham boʻlaveradi." : "Start with a scene: where you are, what's happening, what you see and hear. A rough 10-minute free-write is fine."}
              className="mt-4 min-h-[420px] flex-1 resize-y rounded-2xl border border-line bg-paper/50 p-5 font-[Georgia,serif] text-[17px] leading-[1.75] outline-none transition placeholder:font-sans placeholder:text-muted/60 focus:border-pink"
            />
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className={`font-bold ${over ? "text-bad" : "text-ink"}`}>{size} / {doc.limit} {unit === "chars" ? (ru ? "символов" : uzOn() ? "belgi" : "chars") : (ru ? "слов" : uzOn() ? "soʻz" : "words")}</span>
              <span className="text-muted">{s.paragraphs} {ru ? "абз." : uzOn() ? "xat boshi" : "para"} · {s.sentences} {ru ? "предл." : uzOn() ? "gap" : "sent."} · ⌀ {s.avg} {ru ? "слов" : uzOn() ? "soʻz" : "words"}</span>
              <div className="h-1.5 min-w-[120px] flex-1 overflow-hidden rounded-full bg-soft"><div className={`h-full rounded-full ${over ? "bg-bad" : size > doc.limit * 0.85 ? "bg-mint" : "bg-pink"}`} style={{ width: `${Math.min(100, (size / doc.limit) * 100)}%` }} /></div>
              <button onClick={() => void check()} disabled={busy || s.words < 30} className="btn-primary !py-2.5 disabled:opacity-40">
                {busy ? <><Loader2 size={17} className="animate-spin" /> {ru ? "Читаю…" : uzOn() ? "Oʻqiyapman…" : "Reading…"}</> : <><Sparkles size={17} /> {ru ? "Проверить" : uzOn() ? "Tekshirish" : "Review"}</>}
              </button>
            </div>
            {s.words < 30 && <p className="mt-2 text-xs text-muted">{ru ? "Напиши хотя бы 30 слов, и я смогу разобрать текст." : uzOn() ? "Tekshiruv uchun kamida 30 ta soʻz yoz." : "Write at least 30 words for a review."}</p>}
            {err && <p className="mt-2 text-xs text-warn">{err}</p>}
          </section>

          <aside className="space-y-4 xl:col-span-5">
            {!doc.review && !busy && (
              <section className="card p-4 sm:p-6">
                <h2 className="font-display text-xl font-bold">{ru ? "Что я проверю" : uzOn() ? "Nimani tekshiraman" : "What I'll check"}</h2>
                <ul className="mt-4 space-y-3 text-sm">
                  {(ru
                    ? ["Цепляет ли первая фраза", "Конкретика: детали, цифры, имена", "Показываешь или рассказываешь", "Есть ли рефлексия: как ты изменился", "Структура, ритм, клише и слова-паразиты", "Лимит и ответ на вопрос"]
                    : uzOn() ? ["Birinchi gap eʼtiborni tortadimi", "Aniqlik: tafsilotlar, raqamlar, ismlar", "Koʻrsatyapsanmi yoki aytib beryapsanmi", "Mulohaza bormi: qanday oʻzgarding", "Tuzilma, ritm, siyqa iboralar va ortiqcha soʻzlar", "Limit va savolga javob"]
                    : ["Does the first line hook", "Specifics: details, numbers, names", "Showing vs telling", "Reflection: how you changed", "Structure, rhythm, clichés and fillers", "Length and answering the prompt"]
                  ).map((x) => <li key={x} className="flex gap-2.5"><CheckCircle2 size={17} className="shrink-0 text-mint" />{x}</li>)}
                </ul>
              </section>
            )}
            {busy && (
              <section className="card grid place-items-center p-10 text-center">
                <Bot size={28} className="text-lilac" />
                <p className="mt-3 font-display text-lg font-bold">{ru ? "Читаю как приёмная комиссия…" : uzOn() ? "Qabul komissiyasi xodimidek oʻqiyapman…" : "Reading like an admissions officer…"}</p>
                <p className="mt-1 text-sm text-muted">{ai.sample ? "Claude · 10–40 s" : ""}</p>
              </section>
            )}
            {doc.review && !busy && <Review doc={doc} />}
          </aside>
        </div>
      )}
    </Page>
  );
}

function Review({ doc }: { doc: EssayDoc }) {
  const { locale } = useApp();
  const ru = locale === "ru";
  const r = doc.review!;
  const prev = doc.history.length >= 2 ? doc.history[doc.history.length - 2].score : null;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <section className="card p-4 sm:p-6">
        <div className="flex items-center gap-5">
          <Ring value={r.score} size={96} stroke={8} />
          <div>
            <p className="eyebrow">{ru ? "Оценка черновика" : uzOn() ? "Qoralama bahosi" : "Draft score"} {r.source === "ai" ? "· Claude" : "· Getin"}</p>
            {prev !== null && <p className={`mt-1 text-sm font-bold ${r.score >= prev ? "text-mint" : "text-bad"}`}>{r.score >= prev ? "+" : ""}{r.score - prev} {ru ? "к прошлой проверке" : uzOn() ? "oldingi tekshiruvga nisbatan" : "vs last check"}</p>}
            <p className="mt-2 text-[15px] leading-snug">{r.verdict}</p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3">
          {r.scores.map((x) => (
            <div key={x.key} title={x.note}>
              <div className="flex justify-between text-xs font-bold"><span>{x.label}</span><span className="text-muted">{x.value}</span></div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-soft"><motion.div initial={{ width: 0 }} animate={{ width: `${x.value}%` }} transition={{ duration: 0.7 }} className={`h-full rounded-full ${x.value >= 75 ? "bg-mint" : x.value >= 50 ? "bg-warn" : "bg-bad"}`} /></div>
            </div>
          ))}
        </div>
      </section>

      {r.fixes.length > 0 && (
        <section className="card p-4 sm:p-6">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Wrench size={18} className="text-pink" /> {ru ? "Что улучшить" : uzOn() ? "Nimani yaxshilash kerak" : "What to improve"}</h3>
          <ol className="mt-4 space-y-4">
            {r.fixes.map((f, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pink text-xs font-bold text-on-primary">{i + 1}</span>
                <div className="min-w-0 text-sm">
                  <p className="font-bold">{f.issue}</p>
                  {f.quote && <p className="mt-1.5 rounded-xl border-l-2 border-bad bg-bad-soft/50 px-3 py-1.5 font-[Georgia,serif] italic text-ink/80">“{f.quote}”</p>}
                  <p className="mt-1.5 leading-relaxed text-muted">{f.how}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {r.rewrite && (
        <section className="card p-4 sm:p-6">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Quote size={18} className="text-lilac" /> {ru ? "Как это может звучать" : uzOn() ? "Buni qanday yozish mumkin" : "How it could sound"}</h3>
          <p className="mt-3 text-sm text-muted line-through decoration-bad/60">{r.rewrite.before}</p>
          <p className="mt-2 flex gap-2 font-[Georgia,serif] text-[15px] leading-relaxed"><ArrowRight size={16} className="mt-1 shrink-0 text-mint" />{r.rewrite.after}</p>
          <p className="mt-3 text-xs text-muted">{ru ? "Это пример приёма. Перепиши своими словами, иначе текст потеряет твой голос." : uzOn() ? "Bu faqat usulni koʻrsatadi. Oʻz ovozingni saqlash uchun uni oʻz soʻzlaring bilan qayta yoz." : "This shows the technique. Rewrite it in your own words to keep your voice."}</p>
        </section>
      )}

      {r.strengths.length > 0 && (
        <section className="card p-4 sm:p-6">
          <h3 className="eyebrow text-mint">{ru ? "Уже хорошо" : uzOn() ? "Yaxshi chiqqan joylari" : "Already good"}</h3>
          <ul className="mt-3 space-y-2 text-sm">{r.strengths.map((x) => <li key={x} className="flex gap-2.5"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-mint" />{x}</li>)}</ul>
        </section>
      )}

      {r.questions.length > 0 && (
        <section className="card p-4 sm:p-6">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><HelpCircle size={18} className="text-warn" /> {ru ? "Ответь себе, чтобы копнуть глубже" : uzOn() ? "Mavzuni chuqurroq ochish uchun shu savollarga javob ber" : "Answer these to dig deeper"}</h3>
          <ul className="mt-3 space-y-2 text-sm">{r.questions.map((x) => <li key={x} className="rounded-xl bg-soft px-3 py-2">{x}</li>)}</ul>
        </section>
      )}
    </motion.div>
  );
}
