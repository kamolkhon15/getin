"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Compass } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Sheet } from "@/components/Sheet";
import { CARDS, DOES, LIMIT, SUBJECTS, VALUES, emptyAnswers, fieldsOf, result, topTracks, type Answers, type Choice, type Rate } from "@/lib/fieldTest";
import { MAJORS, TRACKS } from "@/lib/fields";
import type { Locale } from "@/lib/types";

const TXT = {
  ru: {
    title: "Найди своё направление", close: "Закрыть", back: "Назад", next: "Дальше", again: "Пройти заново",
    intro: "Около 3 минут. Отвечай, как чувствуешь: правильных ответов нет.", start: "Начать",
    card: "Тебе бы понравилось…", rates: ["Не моё", "Нормально", "Да, хочу"],
    subjects: "Какие предметы тебе даются или нравятся?", values: "Что для тебя важнее в работе?",
    narrow: "Что тянет сильнее?", upTo: (n: number) => `Можно выбрать до ${n}`, none: "Ничего из этого",
    done: "Тебе подходит", unclear: "Интересы пока ровные, явного лидера нет. Это нормально: вот с чего стоит начать пробовать.",
    empty: "Пока ничего не зацепило. Пройди ещё раз и смело отмечай «Да, хочу», даже если кажется, что не получится.",
    because: "Твои ответы", choose: "Отметь одно или несколько. Первое станет главным, под него подстроится план.",
    pick: (n: number) => (n > 1 ? `Выбрать ${n} направления` : "Выбрать это направление"), later: "Пока не решать", note: "Тест подсказывает, а решаешь ты. Направление можно поменять в любой момент.",
    main: "Главное",
  },
  en: {
    title: "Find your field", close: "Close", back: "Back", next: "Next", again: "Start over",
    intro: "About 3 minutes. Go with your gut: there are no right answers.", start: "Start",
    card: "Would you enjoy…", rates: ["Not me", "It's okay", "Yes, I'm in"],
    subjects: "Which subjects are you good at or enjoy?", values: "What matters more to you in work?",
    narrow: "Which one pulls you more?", upTo: (n: number) => `Choose up to ${n}`, none: "None of these",
    done: "Good fits for you", unclear: "Your interests are even, with no clear leader. That's normal: here is where to start trying things.",
    empty: "Nothing stood out yet. Try again and tap “Yes, I'm in” freely, even if you doubt you could do it.",
    because: "You chose", choose: "Tick one or more. The first becomes your main field and shapes your plan.",
    pick: (n: number) => (n > 1 ? `Choose ${n} fields` : "Choose this field"), later: "Decide later", note: "The test suggests, you decide. You can change your field any time.",
    main: "Main",
  },
  uz: {
    title: "Oʻz yoʻnalishingni top", close: "Yopish", back: "Orqaga", next: "Keyingi", again: "Qaytadan oʻtish",
    intro: "Taxminan 3 daqiqa. Koʻnglingdagini tanla: toʻgʻri javob yoʻq.", start: "Boshlash",
    card: "Senga yoqarmidi…", rates: ["Menga emas", "Boʻladi", "Ha, xohlayman"],
    subjects: "Qaysi fanlar senga oson yoki yoqadi?", values: "Ishda sen uchun nima muhimroq?",
    narrow: "Qaysi biri koʻproq tortadi?", upTo: (n: number) => `${n} tagacha tanlash mumkin`, none: "Hech qaysi",
    done: "Senga mos keladi", unclear: "Qiziqishlaring hozircha teng, aniq yetakchi yoʻq. Bu normal: sinab koʻrishni shulardan boshla.",
    empty: "Hozircha hech narsa qiziqtirmadi. Yana bir bor oʻt va qoʻlimdan kelmaydi deb oʻylasang ham, «Ha, xohlayman»ni bemalol bos.",
    because: "Sen tanlagansan", choose: "Bitta yoki bir nechtasini belgila. Birinchisi asosiy boʻladi va reja unga moslashadi.",
    pick: (n: number) => (n > 1 ? `${n} ta yoʻnalishni tanlash` : "Shu yoʻnalishni tanlash"), later: "Hozircha hal qilmayman", note: "Test maslahat beradi, qarorni sen qabul qilasan. Yoʻnalishni istalgan payt oʻzgartirsa boʻladi.",
    main: "Asosiy",
  },
} satisfies Record<Locale, unknown>;

/** Screens: 0 intro, then one per card, subjects, values, one per strong area, result. */
const FIRST_CHOICE = CARDS.length + 1;
const FIRST_NARROW = FIRST_CHOICE + 2;

/**
 * Career test for a student who has not chosen a field. Keeps its answers while mounted, so closing it by accident loses nothing.
 * `onResult` gets the best matches as soon as they are known, `onPick` the fields the student agreed to (main one first).
 */
export function FieldTest({ open, onClose, onResult, onPick, locale }: { open: boolean; onClose: () => void; onResult: (ids: string[]) => void; onPick: (ids: string[]) => void; locale: Locale }) {
  const L = TXT[locale];
  const [a, setA] = useState<Answers>(emptyAnswers);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const lock = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  // Every screen starts from its top, even after a long list.
  useEffect(() => { box.current?.closest("dialog")?.scrollTo({ top: 0 }); }, [at]);

  const tracks = at >= FIRST_NARROW ? topTracks(a) : [];
  const last = FIRST_NARROW + 3;
  const res = at === last ? result(a) : null;

  const go = (n: number, next = a) => {
    if (n === last) {
      const ids = result(next).matches.map((m) => m.id);
      setPicked(ids.slice(0, 1));
      if (ids.length) onResult(ids);
    }
    setAt(n);
  };
  const rate = (r: Rate, now: number) => {
    // A double tap must not answer the next card too.
    if (now - lock.current < 250) return;
    lock.current = now;
    const next = { ...a, cards: { ...a.cards, [CARDS[at - 1].id]: r } };
    setA(next);
    go(at + 1, next);
  };
  const flip = (list: string[], id: string, max: number) => (list.includes(id) ? list.filter((x) => x !== id) : list.length < max ? [...list, id] : list);
  const restart = () => { setA(emptyAnswers()); setPicked([]); setAt(1); };

  const card = at >= 1 && at <= CARDS.length ? CARDS[at - 1] : null;
  const track = at >= FIRST_NARROW && at < last ? tracks[at - FIRST_NARROW].id : null;

  let body;
  if (at === 0)
    body = (
      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-accent-soft text-pink"><Compass size={30} /></span>
        <p className="max-w-sm text-[17px] leading-relaxed">{L.intro}</p>
        <button type="button" className="btn-primary w-full max-w-xs" onClick={() => go(1)}>{L.start}</button>
      </div>
    );
  else if (card)
    body = (
      <div className="flex flex-1 flex-col">
        <div className="flex flex-1 flex-col justify-center py-4" aria-live="polite">
          <p className="text-sm font-semibold text-muted">{L.card}</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={card.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.14 }} className="mt-2 text-[22px] font-bold leading-snug sm:text-[26px]">
              {card.text[locale]}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {([2, 1, 0] as Rate[]).map((r) => (
            <button key={r} type="button" aria-pressed={a.cards[card.id] === r} onClick={(e) => rate(r, e.timeStamp)} className={`min-h-13 rounded-2xl border px-4 py-3 text-[16px] font-bold transition active:scale-[0.98] ${a.cards[card.id] === r ? "border-pink bg-accent-soft" : "border-line bg-soft/60 sm:hover:border-pink/60"}`}>{L.rates[r]}</button>
          ))}
        </div>
      </div>
    );
  else if (at < FIRST_NARROW) {
    const key = at === FIRST_CHOICE ? "subjects" : "values";
    const list = key === "subjects" ? SUBJECTS : VALUES;
    body = (
      <Many key={key} title={L[key]} hint={L.upTo(LIMIT[key])} max={LIMIT[key]} value={a[key]} options={list} locale={locale} wrap={key === "subjects"}
        onToggle={(id) => setA({ ...a, [key]: flip(a[key], id, LIMIT[key]) })} onNext={() => go(at + 1)} next={L.next} none={L.none} />
    );
  } else if (track) {
    const list: Choice[] = fieldsOf(track).map((m) => ({ id: m.id, text: DOES[m.id], w: {} }));
    const value = a.narrow[track] ?? [];
    body = (
      <Many key={track} eyebrow={TRACKS[track].group[locale]} title={L.narrow} hint={L.upTo(LIMIT.narrow)} max={LIMIT.narrow} value={value} options={list} locale={locale}
        onToggle={(id) => setA({ ...a, narrow: { ...a.narrow, [track]: flip(value, id, LIMIT.narrow) } })} onNext={() => go(at + 1)} next={L.next} none={L.none} />
    );
  } else if (res)
    body = !res.matches.length ? (
      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <p className="max-w-sm text-[17px] leading-relaxed">{L.empty}</p>
        <button type="button" className="btn-primary w-full max-w-xs" onClick={restart}>{L.again}</button>
      </div>
    ) : (
      <div className="flex flex-1 flex-col">
        <h3 className="font-display text-2xl font-bold leading-tight">{L.done}</h3>
        <p className="mt-2 text-sm text-muted">{res.unclear ? L.unclear : L.choose}</p>
        <div className="mt-4 space-y-2">
          {res.matches.map((m) => {
            const on = picked.includes(m.id);
            const order = res.matches.map((x) => x.id);
            return (
              <button key={m.id} type="button" aria-pressed={on} onClick={() => setPicked(order.filter((x) => (x === m.id ? !on : picked.includes(x))))} className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${on ? "border-pink bg-accent-soft" : "border-line bg-soft/60"}`}>
                <Box on={on} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 text-[17px] font-bold leading-tight">
                    {MAJORS.find((x) => x.id === m.id)!.label[locale]}
                    {picked.length > 1 && picked[0] === m.id && <span className="rounded-full bg-pink px-2 py-0.5 text-[11px] font-bold text-on-primary">{L.main}</span>}
                  </span>
                  <span className="mt-1 block text-sm leading-snug">{DOES[m.id][locale]}.</span>
                  {m.because.length > 0 && <span className="mt-2 block text-[13px] leading-snug text-muted">{L.because}: {m.because.map((b) => (locale === "en" ? `“${b.en}”` : `«${b[locale]}»`)).join(", ")}</span>}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">{L.note}</p>
        <div className="sticky bottom-[calc(-1.25rem-env(safe-area-inset-bottom))] -mx-1 mt-3 space-y-1 bg-card px-1 pb-2 pt-2">
          <button type="button" className="btn-primary w-full disabled:opacity-40" disabled={!picked.length} onClick={() => onPick(picked)}>{L.pick(picked.length)}</button>
          <div className="flex justify-between text-sm font-semibold text-muted">
            <button type="button" className="px-2 py-2.5 hover:text-ink" onClick={restart}>{L.again}</button>
            <button type="button" className="px-2 py-2.5 hover:text-ink" onClick={onClose}>{L.later}</button>
          </div>
        </div>
      </div>
    );

  return (
    <Sheet open={open} onClose={onClose} title={L.title} closeLabel={L.close}>
      {open && (
        <div ref={box} className="flex min-h-[min(30rem,62dvh)] flex-col">
          {at > 0 && at < last && (
            <div className="flex items-center gap-3">
              <button type="button" aria-label={L.back} onClick={() => setAt(at - 1)} className="-ml-2 grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted hover:text-ink"><ArrowLeft size={20} /></button>
              <div role="progressbar" aria-label={L.title} aria-valuemin={0} aria-valuemax={last - 1} aria-valuenow={at} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${(at / (last - 1)) * 100}%` }} />
              </div>
              <span className="w-12 text-right text-xs font-semibold tabular-nums text-muted">{at} / {last - 1}</span>
            </div>
          )}
          {body}
        </div>
      )}
    </Sheet>
  );
}

const Box = ({ on }: { on: boolean }) => (
  <span aria-hidden className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 ${on ? "border-pink bg-pink text-on-primary" : "border-muted/60"}`}>{on && <Check size={14} strokeWidth={3.5} />}</span>
);

/** Choose several. Options beyond the limit are switched off instead of silently replacing an earlier answer. */
function Many({ eyebrow, title, hint, max, value, options, locale, wrap, onToggle, onNext, next, none }: {
  eyebrow?: string; title: string; hint: string; max: number; value: string[]; options: Choice[]; locale: Locale; wrap?: boolean;
  onToggle: (id: string) => void; onNext: () => void; next: string; none: string;
}) {
  return (
    <div className="flex flex-1 flex-col pt-3">
      {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
      <h3 className="text-[20px] font-bold leading-snug sm:text-[22px]">{title}</h3>
      <p className="mt-1 text-sm text-muted">{hint}</p>
      <div className={`mt-4 flex-1 content-start ${wrap ? "flex flex-wrap items-start gap-2" : "grid gap-2"}`}>
        {options.map((o) => {
          const on = value.includes(o.id);
          return (
            <button key={o.id} type="button" aria-pressed={on} disabled={!on && value.length >= max} onClick={() => onToggle(o.id)} className={`flex items-start gap-3 border text-left text-[15px] font-semibold leading-snug transition disabled:opacity-45 ${wrap ? "rounded-full px-4 py-2.5" : "rounded-2xl px-4 py-3"} ${on ? "border-pink bg-accent-soft" : "border-line bg-soft/60"}`}>
              {!wrap && <Box on={on} />}{o.text[locale]}
            </button>
          );
        })}
      </div>
      <div className="sticky bottom-[calc(-1.25rem-env(safe-area-inset-bottom))] -mx-1 mt-3 bg-card px-1 pb-2 pt-2">
        <button type="button" className={`w-full ${value.length ? "btn-primary" : "btn-ghost"}`} onClick={onNext}>{value.length ? next : none}</button>
      </div>
    </div>
  );
}
