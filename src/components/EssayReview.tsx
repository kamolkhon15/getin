"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Check, CheckCircle2, HelpCircle, Bot, Lightbulb, Loader2, Quote, ArrowRight, ScanSearch, ShieldCheck, TriangleAlert, Wrench, X } from "lucide-react";
import { Ring } from "@/components/motion";
import { askLater } from "@/lib/mentorBus";
import { place, type Placed } from "@/lib/essayMarks";
import type { AiCheck, AiReason, EssayDoc, EssayMark, Locale, MarkCat } from "@/lib/types";

type L = Locale;
const T = (l: L, ru: string, uz: string, en: string) => (l === "ru" ? ru : l === "uz" ? uz : en);

/** Categories join into four colours, so the text stays readable. */
export type Group = "language" | "style" | "cliche" | "idea";
const GROUP: Record<MarkCat, Group> = { grammar: "language", spelling: "language", punctuation: "language", style: "style", cliche: "cliche", vague: "idea", logic: "idea" };
export const groupOf = (m: EssayMark) => GROUP[m.cat] ?? "style";
const TONE: Record<Group, { line: string; on: string; dot: string }> = {
  language: { line: "border-bad", on: "bg-bad-soft", dot: "bg-bad" },
  style: { line: "border-lilac", on: "bg-lilac/25", dot: "bg-lilac" },
  cliche: { line: "border-pink", on: "bg-pink/25", dot: "bg-pink" },
  idea: { line: "border-warn", on: "bg-warn-soft", dot: "bg-warn" },
};
const groupName = (g: Group, l: L) => ({
  language: T(l, "Язык", "Til", "Language"), style: T(l, "Стиль", "Uslub", "Style"),
  cliche: T(l, "Клише", "Siyqa iboralar", "Clichés"), idea: T(l, "Смысл", "Mazmun", "Content"),
}[g]);
const catName = (c: MarkCat, l: L) => ({
  grammar: T(l, "Грамматика", "Grammatika", "Grammar"), spelling: T(l, "Правописание", "Imlo", "Spelling"), punctuation: T(l, "Пунктуация", "Tinish belgilari", "Punctuation"),
  style: T(l, "Стиль", "Uslub", "Style"), cliche: T(l, "Клише", "Siyqa ibora", "Cliché"), vague: T(l, "Расплывчато", "Noaniq", "Vague"), logic: T(l, "Смысл", "Mazmun", "Content"),
}[c]);

/** The essay with highlighted places. Tap one to see what is wrong and fix it. */
export function MarkedText({ text, marks, locale: l, onFix, onSkip }: { text: string; marks: EssayMark[]; locale: L; onFix: (p: Placed) => void; onSkip: (id: string) => void }) {
  const [only, setOnly] = useState<Group | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const all = useMemo(() => place(text, marks), [text, marks]);
  const groups = (Object.keys(TONE) as Group[]).map((g) => ({ g, n: all.filter((p) => groupOf(p.mark) === g).length })).filter((x) => x.n);
  const shownGroup = only && groups.some((x) => x.g === only) ? only : null;
  const shown = shownGroup ? all.filter((p) => groupOf(p.mark) === shownGroup) : all;
  const at = shown.findIndex((p) => p.mark.id === open);
  const cur = at >= 0 ? shown[at] : null;
  const nextAfter = () => setOpen((shown[at + 1] ?? shown[at - 1])?.mark.id ?? null);

  // The card sits at the bottom of the screen: keep the chosen place above it.
  useEffect(() => {
    if (open) document.getElementById(`mark-${open}`)?.scrollIntoView({ block: window.innerWidth < 640 ? "start" : "nearest", behavior: "smooth" });
  }, [open]);

  const parts: React.ReactNode[] = [];
  let pos = 0;
  for (const p of shown) {
    if (p.from > pos) parts.push(text.slice(pos, p.from));
    const tone = TONE[groupOf(p.mark)];
    const on = p.mark.id === open;
    parts.push(
      // A span, not a button: buttons don't wrap across lines like text does.
      <span key={p.mark.id} id={`mark-${p.mark.id}`} role="button" tabIndex={0} onClick={() => setOpen(on ? null : p.mark.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(on ? null : p.mark.id); } }} aria-pressed={on} aria-label={`${catName(p.mark.cat, l)}: ${text.slice(p.from, p.to)}`}
        className={`scroll-mt-24 cursor-pointer rounded-t-[3px] border-b-2 ${tone.line} ${on ? tone.on : "hover:bg-ink/[0.06]"}`}>
        {text.slice(p.from, p.to)}
      </span>,
    );
    pos = p.to;
  }
  parts.push(text.slice(pos));

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-1.5">
        {groups.length > 1 && <button onClick={() => setOnly(null)} aria-pressed={!shownGroup} className={`chip !px-3 !py-1.5 text-xs ${!shownGroup ? "!border-ink" : "text-muted"}`}>{T(l, "Все", "Hammasi", "All")} {all.length}</button>}
        {groups.map(({ g, n }) => (
          <button key={g} onClick={() => setOnly(shownGroup === g ? null : g)} aria-pressed={shownGroup === g} className={`chip !px-3 !py-1.5 text-xs ${shownGroup === g ? "!border-ink" : "text-muted"}`}>
            <span className={`h-2 w-2 rounded-full ${TONE[g].dot}`} />{groupName(g, l)} {n}
          </button>
        ))}
        {!all.length && <p className="flex items-center gap-2 text-sm text-mint"><CheckCircle2 size={16} /> {T(l, "Замечаний в тексте не осталось.", "Matnda izoh qolmadi.", "No remarks left in the text.")}</p>}
      </div>
      <div className="mt-3 whitespace-pre-wrap break-words rounded-2xl border border-line bg-paper/50 p-4 font-[Georgia,serif] text-[17px] leading-[1.85] sm:p-5">{parts}</div>
      {cur ? (
        <div role="status" className="sticky bottom-[calc(var(--tabbar)+0.5rem)] z-20 mt-3 rounded-2xl border border-line bg-card p-4 shadow-[0_12px_40px_-12px_var(--shade)]">
          <div className="flex items-start justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-bold"><span className={`h-2.5 w-2.5 rounded-full ${TONE[groupOf(cur.mark)].dot}`} />{catName(cur.mark.cat, l)} <span className="font-semibold text-muted">{at + 1}/{shown.length}</span></p>
            <button onClick={() => setOpen(null)} aria-label={T(l, "Закрыть", "Yopish", "Close")} className="-m-2 p-2 text-muted hover:text-ink"><X size={16} /></button>
          </div>
          {cur.mark.fix !== undefined && (
            <p className="mt-2 font-[Georgia,serif] text-[15px]"><span className="text-muted line-through decoration-bad">{cur.mark.quote}</span> <ArrowRight size={14} className="mx-1 inline text-muted" /> <b>{cur.mark.fix || T(l, "(убрать)", "(olib tashlash)", "(remove)")}</b></p>
          )}
          <p className="mt-1.5 text-sm leading-relaxed">{cur.mark.why}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {cur.mark.fix !== undefined && <button onClick={() => { nextAfter(); onFix(cur); }} className="btn-primary !px-4 !py-2 text-sm"><Check size={15} /> {T(l, "Исправить", "Tuzatish", "Fix")}</button>}
            <button onClick={() => { nextAfter(); onSkip(cur.mark.id); }} className="btn-ghost !px-4 !py-2 text-sm">{T(l, "Пропустить", "Oʻtkazib yuborish", "Skip")}</button>
            {shown.length > 1 && <button onClick={() => setOpen(shown[(at + 1) % shown.length].mark.id)} className="btn-ghost !px-4 !py-2 text-sm">{T(l, "Дальше", "Keyingisi", "Next")} <ArrowRight size={15} /></button>}
            {cur.mark.fix === undefined && (
              <Link href="/mentor" onClick={() => askLater(T(l, `В моём эссе есть место «${cur.mark.quote}». Замечание: ${cur.mark.why} Помоги придумать, чем его заменить: задай мне вопросы.`, `Essemda «${cur.mark.quote}» degan joy bor. Izoh: ${cur.mark.why} Uni nimaga almashtirishni topishga yordam ber: menga savollar ber.`, `My essay has this place: "${cur.mark.quote}". The remark: ${cur.mark.why} Help me find something better: ask me questions.`))} className="btn-ghost !px-4 !py-2 text-sm"><Bot size={15} /> {T(l, "Спросить ментора", "Mentordan soʻrash", "Ask the mentor")}</Link>
            )}
          </div>
        </div>
      ) : shown.length > 0 && <p className="mt-2 text-xs text-muted">{T(l, "Нажми на подчёркнутое место, чтобы увидеть объяснение.", "Izohni koʻrish uchun tagi chizilgan joyni bos.", "Tap an underlined place to see why.")}</p>}
    </div>
  );
}

const REASON = (r: AiReason, l: L) => ({
  contrast: T(l, "Приём «не X, а Y»: чат-боты ставят его очень часто.", "«X emas, balki Y» usuli: chat-botlar uni juda koʻp ishlatadi.", "The \"not X, but Y\" turn, a chatbot favourite."),
  words: T(l, "Нарядные слова, которые любит ИИ. Скажи проще, как в разговоре.", "AI yoqtiradigan bezakli soʻzlar. Suhbatdagidek soddaroq ayt.", "Ornate words AI leans on. Say it as you would out loud."),
  connector: T(l, "Шаблонная связка в начале предложения. Обычно её можно просто убрать.", "Gap boshidagi qolip bogʻlovchi. Odatda olib tashlasa ham boʻladi.", "A stock connector at the start. You can usually drop it."),
  aphorism: T(l, "Готовая мудрость. Что именно случилось и что ты сделал после?", "Tayyor hikmat. Aynan nima boʻldi va keyin nima qilding?", "A ready-made insight. What exactly happened, and what did you do next?"),
  triad: T(l, "Ровная тройка перечисления: частый ритм ИИ. Оставь одно, самое точное.", "Tekis uchlik sanash: AIning odatiy ritmi. Eng aniq bittasini qoldir.", "A neat list of three, a common AI rhythm. Keep the one that is most true."),
  pattern: T(l, "Модель видит здесь слова и ритм, частые в текстах ИИ. Добавь деталь, которую знаешь только ты.", "Model bu yerda AI matnlariga xos soʻz va ritmni koʻryapti. Faqat sen biladigan tafsilot qoʻsh.", "The model sees words and rhythm common in AI text. Add a detail only you know."),
}[r]);

/** Shown above every tab when a lot of the essay reads like AI: a warning with the places to look at, never an accusation. */
function AiAlert({ ai, text, locale: l, onShow }: { ai: AiCheck; text: string; locale: L; onShow?: () => void }) {
  // Places the student has already rewritten are gone from the list.
  const places = ai.passages.filter((p) => text.includes(p.quote));
  return (
    <section role="alert" className="rounded-3xl border border-bad/50 bg-bad-soft p-4 sm:p-5">
      <h3 className="flex items-start gap-2.5 font-display text-lg font-bold leading-snug"><TriangleAlert size={20} className="mt-0.5 shrink-0 text-bad" />{T(l, "Текст сильно похож на написанный ИИ", "Matn AI yozganiga juda oʻxshaydi", "This text reads a lot like AI")}</h3>
      <p className="mt-2 text-sm leading-relaxed">{T(l, "Это предупреждение, а не обвинение: проверка может ошибаться. Но комиссия может подумать то же самое, поэтому перепиши эти места своими словами.", "Bu ogohlantirish, ayblov emas: tekshiruv adashishi mumkin. Lekin qabul komissiyasi ham shunday oʻylashi mumkin, shuning uchun bu joylarni oʻz soʻzlaring bilan qayta yoz.", "This is a warning, not an accusation: the check can be wrong. But an admissions reader may think the same, so rewrite these places in your own words.")}</p>
      {onShow && places.length > 0 && (
        <>
          <ul className="mt-3 space-y-2">
            {places.slice(0, 2).map((p) => <li key={p.quote} className="line-clamp-3 border-l-2 border-bad pl-3 font-[Georgia,serif] text-[15px] italic leading-relaxed">{p.quote}</li>)}
          </ul>
          <button onClick={onShow} className="btn-ghost mt-3 !px-4 !py-2 text-sm"><ScanSearch size={15} /> {T(l, "Все места и что с ними делать", "Barcha joylar va ular bilan nima qilish", "All the places and what to do")}</button>
        </>
      )}
    </section>
  );
}

export function AiPanel({ ai, locale: l }: { ai: AiCheck; locale: L }) {
  if (ai.level === "unknown")
    return (
      <section className="card p-4 sm:p-6">
        <h3 className="flex items-center gap-2 font-display text-lg font-bold"><ScanSearch size={18} className="text-lilac" /> {T(l, "Проверка на ИИ", "AIga tekshiruv", "AI check")}</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">{ai.why === "short" ? T(l, "Нужно хотя бы 80 слов: на коротком тексте оценка случайна.", "Kamida 80 ta soʻz kerak: qisqa matnda baho tasodifiy chiqadi.", "Needs at least 80 words: on short text the estimate is a coin toss.") : T(l, "Проверка работает с английским и русским текстом.", "Tekshiruv ingliz va rus tilidagi matn bilan ishlaydi.", "This check works with English and Russian text.")}</p>
      </section>
    );
  const at = { low: 0, mid: 1, high: 2 }[ai.level];
  const names = [T(l, "Явных нет", "Yaqqoli yoʻq", "None obvious"), T(l, "Есть немного", "Biroz bor", "Some"), T(l, "Много", "Koʻp", "Many")];
  const color = ["bg-muted", "bg-warn", "bg-bad"][at];
  return (
    <div className="space-y-4">
      <section className="card p-4 sm:p-6">
        <p className="eyebrow">{T(l, "Признаки текста ИИ", "AI matni belgilari", "Signs of AI text")}</p>
        <p className="mt-2 font-display text-3xl font-bold">{names[at]}</p>
        <div className="mt-4 grid grid-cols-3 gap-1.5" aria-hidden>{[0, 1, 2].map((i) => <div key={i} className={`h-2 rounded-full ${i <= at ? color : "bg-soft"}`} />)}</div>
        <p className="mt-4 text-[15px] leading-relaxed">{[
          T(l, "Проверка не нашла типичных следов чат-бота. Это не значит, что писал человек: живые личные истории от новых моделей она часто пропускает.", "Tekshiruv chat-botning odatiy izlarini topmadi. Bu matnni inson yozgan degani emas: yangi modellar yozgan jonli shaxsiy hikoyalarni u koʻpincha oʻtkazib yuboradi.", "The check found no typical chatbot traces. That doesn't mean a person wrote it: it often misses lively personal stories by new models."),
          T(l, "Есть места, которые звучат шаблонно. Перепиши их своими словами.", "Qolipga oʻxshab yangraydigan joylar bor. Ularni oʻz soʻzlaring bilan qayta yoz.", "Some places sound templated. Rewrite them in your own words."),
          T(l, "Многое звучит как у чат-бота. Если писал сам, добавь своих деталей. Если помогал ИИ, перепиши эти места заново.", "Koʻp joyi chat-botnikiga oʻxshaydi. Oʻzing yozgan boʻlsang, oʻz tafsilotlaringni qoʻsh. AI yordam bergan boʻlsa, bu joylarni qaytadan yoz.", "Much of it sounds like a chatbot. If you wrote it yourself, add your own details. If AI helped, rewrite these places from scratch."),
        ][at]}</p>
        <p className="mt-4 flex gap-2.5 rounded-2xl bg-soft p-3 text-[13px] leading-relaxed text-muted"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-lilac" />{T(l, "Это подсказка, а не доказательство. Такие проверки ошибаются в обе стороны, особенно на текстах тех, для кого английский не родной. Вузы не видят этот результат.", "Bu maslahat, isbot emas. Bunday tekshiruvlar ikki tomonga ham adashadi, ayniqsa ingliz tili ona tili boʻlmaganlarda. Universitetlar bu natijani koʻrmaydi.", "This is a hint, not proof. Checks like this err both ways, especially on writing by non-native speakers. Universities don't see this result.")}</p>
      </section>
      {ai.passages.length > 0 && (
        <section className="card p-4 sm:p-6">
          <h3 className="font-display text-lg font-bold">{ai.level === "low" ? T(l, "Что можно оживить", "Nimani jonlantirish mumkin", "Worth making more yours") : T(l, "Подозрительные места", "Shubhali joylar", "Suspicious passages")}</h3>
          <ul className="mt-4 space-y-4">
            {ai.passages.map((p) => (
              <li key={p.quote} className="text-sm">
                <p className="rounded-xl bg-soft px-3 py-2 font-[Georgia,serif] text-[15px] italic leading-relaxed">{p.quote}</p>
                {p.note ? <p className="mt-1.5 leading-relaxed text-muted">{p.note}</p> : p.reasons.slice(0, 2).map((r) => <p key={r} className="mt-1.5 leading-relaxed text-muted">{REASON(r, l)}</p>)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export type Tab = "score" | "ideas" | "ai";

export function ReviewPanel({ doc, locale: l, waiting, tab, setTab }: { doc: EssayDoc; locale: L; waiting: boolean; tab: Tab; setTab: (t: Tab) => void }) {
  const r = doc.review!;
  const prev = !waiting && doc.history.length >= 2 ? doc.history[doc.history.length - 2].score : null;
  const tabs: [Tab, string][] = [["score", T(l, "Оценка", "Baho", "Score")], ["ideas", T(l, "Идеи", "Gʻoyalar", "Ideas")], ["ai", T(l, "ИИ-проверка", "AI tekshiruvi", "AI check")]];
  const ideas = r.ideas ?? [];
  return (
    <div className="space-y-4">
      <div role="tablist" className="flex gap-1 rounded-full border border-line bg-card p-1">
        {tabs.map(([k, name]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`flex-1 whitespace-nowrap rounded-full px-2 py-2 text-[13px] font-bold transition sm:text-sm ${tab === k ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}>{name}</button>
        ))}
      </div>
      {r.ai?.level === "high" && !r.ai.early && <AiAlert ai={r.ai} text={doc.text} locale={l} onShow={tab === "ai" ? undefined : () => setTab("ai")} />}
      {waiting && <p role="status" className="flex items-center gap-2 px-1 text-sm text-muted"><Loader2 size={15} className="shrink-0 animate-spin text-lilac" /> {r.source === "ai" ? T(l, "ИИ дописывает разбор…", "AI tahlilni yozib tugatmoqda…", "The AI is still writing the review…") : T(l, "Первые замечания готовы. Подробный разбор от ИИ обычно приходит меньше чем за минуту.", "Dastlabki izohlar tayyor. AI batafsil tahlili odatda bir daqiqadan kam vaqtda keladi.", "First remarks are ready. The detailed AI review usually takes less than a minute.")}</p>}

      <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        {tab === "score" && (
          <>
            <section className="card p-4 sm:p-6">
              <div className="flex items-center gap-5">
                <Ring value={r.score} size={96} stroke={8} />
                <div className="min-w-0">
                  <p className="eyebrow">{T(l, "Оценка черновика", "Qoralama bahosi", "Draft score")}</p>
                  {prev !== null && prev !== r.score && <p className={`mt-1 text-sm font-bold ${r.score > prev ? "text-mint" : "text-bad"}`}>{r.score > prev ? "+" : ""}{r.score - prev} {T(l, "к прошлой проверке", "oldingi tekshiruvga nisbatan", "vs last check")}</p>}
                  <p className="mt-2 text-[15px] leading-snug">{r.verdict}</p>
                </div>
              </div>
              <div className="mt-5 grid gap-x-5 gap-y-3.5 sm:grid-cols-2">
                {r.scores.map((x) => (
                  <div key={x.key}>
                    <div className="flex justify-between text-xs font-bold"><span>{x.label}</span><span className="text-muted">{x.value}</span></div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-soft"><div className={`h-full rounded-full ${x.value >= 75 ? "bg-mint" : x.value >= 50 ? "bg-warn" : "bg-bad"}`} style={{ width: `${x.value}%` }} /></div>
                    {x.note && <p className="mt-1 text-xs leading-snug text-muted">{x.note}</p>}
                  </div>
                ))}
              </div>
              <p className="mt-5 text-xs text-muted">{T(l, "Оценка говорит о тексте, а не о шансах на поступление.", "Baho matn haqida, qabul qilinish imkoniyati haqida emas.", "The score is about the writing, not your chances of admission.")}</p>
            </section>
            {r.fixes.length > 0 && (
              <section className="card p-4 sm:p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Wrench size={18} className="text-pink" /> {T(l, "Что улучшить", "Nimani yaxshilash kerak", "What to improve")}</h3>
                <ol className="mt-4 space-y-4">
                  {r.fixes.map((f, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pink text-xs font-bold text-on-primary">{i + 1}</span>
                      <div className="min-w-0 text-sm">
                        <p className="font-bold">{f.issue}</p>
                        {f.quote && <p className="mt-1.5 rounded-xl bg-soft px-3 py-1.5 font-[Georgia,serif] italic">{f.quote}</p>}
                        <p className="mt-1.5 leading-relaxed text-muted">{f.how}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {r.strengths.length > 0 && (
              <section className="card p-4 sm:p-6">
                <h3 className="font-display text-lg font-bold">{T(l, "Уже хорошо", "Yaxshi chiqqan joylari", "Already good")}</h3>
                <ul className="mt-3 space-y-2 text-sm">{r.strengths.map((x) => <li key={x} className="flex gap-2.5"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-mint" />{x}</li>)}</ul>
              </section>
            )}
          </>
        )}
        {tab === "ideas" && (
          <>
            {ideas.length > 0 && (
              <section className="card p-4 sm:p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Lightbulb size={18} className="text-warn" /> {T(l, "Как усилить эту историю", "Bu hikoyani qanday kuchaytirish mumkin", "How to make this story stronger")}</h3>
                <ul className="mt-4 space-y-4 text-sm">{ideas.map((x) => <li key={x.title}><p className="font-bold">{x.title}</p><p className="mt-1 leading-relaxed text-muted">{x.text}</p></li>)}</ul>
              </section>
            )}
            {r.rewrite && (
              <section className="card p-4 sm:p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Quote size={18} className="text-lilac" /> {T(l, "Как это может звучать", "Buni qanday yozish mumkin", "How it could sound")}</h3>
                <p className="mt-3 text-sm text-muted line-through decoration-bad/60">{r.rewrite.before}</p>
                <p className="mt-2 font-[Georgia,serif] text-[15px] leading-relaxed">{r.rewrite.after}</p>
                <p className="mt-3 text-xs text-muted">{T(l, "Это пример приёма. Перепиши своими словами, иначе текст потеряет твой голос.", "Bu faqat usulni koʻrsatadi. Oʻz ovozingni saqlash uchun uni oʻz soʻzlaring bilan qayta yoz.", "This shows the technique. Rewrite it in your own words to keep your voice.")}</p>
              </section>
            )}
            {r.questions.length > 0 && (
              <section className="card p-4 sm:p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold"><HelpCircle size={18} className="text-lilac" /> {T(l, "Ответь себе, чтобы копнуть глубже", "Chuqurroq ochish uchun shu savollarga javob ber", "Answer these to dig deeper")}</h3>
                <ul className="mt-3 space-y-2 text-sm">{r.questions.map((x) => <li key={x} className="rounded-xl bg-soft px-3 py-2">{x}</li>)}</ul>
              </section>
            )}
          </>
        )}
        {tab === "ai" && (r.ai ? <AiPanel ai={r.ai} locale={l} /> : <section className="card p-4 text-sm text-muted sm:p-6">{T(l, "Проверь эссе ещё раз, чтобы увидеть этот раздел.", "Bu boʻlimni koʻrish uchun esseni yana bir bor tekshir.", "Check the essay again to see this section.")}</section>)}
      </motion.div>
      {!waiting && (
        <Link href="/mentor" onClick={() => askLater(T(l, `Прочитай моё эссе «${doc.prompt.slice(0, 100)}» и его проверку (${r.score}/100). Что мне сделать в первую очередь, чтобы оно стало сильнее именно для моих вузов?`, `«${doc.prompt.slice(0, 100)}» mavzusidagi essemni va uning tekshiruvini (${r.score}/100) oʻqi. Aynan mening universitetlarim uchun kuchliroq boʻlishi uchun birinchi navbatda nima qilay?`, `Read my essay "${doc.prompt.slice(0, 100)}" and its review (${r.score}/100). What should I do first to make it stronger for my universities?`))} className="card flex items-center gap-3 p-4 transition hover:border-ink/40">
          <Bot size={22} className="shrink-0 text-lilac" />
          <span className="min-w-0 flex-1"><b className="block text-[15px]">{T(l, "Обсудить с ментором", "Mentor bilan muhokama qilish", "Talk it over with the mentor")}</b><span className="text-sm text-muted">{T(l, "Он прочитает это эссе и учтёт твои вузы", "U bu esseni oʻqiydi va universitetlaringni hisobga oladi", "It reads this essay and knows your universities")}</span></span>
          <ArrowRight size={18} className="shrink-0 text-muted" />
        </Link>
      )}
    </div>
  );
}
