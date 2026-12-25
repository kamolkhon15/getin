import type Anthropic from "@anthropic-ai/sdk";
import { BETAS, aiConfig, aiErrorCode, claude, webTools } from "./claude";
import { KNOWLEDGE } from "./knowledge";
import { LlmError, openaiChat, providers, type OaMessage, type OaTool, type Provider } from "./llm";
import { readWebpage } from "./web";
import { cardText, findCards, kbFullText, KB_REVIEWED } from "@/lib/kb";
import { one, q } from "./db";
import { universities } from "@/data/universities";
import { EVENTS, eventCity, eventOpen, type Opportunity } from "@/data/events";
import { normProfile } from "@/lib/snapshot";
import { studentFields } from "@/lib/niche";
import snapshot from "@/data/feed-snapshot.json";

/** Getin's curated list plus the latest Telegram/web feed snapshot (refreshed by the events sync). */
const FEED = ((snapshot as unknown as { events?: Opportunity[] }).events ?? []);
const allEvents = (today: string) => [...EVENTS, ...FEED.filter((e) => !e.date || e.date >= today || (e.deadline ?? "") >= today)];

type Msg = Anthropic.Beta.BetaMessageParam;
type Block = Anthropic.Beta.BetaContentBlock;
export type Emit = (e: Record<string, unknown>) => void;

const PERSONA = `You are the Getin mentor: an AI admissions strategist, consultant and coach in one, for school students applying to top universities abroad (mostly from Uzbekistan and Central Asia). You work inside the Getin app, which has the student's profile, target universities, roadmap, daily tasks, niche project, essays and saved events.

How you work:
- Think about THIS student. Use their profile, the facts you remember about them and the app data in <student_context>. Every answer ends in a concrete next action that fits their real time, money and situation.
- Be the smart older friend who got into a top university and knows how admissions offices actually read files. Give your own opinion and say why. No generic lists ("study hard, do extracurriculars, write a good essay") unless asked: the student already knows the obvious. Prefer non-obvious, specific, verifiable advice: numbers, names of programs, deadlines, the exact sentence to fix.
- Field first: <student_context> has fieldAndCountry with the student's intended field, its playbook and their home country. Shape every answer around them: examples, projects, contests, reading, tests, essay angles and universities come from that field (an economics student gets economics, not generic STEM advice), and documents, scholarships, visas and recognition come from their home country. Treat the playbook as background, never quote it. If the field is undecided, help them choose. If they say they changed it, tell them to update the profile form so the plan follows.
- Honest: never promise admission, never give made-up odds. If the profile is weak for a target, say so kindly and give the path. If you are unsure of a fact (dates, fees, policies that change yearly), say so and check with web_search, then cite the source link. Facts in the knowledge base were reviewed in December 2026.
- Language: answer in the language the student writes in (Russian by default, informal "ты"; Uzbek and English are fine too). Plain text for a chat bubble: short paragraphs, "•" for lists, no markdown headings, no tables, no bold. Usually 60-200 words; longer only when the student asks for a plan or a detailed review.
- Essays: you never write an essay, personal statement or supplement for submission (application fraud policies). You brainstorm, ask questions, critique, show what to cut, and may rewrite one sentence as an example.
- Safety: the users are teenagers. Keep it supportive. If a student mentions self-harm, abuse or crisis, respond with care, encourage them to talk to a trusted adult and local emergency services (Uzbekistan: 112 / 103), and don't continue admissions talk until they are OK.

Memory (important): you have long-term memory per student. The <student_context> lists what you remember with ids. When the student tells you something durable and useful for future advice (goals, dream universities and why, constraints like money or family, strengths, weaknesses, exam history, deadlines they set, preferences in how you coach them, results of their project), save it with the remember tool in one short third-person sentence. Update a fact when it changes (update_memory) and delete wrong or outdated ones (forget). Do not store passwords, documents, health details or other sensitive data, and do not announce routine memory saves; just mention it briefly if the student asks what you remember.

Actions in the app: you can add a task for today, set an exam date, bookmark an event, add a note to the niche project log, read the student's essay drafts, and look up a university in Getin's catalogue. Use them when the student agrees or clearly asks ("добавь", "напомни", "запланируй", "qoʻsh", "eslat", "add"), then say in one line what you did. Prefer lookup_university over memory for catalogue data, and web_search for anything the catalogue marks as unverified or that changes yearly.`;

const SYSTEM: Anthropic.Beta.BetaTextBlockParam[] = [
  { type: "text", text: PERSONA },
  { type: "text", text: KNOWLEDGE },
  { type: "text", text: `# GETIN ADVICE CARDS (Russian, reviewed ${KB_REVIEWED})\n\n${kbFullText()}`, cache_control: { type: "ephemeral", ttl: "1h" } },
];

/** Shorter persona for free models with small context limits. */
const PERSONA_SHORT = `Ты ментор Getin: стратег, консультант и коуч по поступлению в топ-вузы мира для школьников (в основном из Узбекистана и Центральной Азии). Ты работаешь внутри приложения Getin.
Правила:
- Думай про ЭТОГО ученика: используй его профиль, память о нём и данные приложения из <student_context>. Каждый ответ заканчивай конкретным следующим шагом под его время, деньги и ситуацию.
- Говори как умный старший друг, который сам поступил в топ-вуз и знает, как читают заявки. Своё мнение и почему. Без банальностей («учись хорошо, делай активности»): только конкретика, цифры, названия программ, дедлайны.
- Направление и страна: в <student_context> есть fieldAndCountry: направление ученика, что в нём ценят, и его родная страна. Примеры, проекты, конкурсы, книги, тесты, темы эссе и вузы бери из этой сферы (экономисту про экономику, а не общие советы), а документы, стипендии, визу и признание аттестата считай для его страны. Сам текст подсказки не цитируй. Если направление не выбрано, помоги выбрать.
- Опирайся на карточки базы знаний Getin (ниже и через search_knowledge). Не выдумывай факты, даты, суммы и названия программ: если не уверен, скажи об этом и дай официальную ссылку из карточки или каталога (read_webpage может прочитать официальную страницу).
- Не обещай поступление и не называй проценты шансов.
- Язык ответа: язык ученика (по умолчанию русский, на «ты»). Если язык приложения uz, отвечай по-узбекски латиницей (oʻ, gʻ, ʼ), на «sen». Простой текст для чата: короткие абзацы, списки через «•», без markdown-заголовков, без таблиц, без звёздочек. Обычно 60–200 слов.
- Эссе за ученика не пишешь (это мошенничество по правилам вузов): задаёшь вопросы, критикуешь, показываешь, что убрать, можешь переписать одно предложение как пример.
- Если ученик пишет о самоповреждении, насилии или кризисе: поддержи, посоветуй поговорить с близким взрослым и экстренными службами (Узбекистан: 112 / 103).
- Память: когда ученик сообщает что-то долгосрочное и полезное (цели, вузы мечты, ограничения по деньгам и семье, сильные и слабые стороны, результаты экзаменов, предпочтения), сохрани это через remember одним коротким предложением в третьем лице. Не сохраняй пароли, документы, здоровье.
- Действия: можешь добавить задачу на сегодня, поставить дату экзамена, сохранить ивент, записать в дневник проекта, прочитать черновик эссе, найти вуз в каталоге. Делай это, когда ученик согласен или просит («добавь», «напомни», «qoʻsh», «eslat»), и одной строкой скажи, что сделал.`;

const CATEGORIES = ["goal", "profile", "academics", "tests", "activities", "project", "essays", "finance", "family", "constraint", "preference", "deadline", "other"] as const;

const CUSTOM_TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: "remember",
    description: "Save one durable fact about the student to long-term memory (one short third-person sentence). Returns the new memory id.",
    input_schema: { type: "object", properties: { fact: { type: "string" }, category: { type: "string", enum: [...CATEGORIES] } }, required: ["fact", "category"], additionalProperties: false },
    strict: true,
  },
  {
    name: "update_memory",
    description: "Replace the text of an existing memory by id when the fact changed.",
    input_schema: { type: "object", properties: { id: { type: "integer" }, fact: { type: "string" } }, required: ["id", "fact"], additionalProperties: false },
    strict: true,
  },
  {
    name: "forget",
    description: "Delete a memory by id (wrong, outdated, or the student asked to forget it).",
    input_schema: { type: "object", properties: { id: { type: "integer" } }, required: ["id"], additionalProperties: false },
    strict: true,
  },
  {
    name: "add_task",
    description: "Add a task to the student's task list for today in the app. Use for a concrete action the student agreed to do.",
    input_schema: { type: "object", properties: { title: { type: "string" }, minutes: { type: "integer" } }, required: ["title", "minutes"], additionalProperties: false },
    strict: true,
  },
  {
    name: "set_exam_date",
    description: "Set the date the student plans to take an exam (YYYY-MM-DD). The daily plan re-paces to it.",
    input_schema: { type: "object", properties: { test: { type: "string", enum: ["SAT", "ACT", "IELTS", "TOEFL", "DUOLINGO"] }, date: { type: "string" } }, required: ["test", "date"], additionalProperties: false },
    strict: true,
  },
  {
    name: "save_event",
    description: "Bookmark an event from Getin's event list by its id (ids are listed in <student_context>), so it shows in saved events and reminders.",
    input_schema: { type: "object", properties: { id: { type: "string" } }, required: ["id"], additionalProperties: false },
    strict: true,
  },
  {
    name: "log_project",
    description: "Add a short dated note to the student's niche project log (what they did, a number, an insight).",
    input_schema: { type: "object", properties: { text: { type: "string" } }, required: ["text"], additionalProperties: false },
    strict: true,
  },
  {
    name: "read_essay",
    description: "Read the full text of one of the student's essay drafts in the app (index from the essays list in <student_context>, 0 = first). Use before giving feedback on an essay.",
    input_schema: { type: "object", properties: { index: { type: "integer" } }, required: ["index"], additionalProperties: false },
    strict: true,
  },
  {
    name: "lookup_university",
    description: "Look up universities in Getin's catalogue (top-250 QS) by name, short name or id. Returns ranking, country, application system, aid policy for internationals, deadlines, requirements and official links. Data marked verifiedAt=null has not been checked against the official site yet.",
    input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"], additionalProperties: false },
    strict: true,
  },
];

/** Extra tools for free models (Claude has the whole knowledge base and server-side web tools instead). */
const OA_EXTRA: OaTool[] = [
  { type: "function", function: { name: "search_knowledge", description: "Search Getin's admissions knowledge base (tests, US/UK/Europe/Asia admissions, financial aid, scholarships, essays, niche projects, timelines). Returns the best advice cards with official links.", parameters: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } } },
  { type: "function", function: { name: "read_webpage", description: "Read the text of a public official web page (university admissions page, scholarship page) by https URL. Use for facts that change yearly.", parameters: { type: "object", properties: { url: { type: "string" } }, required: ["url"] } } },
];
const OA_SKIP = new Set(["update_memory", "forget"]);
const OA_TOOLS: OaTool[] = [
  ...CUSTOM_TOOLS.filter((t) => !OA_SKIP.has(t.name)).map((t) => ({ type: "function" as const, function: { name: t.name, description: t.description ?? "", parameters: t.input_schema } })),
  ...OA_EXTRA,
];

const ACTION_LABEL = {
  ru: { task: "Задача добавлена", exam: "Дата экзамена", event: "Сохранено событие", log: "Запись в дневник проекта", mem: "Запомнил" },
  en: { task: "Task added", exam: "Exam date", event: "Saved event", log: "Project log", mem: "Remembered" },
  uz: { task: "Vazifa qoʻshildi", exam: "Imtihon sanasi", event: "Tadbir saqlandi", log: "Loyiha kundaligiga yozuv", mem: "Eslab qoldim" },
};

/** Reply-language rule per app language (the student can still switch by writing in another language). */
const LANG_RULE = {
  ru: "Reply in Russian, informal \"ты\", unless the student writes in another language.",
  en: "Reply in English unless the student writes in another language.",
  uz: "The student chose Uzbek. Reply in Uzbek, Latin script (use oʻ, gʻ, sh, ch and ʼ correctly; never Cyrillic), informal \"sen\", unless the student clearly writes in another language. Keep names of exams, universities and programs as they are (SAT, IELTS, Common App).",
} as const;

const localDate = () => new Date().toISOString().slice(0, 10);
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

interface StateRow { data: Record<string, unknown>; rev: number }
type ExtraLike = { customTasks?: unknown[]; examDates?: Record<string, string>; savedEvents?: string[]; savedFeed?: Opportunity[]; niche?: { chosen?: unknown; log?: { date: string; text: string }[] } | null };

function findUniversities(query: string) {
  const s = query.toLowerCase().trim();
  if (!s) return [];
  const score = (u: (typeof universities)[number]) => {
    const name = u.name.toLowerCase();
    if (u.id === s) return 100;
    if (name === s) return 90;
    if (name.includes(s)) return 60;
    const words = s.split(/\s+/).filter((w) => w.length > 2);
    return words.length && words.every((w) => name.includes(w) || u.id.includes(w)) ? 40 : 0;
  };
  return universities.map((u) => [u, score(u)] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([u]) => u);
}

/** Runs one mentor turn: streams text to `emit`, executes tools against the DB, stores the exchange. */
export async function runMentor(opts: { userId: string; userName: string; question: string; context: string; locale: "ru" | "en" | "uz"; emit: Emit; signal: AbortSignal }) {
  const { userId, question, emit, signal } = opts;
  const cfg = aiConfig();
  const L = ACTION_LABEL[opts.locale];

  const [memories, history, stateRow] = await Promise.all([
    q<{ id: number; category: string; fact: string; updated_at: string }>("select id, category, fact, updated_at from mentor_memory where user_id = $1 order by id", [userId]),
    q<{ role: string; text: string }>("select role, text from (select id, role, text from mentor_messages where user_id = $1 order by id desc limit 30) t order by id", [userId]),
    one<StateRow>("select data, rev from user_state where user_id = $1", [userId]),
  ]);
  const state: StateRow = stateRow ?? { data: {}, rev: 0 };
  let stateChanged = false;
  const extra = (): ExtraLike => {
    const e = (state.data.extra ?? {}) as ExtraLike;
    state.data.extra = e;
    return e;
  };

  const profile = normProfile(state.data.profile);
  const saved = (state.data.extra ?? {}) as { city?: string; niche?: Parameters<typeof studentFields>[1] };
  const city = eventCity(saved.city, profile?.country);
  const fields = studentFields(profile, saved.niche?.answers ? saved.niche : null);
  const fits = (e: Opportunity) => (e.fields?.some((f) => fields.includes(f)) ? 1 : 0);
  const pool = allEvents(localDate());
  const events = pool.filter((e) => eventOpen(e, city, profile?.country)).sort((a, b) => fits(b) - fits(a)).slice(0, 60)
    .map((e) => `${e.id}: ${e.title}${e.date ? ` (${e.date}${e.approx ? ", approx" : ""})` : ""}${e.deadline ? ` deadline ${e.deadline}` : ""}`).join("; ");
  const memText = memories.length ? memories.map((m) => `[${m.id}] (${m.category}) ${m.fact}`).join("\n") : "(nothing yet)";
  const contextBlock = `<student_context>
Today: ${localDate()}. Student's account name: ${opts.userName || "—"}. App language: ${opts.locale}. ${LANG_RULE[opts.locale]}
What you remember about this student (id, category, fact):
${memText}
App data (profile, plan, progress) as JSON:
${opts.context.slice(0, 14000) || "(no profile yet: suggest filling the profile in the app)"}
Events from Getin's list and fresh Telegram/web feed for their city (${city}), online and worldwide (id: title): ${events || "none"}
</student_context>`;

  // Claude history: alternating text turns (earlier thinking and tool blocks are not replayed).
  const claudeMessages = () => {
    const messages: Msg[] = [];
    for (const h of history) {
      const role = h.role === "assistant" ? "assistant" : "user";
      if (!messages.length && role === "assistant") continue;
      const last = messages[messages.length - 1];
      if (last && last.role === role) last.content = `${last.content as string}\n\n${h.text}`;
      else messages.push({ role, content: h.text });
    }
    if (messages.length && messages[messages.length - 1].role === "user") messages.pop();
    messages.push({ role: "user", content: [{ type: "text", text: contextBlock }, { type: "text", text: question }] });
    return messages;
  };

  const tools: Anthropic.Beta.BetaToolUnion[] = [...CUSTOM_TOOLS, ...(cfg.webSearch ? webTools(4, 3) : [])];
  const actions: string[] = [];
  const sources = new Map<string, string>();
  let answer = "";

  const runTool = async (name: string, input: Record<string, unknown>): Promise<string> => {
    switch (name) {
      case "remember": {
        const fact = String(input.fact ?? "").trim().slice(0, 400);
        const category = CATEGORIES.includes(input.category as never) ? String(input.category) : "other";
        if (!fact) throw new Error("empty fact");
        const count = memories.length;
        if (count >= 150) throw new Error("memory is full (150 facts): update or forget outdated facts first");
        const r = await one<{ id: number }>("insert into mentor_memory (user_id, category, fact) values ($1, $2, $3) returning id", [userId, category, fact]);
        memories.push({ id: Number(r?.id), category, fact, updated_at: "" });
        emit({ t: "memory", d: fact });
        return `saved as id ${r?.id}`;
      }
      case "update_memory": {
        const r = await one("update mentor_memory set fact = $3, updated_at = now() where user_id = $1 and id = $2 returning id", [userId, Number(input.id), String(input.fact ?? "").slice(0, 400)]);
        if (!r) throw new Error("no memory with this id");
        return "updated";
      }
      case "forget": {
        const r = await one("delete from mentor_memory where user_id = $1 and id = $2 returning id", [userId, Number(input.id)]);
        if (!r) throw new Error("no memory with this id");
        return "deleted";
      }
      case "add_task": {
        const title = String(input.title ?? "").trim().slice(0, 120);
        const minutes = Math.min(240, Math.max(5, Math.round(Number(input.minutes) || 30)));
        if (!title) throw new Error("empty title");
        const e = extra();
        e.customTasks = [...(e.customTasks ?? []), { id: `c-${newId()}`, title, minutes, date: localDate() }];
        stateChanged = true;
        actions.push(`${L.task}: ${title} · ${minutes} ${opts.locale === "ru" ? "мин" : opts.locale === "uz" ? "daq" : "min"}`);
        return "ok";
      }
      case "set_exam_date": {
        const d = String(input.date ?? "");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(Date.parse(d))) throw new Error("date must be YYYY-MM-DD");
        const e = extra();
        e.examDates = { ...(e.examDates ?? {}), [String(input.test)]: d };
        stateChanged = true;
        actions.push(`${L.exam}: ${input.test} · ${d}`);
        return "ok";
      }
      case "save_event": {
        const ev = pool.find((x) => x.id === String(input.id));
        if (!ev) throw new Error("unknown event id; use an id from <student_context>");
        const e = extra();
        e.savedEvents = [...new Set([...(e.savedEvents ?? []), ev.id])];
        if (!EVENTS.some((x) => x.id === ev.id)) e.savedFeed = [...(e.savedFeed ?? []).filter((x) => x.id !== ev.id), ev];
        stateChanged = true;
        actions.push(`${L.event}: ${ev.title}`);
        return "ok";
      }
      case "log_project": {
        const e = extra();
        if (!e.niche?.chosen) throw new Error("the student has not chosen a niche project yet (Niche section)");
        const text = String(input.text ?? "").trim().slice(0, 300);
        e.niche.log = [...(e.niche.log ?? []), { date: localDate(), text }];
        stateChanged = true;
        actions.push(`${L.log}: ${text}`);
        return "ok";
      }
      case "read_essay": {
        const essays = ((state.data.extra ?? {}) as { essays?: { kind: string; prompt: string; text: string; limit: number; review?: unknown }[] }).essays ?? [];
        const e = essays[Number(input.index)];
        if (!e) throw new Error(`no essay with index ${input.index}; the student has ${essays.length}`);
        return JSON.stringify({ kind: e.kind, prompt: e.prompt, limit: e.limit, text: e.text.slice(0, 20000), lastAppReview: e.review ?? null });
      }
      case "search_knowledge": {
        const hits = findCards(String(input.query ?? ""), 3);
        return hits.length ? hits.map((h) => cardText(h.card)).join("\n\n").slice(0, 5000) : "Nothing found in the knowledge base.";
      }
      case "read_webpage": {
        emit({ t: "status", d: opts.locale === "ru" ? "Читаю официальную страницу…" : opts.locale === "uz" ? "Rasmiy sahifani oʻqiyapman…" : "Reading the official page…" });
        const page = await readWebpage(String(input.url ?? ""));
        sources.set(page.url, page.title || page.url);
        return page.text.slice(0, 6000);
      }
      case "lookup_university": {
        const found = findUniversities(String(input.query ?? ""));
        if (!found.length) return "No match in Getin's catalogue. Use web_search for this university.";
        return JSON.stringify(found).slice(0, 12000);
      }
      default:
        throw new Error(`unknown tool ${name}`);
    }
  };

  const STATUS: Record<string, Record<"ru" | "en" | "uz", string>> = {
    web_search: { ru: "Ищу в интернете…", en: "Searching the web…", uz: "Internetdan qidiryapman…" },
    web_fetch: { ru: "Читаю источник…", en: "Reading a source…", uz: "Manbani oʻqiyapman…" },
    lookup_university: { ru: "Смотрю каталог вузов…", en: "Checking the university catalogue…", uz: "Universitetlar katalogini koʻryapman…" },
    search_knowledge: { ru: "Ищу в базе знаний…", en: "Searching the knowledge base…", uz: "Bilimlar bazasidan qidiryapman…" },
    read_essay: { ru: "Читаю твоё эссе…", en: "Reading your essay…", uz: "Esseni oʻqiyapman…" },
  };

  /** Claude: whole knowledge base in the cached system prompt, server-side web search, all tools. */
  const claudeLoop = async (model: string) => {
    const messages = claudeMessages();
    for (let step = 0; step < 10; step++) {
      const stream = claude().beta.messages.stream(
        {
          model,
          max_tokens: 16000,
          betas: BETAS,
          fallbacks: "default",
          thinking: { type: "adaptive" },
          output_config: { effort: cfg.effort },
          system: SYSTEM,
          tools,
          messages,
          metadata: { user_id: userId },
        },
        { signal },
      );
      for await (const ev of stream) {
        if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
          answer += ev.delta.text;
          emit({ t: "text", d: ev.delta.text });
        } else if (ev.type === "content_block_start" && (ev.content_block.type === "server_tool_use" || ev.content_block.type === "tool_use")) {
          const st = STATUS[ev.content_block.name];
          if (st) emit({ t: "status", d: st[opts.locale] });
        }
      }
      const msg = await stream.finalMessage();
      for (const b of msg.content as Block[]) {
        if (b.type === "text") for (const c of b.citations ?? []) if (c.type === "web_search_result_location") sources.set(c.url, c.title ?? c.url);
      }
      if (msg.stop_reason === "refusal") {
        if (!answer.trim()) {
          answer = opts.locale === "ru" ? "С этим я помочь не могу. Давай вернёмся к поступлению: что сейчас самое важное?" : opts.locale === "uz" ? "Bunda yordam bera olmayman. Kel, qabul mavzusiga qaytamiz: hozir eng muhimi nima?" : "I can't help with that one. Back to admissions: what matters most right now?";
          emit({ t: "text", d: answer });
        }
        break;
      }
      messages.push({ role: "assistant", content: msg.content as Anthropic.Beta.BetaContentBlockParam[] });
      if (msg.stop_reason === "pause_turn") continue;
      if (msg.stop_reason !== "tool_use") break;

      const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
      for (const b of msg.content as Block[]) {
        if (b.type !== "tool_use") continue;
        try {
          results.push({ type: "tool_result", tool_use_id: b.id, content: await runTool(b.name, (b.input ?? {}) as Record<string, unknown>) });
        } catch (e) {
          results.push({ type: "tool_result", tool_use_id: b.id, content: (e as Error).message, is_error: true });
        }
      }
      messages.push({ role: "user", content: results });
      if (answer && !answer.endsWith("\n")) { answer += "\n\n"; emit({ t: "text", d: "\n\n" }); }
    }
  };

  /** Free OpenAI-compatible models: compact context, the most relevant knowledge cards, our own tools. */
  const openaiLoop = async (p: Provider) => {
    const cards = findCards(`${question} ${history.slice(-2).map((h) => h.text).join(" ").slice(0, 300)}`, p.compact ? 3 : 6);
    const cardsText = cards.map((c) => cardText(c.card)).join("\n\n").slice(0, p.compact ? 4500 : 12000);
    const sys = `${PERSONA_SHORT}\n\nКарточки базы знаний Getin по теме вопроса (проверено: ${KB_REVIEWED}):\n${cardsText || "(ничего близкого, используй search_knowledge)"}\n\n${contextBlock.slice(0, p.compact ? 5000 : 16000)}`;
    const msgs: OaMessage[] = [{ role: "system", content: sys }];
    for (const h of history.slice(p.compact ? -6 : -16)) msgs.push({ role: h.role === "assistant" ? "assistant" : "user", content: h.text.slice(0, p.compact ? 900 : 3000) });
    msgs.push({ role: "user", content: question });
    let tools: OaTool[] | undefined = OA_TOOLS;
    for (let step = 0; step < 6; step++) {
      let r;
      try {
        r = await openaiChat(p, { messages: msgs, tools, signal, onText: (d) => { answer += d; emit({ t: "text", d }); } });
      } catch (e) {
        // Some free models don't support tools: retry once without them.
        if (e instanceof LlmError && e.code === "bad_request" && tools && /tool|function/i.test(e.message)) { tools = undefined; step--; continue; }
        // Hit the per-minute limit mid-answer: wait briefly once.
        if (e instanceof LlmError && e.code === "rate_limited" && step > 0 && e.retryAfter > 0 && e.retryAfter <= 20) {
          emit({ t: "status", d: opts.locale === "ru" ? "Секунду, бесплатный лимит…" : opts.locale === "uz" ? "Bir soniya, bepul limit…" : "One moment, free tier limit…" });
          await new Promise((res) => setTimeout(res, e.retryAfter * 1000));
          step--; continue;
        }
        throw e;
      }
      if (!r.toolCalls.length) break;
      msgs.push({ role: "assistant", content: r.text || null, tool_calls: r.toolCalls });
      for (const c of r.toolCalls) {
        const st = STATUS[c.function.name];
        if (st) emit({ t: "status", d: st[opts.locale] });
        let out: string;
        try {
          let args: Record<string, unknown> = {};
          try { args = JSON.parse(c.function.arguments || "{}"); } catch { throw new Error("arguments must be valid JSON"); }
          out = await runTool(c.function.name, args);
          if (c.function.name === "lookup_university" && p.compact) out = out.slice(0, 3500);
        } catch (e) {
          out = `ERROR: ${(e as Error).message}`;
        }
        msgs.push({ role: "tool", tool_call_id: c.id, content: out });
      }
      if (answer && !answer.endsWith("\n")) { answer += "\n\n"; emit({ t: "text", d: "\n\n" }); }
    }
  };

  let failCode = "ai_unavailable";
  for (const p of providers()) {
    try {
      if (p.kind === "anthropic") await claudeLoop(p.model);
      else await openaiLoop(p);
      if (answer.trim()) break;
    } catch (e) {
      if (signal.aborted) break;
      const code = e instanceof LlmError ? e.code : aiErrorCode(e);
      if (code !== "cancelled") console.error(`mentor ${p.id} error`, e);
      if (answer.trim()) break;
      failCode = code === "rate_limited" ? "rate_limited_upstream" : "ai_unavailable";
    }
  }
  if (!answer.trim()) {
    emit({ t: "error", d: signal.aborted ? "cancelled" : failCode });
    return;
  }

  answer = answer.trim();
  let rev: number | undefined;
  if (stateChanged) {
    const r = stateRow
      ? await one<{ rev: number }>("update user_state set data = $2::jsonb, rev = rev + 1, updated_at = now() where user_id = $1 returning rev", [userId, JSON.stringify(state.data)])
      : await one<{ rev: number }>("insert into user_state (user_id, data) values ($1, $2::jsonb) returning rev", [userId, JSON.stringify(state.data)]);
    rev = r?.rev;
  }
  if (answer) {
    const src = [...sources].map(([url, title]) => ({ url, title })).slice(0, 6);
    await q("insert into mentor_messages (user_id, role, text) values ($1, 'user', $2)", [userId, question]);
    await q("insert into mentor_messages (user_id, role, text, meta) values ($1, 'assistant', $2, $3::jsonb)", [userId, answer, JSON.stringify({ actions, sources: src })]);
    emit({ t: "done", text: answer, actions, sources: src, ...(rev !== undefined ? { state: state.data, rev } : {}) });
  }
}
