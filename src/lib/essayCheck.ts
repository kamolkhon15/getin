import { homeName } from "./countries";
import { localReview, essayPrompt, sanitizeReview } from "./essay";
import { ruleMarks } from "./essayMarks";
import { majorNames } from "./fields";
import type { Sample } from "./ai";
import type { EssayDoc, EssayMark, EssayReview, Locale, NicheState, StudentProfile } from "./types";

/**
 * One essay check, start to finish. The first result is instant (rules and the AI-likeness model run in the browser),
 * then grammar arrives from our server, then the AI review replaces the rule-based one. Any part may fail: the rest stays.
 */
export type Stage = "grammar" | "ai" | "done";
export interface TopicIdea { title: string; scene: string; why: string; start: string }

const T = (l: Locale, ru: string, uz: string, en: string) => (l === "ru" ? ru : l === "uz" ? uz : en);

export const studentInfo = (p: StudentProfile | null, niche: NicheState | null) => ({
  grade: p ? String(p.grade) : "", country: p?.country ? homeName(p.country, "en") : "", major: majorNames(p, "en") || "",
  project: niche?.chosen?.title ?? "",
  activities: [...(p?.activities ?? []).map((a) => a.title), ...(p?.awards ?? []).map((a) => a.title)].filter((x) => x.trim()).slice(0, 10).join("; "),
});

type Line = { t: string; part?: boolean; code?: string; provider?: string; marks?: EssayMark[] | null; ideas?: TopicIdea[]; z?: number; review?: Omit<EssayReview, "at" | "source" | "ai"> & { generic?: { quote: string; note: string }[] } };

async function stream(body: object, signal: AbortSignal | undefined, on: (l: Line) => void) {
  const r = await fetch("/api/essay", { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body), signal });
  if (!r.ok || !r.body) throw new Error(((await r.json().catch(() => ({}))) as { error?: string }).error ?? "upstream_error");
  const reader = r.body.getReader(), dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    buf += dec.decode(value, { stream: !done });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line) on(JSON.parse(line) as Line);
    }
    if (done) return;
  }
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const LANGUAGE = ["grammar", "spelling", "punctuation"];

/** Language mistakes lower the rule-based language mark: about 6 points for each mistake per 100 words. */
function withMistakes(r: EssayReview, words: number): EssayReview {
  const n = (r.marks ?? []).filter((m) => LANGUAGE.includes(m.cat)).length;
  const scores = r.scores.map((s) => (s.key === "language" ? { ...s, value: clamp(s.value - (n / Math.max(80, words)) * 600) } : s));
  return { ...r, scores, score: clamp(scores.reduce((a, b) => a + b.value, 0) / scores.length) };
}

/** Short fingerprint of what gets graded. */
export function essayKey(d: Pick<EssayDoc, "kind" | "prompt" | "limit" | "text">) {
  let h = 5381;
  const s = `${d.kind}|${d.limit}|${d.prompt}|${d.text.trim()}`;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return `${s.length}-${h.toString(36)}`;
}

/** Same place reported twice: the earlier list wins. */
const join = (...lists: EssayMark[][]) => {
  const seen = new Set<string>();
  return lists.flat().filter((m) => { const k = `${m.quote}|${(m.before ?? "").slice(-12)}`; return seen.has(k) ? false : (seen.add(k), true); }).map((m, i) => ({ ...m, id: `m${i}` })).slice(0, 70);
};

export async function checkEssay(o: {
  doc: EssayDoc; locale: Locale; profile: StudentProfile | null; niche: NicheState | null; signal?: AbortSignal;
  /** Claude lent by the claude.ai preview, where our server does not exist. */
  sample?: Sample | null;
  onStage?: (s: Stage, partial: EssayReview) => void;
}): Promise<{ review: EssayReview; error?: string }> {
  const { doc, locale, profile, niche } = o;
  const words = doc.text.split(/\s+/).filter(Boolean).length;
  const { detectAi, looksEnglish, prepare } = await import("./essayDetect");
  await prepare(doc.text);
  let ai = detectAi(doc.text);
  if (looksEnglish(doc.text) && !o.sample) ai.early = true;
  const rules = looksEnglish(doc.text) ? ruleMarks(doc.text, locale) : [];
  const base: EssayReview = { ...localReview(doc, locale, profile), marks: rules, ideas: localIdeas(doc, locale, profile, niche), ai };
  let review = base, grammar: EssayMark[] = [], error: string | undefined;
  o.onStage?.("grammar", review);

  if (o.sample) {
    try {
      const r = sanitizeReview(await o.sample.json(essayPrompt(doc, locale, profile, niche), { cache: false, signal: o.signal }));
      if (r) review = { ...r, marks: rules, ideas: base.ideas, ai };
    } catch (e) { error = (e as { code?: string })?.code ?? "upstream_error"; }
    return { review, error };
  }
  try {
    await stream(
      { task: "check", kind: doc.kind, prompt: doc.prompt, limit: doc.limit, text: doc.text, locale, student: studentInfo(profile, niche) }, o.signal,
      (l) => {
        if (l.t === "grammar" && l.marks) {
          grammar = looksEnglish(doc.text) ? l.marks : [];
          review = withMistakes({ ...base, marks: join(grammar, rules) }, words);
          o.onStage?.("ai", review);
        } else if (l.t === "net" && typeof l.z === "number") {
          ai = detectAi(doc.text, l.z);
          review = { ...review, ai };
          o.onStage?.("ai", review);
        } else if (l.t === "review" && l.review) {
          const { generic = [], ...r } = l.review;
          const passages = ai.passages.map((p) => ({ ...p }));
          for (const g of generic) {
            const same = passages.find((p) => p.quote.includes(g.quote) || g.quote.includes(p.quote));
            if (same) same.note = g.note;
            else if (ai.level === "mid" || ai.level === "high") passages.push({ quote: g.quote, reasons: [], note: g.note });
          }
          // Parts that have not arrived (or never will) stay rule-based.
          review = {
            ...r, fixes: r.fixes.length ? r.fixes : base.fixes, strengths: r.strengths.length ? r.strengths : base.strengths, questions: r.questions.length ? r.questions : base.questions, at: new Date().toISOString(), source: "ai", scores: r.scores.map((s) => ({ ...s, label: criterion(s.key, locale) })),
            marks: join(grammar, r.marks ?? [], rules), ideas: r.ideas?.length ? r.ideas : base.ideas, ai: { ...ai, passages },
          };
          if (l.part) o.onStage?.("ai", review);
        } else if (l.t === "error") error = l.code;
      },
    );
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw e;
    error = (e as Error).message || "upstream_error";
  }
  if (review.ai?.early) review = { ...review, ai: { ...review.ai, early: undefined } };
  if (review.source === "ai" && !error) {
    // Checked again in another language: new words, same numbers.
    const old = doc.review?.of?.key === essayKey(doc) ? doc.review : null;
    if (old) review = { ...review, score: old.score, scores: review.scores.map((s) => ({ ...s, value: old.scores.find((x) => x.key === s.key)?.value ?? s.value })) };
    review = { ...review, of: { key: essayKey(doc), locale } };
  }
  o.onStage?.("done", review);
  return { review, error };
}

export async function findTopics(o: { kind: EssayDoc["kind"]; prompt: string; notes: string; locale: Locale; profile: StudentProfile | null; niche: NicheState | null }): Promise<{ ideas: TopicIdea[]; ai: boolean; error?: string }> {
  let ideas: TopicIdea[] | null = null, error: string | undefined;
  try {
    await stream({ task: "topics", kind: o.kind, prompt: o.prompt, notes: o.notes, locale: o.locale, student: studentInfo(o.profile, o.niche) }, undefined, (l) => {
      if (l.t === "topics" && l.ideas?.length) ideas = l.ideas;
      if (l.t === "error") error = l.code;
    });
  } catch (e) { error = (e as Error).message; }
  return ideas ? { ideas, ai: true } : { ideas: localTopics(o.locale, o.profile, o.niche), ai: false, error };
}

export const criterion = (key: string, l: Locale) => ({
  hook: T(l, "Начало", "Boshlanish", "Opening"), story: T(l, "История", "Hikoya", "Story"), specificity: T(l, "Конкретика", "Aniqlik", "Specificity"),
  reflection: T(l, "Рефлексия", "Mulohaza", "Reflection"), voice: T(l, "Свой голос", "Oʻz ovozing", "Voice"), structure: T(l, "Структура", "Tuzilma", "Structure"),
  language: T(l, "Язык", "Til", "Language"), fit: T(l, "Ответ на вопрос", "Savolga javob", "Fit to prompt"), motivation: T(l, "Мотивация", "Motivatsiya", "Motivation"),
  evidence: T(l, "Доказательства", "Dalillar", "Evidence"), connection: T(l, "Связь с тобой", "Sen bilan bogʻliqlik", "Connection to you"),
}[key] ?? key);

/** Angles to strengthen this draft, built from the text and the profile, for when the AI is unavailable. */
export function localIdeas(doc: EssayDoc, l: Locale, p: StudentProfile | null, niche: NicheState | null) {
  const low = doc.text.toLowerCase();
  const out: { title: string; text: string }[] = [];
  // A number or a name in the text is usually where the real scene hides.
  const scene = doc.text.match(/[^.!?\n]*\b(?:\d{1,2} ?(?:am|pm)|one (?:day|night|evening|morning)|last (?:spring|summer|autumn|fall|winter|year|week)|that (?:day|night|morning))\b[^.!?\n]*[.!?]/i)?.[0].trim().replace(/[.!?]+$/, "");
  if (scene && doc.text.indexOf(scene) > 60)
    out.push({ title: T(l, "Начни с этого момента", "Shu lahzadan boshla", "Open with this moment"), text: T(l, `В тексте уже есть живая сцена: «${scene.slice(0, 110)}». Попробуй поставить её первой, а объяснения убрать ниже.`, `Matnda jonli sahna bor: «${scene.slice(0, 110)}». Uni birinchi qoʻyib, izohlarni pastga tushirib koʻr.`, `You already have a live scene: "${scene.slice(0, 110)}". Try putting it first and moving the explanations down.`) });
  const title = niche?.chosen?.title ?? p?.activities.find((a) => a.title.trim())?.title;
  // A Russian title cannot be looked up in an English text.
  if (title && /^[a-z]/i.test(title) && !low.includes(title.toLowerCase().split(" ")[0]))
    out.push({ title: T(l, "Свяжи с тем, что ты делаешь", "Qilayotgan ishing bilan bogʻla", "Link it to what you do"), text: T(l, `В профиле есть «${title}», а в эссе об этом ни слова. Есть ли момент оттуда, который подтверждает твою мысль?`, `Profilingda «${title}» bor, esseda esa yoʻq. Fikringni tasdiqlaydigan oʻsha yerdagi lahza bormi?`, `Your profile has "${title}", but the essay doesn't mention it. Is there a moment from it that proves your point?`) });
  if (!/["“«]/.test(doc.text))
    out.push({ title: T(l, "Дай кому-то заговорить", "Kimdir gapirsin", "Let someone speak"), text: T(l, "В тексте нет ни одной реплики. Вспомни точную фразу, которую тебе тогда сказали: она оживит сцену лучше описания.", "Matnda birorta ham gap-soʻz yoʻq. Oʻshanda senga aytilgan aniq jumlani esla: u sahnani tasvirdan yaxshiroq jonlantiradi.", "Nobody speaks in this text. Recall the exact words someone told you: they bring a scene alive better than description.") });
  if (!/\b(?:fail|failed|wrong|mistake|crashed|broke|lost|afraid|embarrass|ashamed)\w*/i.test(low))
    out.push({ title: T(l, "Покажи, где не получилось", "Oʻxshamagan joyini koʻrsat", "Show where it went wrong"), text: T(l, "История идёт слишком гладко. Добавь момент ошибки или сомнения и что ты сделал через час после него: там виден характер.", "Hikoya juda silliq. Xato yoki shubha lahzasini va undan bir soat keyin nima qilganingni qoʻsh: xarakter oʻsha yerda koʻrinadi.", "The story runs too smoothly. Add a moment of error or doubt and what you did an hour later: that's where character shows.") });
  out.push({ title: T(l, "Закончи действием, не моралью", "Nasihat bilan emas, harakat bilan tugat", "End on an action, not a moral"), text: T(l, "Вместо вывода «я понял, что…» закончи маленькой сценой из сегодняшнего дня, где видно, что ты теперь делаешь иначе.", "«Men tushundimki…» oʻrniga bugungi kundan kichik sahna bilan tugat: endi nimani boshqacha qilayotganing koʻrinsin.", "Instead of \"I realized that…\", close with a small scene from today that shows what you now do differently.") });
  return out.slice(0, 4);
}

function localTopics(l: Locale, p: StudentProfile | null, niche: NicheState | null): TopicIdea[] {
  const out: TopicIdea[] = [];
  const proj = niche?.chosen?.title;
  if (proj) out.push({
    title: T(l, `Момент, когда «${proj}» чуть не сломался`, `«${proj}» deyarli barbod boʻlgan lahza`, `When "${proj}" almost fell apart`),
    scene: T(l, "Час, когда всё пошло не так: где ты, что на экране или в руках, кто рядом.", "Hammasi teskari ketgan soat: qayerdasan, ekranda yoki qoʻlingda nima, yoningda kim.", "The hour it went wrong: where you are, what's on the screen or in your hands, who is there."),
    why: T(l, "Показывает, как ты думаешь под давлением. В списке активностей этого не видно.", "Bosim ostida qanday fikrlashingni koʻrsatadi. Faoliyatlar roʻyxatida bu koʻrinmaydi.", "Shows how you think under pressure, which an activity list can't."),
    start: T(l, "Что ты сделал в первые десять минут после того, как понял, что не работает?", "Ishlamayotganini tushungach, birinchi oʻn daqiqada nima qilding?", "What did you do in the first ten minutes after you saw it wasn't working?"),
  });
  for (const a of (p?.activities ?? []).filter((x) => x.title.trim()).slice(0, 2)) out.push({
    title: T(l, `Чего никто не знает про «${a.title}»`, `«${a.title}» haqida hech kim bilmaydigan narsa`, `What nobody knows about "${a.title}"`),
    scene: T(l, "Самая скучная или странная часть этого занятия, которую ты втайне любишь.", "Bu mashgʻulotning sen yashirincha yaxshi koʻradigan eng zerikarli yoki gʻalati qismi.", "The dullest or oddest part of it that you secretly love."),
    why: T(l, "Любовь к рутине говорит о человеке больше, чем победа.", "Kundalik ishga mehr inson haqida gʻalabadan koʻproq aytadi.", "Loving the routine says more about a person than winning."),
    start: T(l, "Что ты делаешь там, когда никто не смотрит?", "Hech kim koʻrmayotganda u yerda nima qilasan?", "What do you do there when nobody is watching?"),
  });
  out.push(
    {
      title: T(l, "Предмет, который всё про тебя расскажет", "Sen haqingda hammasini aytadigan buyum", "One object that explains you"),
      scene: T(l, "Вещь у тебя дома: как выглядит, кто её принёс, где поцарапана.", "Uyingdagi buyum: koʻrinishi, kim olib kelgan, qayeri tirnalgan.", "A thing at home: how it looks, who brought it, where it's scratched."),
      why: T(l, "Маленький предмет ведёт к семье, привычкам и ценностям без громких слов.", "Kichik buyum oila, odat va qadriyatlarga baland gaplarsiz olib boradi.", "A small object leads to family, habits and values without big words."),
      start: T(l, "Какую вещь ты забрал бы при переезде первой и почему не телефон?", "Koʻchishda birinchi boʻlib qaysi buyumni olarding va nega telefon emas?", "Which thing would you take first when moving, and why not your phone?"),
    },
    {
      title: T(l, "Когда ты передумал", "Fikring oʻzgargan payt", "When you changed your mind"),
      scene: T(l, "Разговор или книга, после которых ты перестал быть уверен.", "Ishonching yoʻqolgan suhbat yoki kitob.", "The conversation or book after which you were no longer sure."),
      why: T(l, "Вузы ищут людей, которые умеют менять мнение от фактов.", "Universitetlar dalillar taʼsirida fikrini oʻzgartira oladiganlarni izlaydi.", "Universities look for people who change their minds when facts do."),
      start: T(l, "Во что ты верил год назад, а сейчас нет?", "Bir yil oldin nimaga ishonarding, hozir esa yoʻq?", "What did you believe a year ago that you don't now?"),
    },
    {
      title: T(l, "Два языка, два тебя", "Ikki til, ikki sen", "Two languages, two of you"),
      scene: T(l, "Момент, когда нужное слово есть только в одном из твоих языков.", "Kerakli soʻz tillaringdan faqat bittasida bor boʻlgan lahza.", "A moment when the word you need exists in only one of your languages."),
      why: T(l, "Это опыт, которого нет у большинства абитуриентов из США.", "Bu AQSHlik abituriyentlarning koʻpida yoʻq tajriba.", "Most US applicants don't have this experience."),
      start: T(l, "Какое слово ты не можешь перевести друзьям и что приходится рассказывать вместо него?", "Qaysi soʻzni doʻstlaringga tarjima qilolmaysan va oʻrniga nimani aytib berasan?", "Which word can't you translate for friends, and what do you tell them instead?"),
    },
  );
  return out.slice(0, 5);
}
