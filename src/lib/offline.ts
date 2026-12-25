import { agentReply } from "./mentor";
import { trackOf, type TrackId } from "./fields";
import { findCards, KB, KB_REVIEWED, type KbCard } from "./kb";
import type { Extra } from "./store";
import type { Locale, RoadmapStep, StudentProfile, University } from "./types";
import type { Nudge } from "./brain";

/** Questions about the student's own plan go to the profile engine; general admissions questions go to the knowledge base. */
const PERSONAL = /направлени|моей специальност|моей сфер|моей стран|my (?:major|field|country)|yoʻnalish|mutaxassislig|soham|план на сегодня|на сегодня|plan my day|today|мо[йяеи] (ниш|проект)|по проекту|my project|событи|ивент|event|рядом|near me|тормоз|не хватает|holding|missing|мой профиль|my profile|мои дедлайн|my deadline|успеть sat|hit my sat|bugungi reja|rejamni tuz|nisham|loyiha|tadbir|yaqin atrof|orqaga tort|yetishma|profilim|muddatlar|satga qanday/i;

const FIELD_CARD: Partial<Record<TrackId, string>> = { cs: "majors-cs", econ: "majors-econ-business", biz: "majors-econ-business", med: "majors-medicine", eng: "majors-engineering" };

function opener(card: KbCard, profile: StudentProfile, unis: University[], l: Locale) {
  if (l !== "ru") return "";
  const sat = profile.tests.find((t) => t.type === "SAT" && t.score)?.score;
  const ielts = profile.tests.find((t) => t.type === "IELTS" && t.score)?.score;
  switch (card.topic) {
    case "aid": return profile.needsFinancialAid ? "Тебе нужна финпомощь, так что это ключевая тема для твоего списка вузов." : "";
    case "tests":
      if (/sat/.test(card.id)) return sat ? `Сейчас у тебя SAT ${sat}.${sat < 1450 ? " Для топ-вузов целься в 1500+." : " Это уже сильный уровень, дальше решают эссе и проекты."}` : "SAT в профиле пока нет: начни с диагностического пробника в Bluebook.";
      if (/ielts|toefl/.test(card.id)) return ielts ? `Сейчас у тебя IELTS ${ielts}.${ielts < 7 ? " Для топ-вузов нужно 7.0+." : ""}` : "";
      return "";
    case "uk": return unis.some((u) => u.country === "UK") ? `В твоём списке есть британские вузы (${unis.filter((u) => u.country === "UK").map((u) => u.name.replace(/ \(.*\)/, "")).join(", ")}).` : "";
    case "us": return unis.some((u) => u.country === "US") ? `Для твоих вузов в США (${unis.filter((u) => u.country === "US").slice(0, 3).map((u) => u.name.replace(/ \(.*\)/, "")).join(", ")}) это важно.` : "";
    default: return "";
  }
}

/**
 * The mentor without any AI: answers from the knowledge base and the student's own plan.
 * Used for guests, when no AI key is configured, or when the free AI limit is used up.
 */
export function offlineAnswer(q: string, profile: StudentProfile, unis: University[], extra: Extra, date: string, open: RoadmapStep[], nudges: Nudge[], l: Locale, done: string[] = []) {
  const own = trackOf(profile);
  if (own && Object.values(own.ask).includes(q.trim())) {
    // The cards are in Russian only, so other languages get the field summary alone.
    const card = l === "ru" && FIELD_CARD[own.id] ? KB.find((c) => c.id === FIELD_CARD[own.id]) : undefined;
    return [agentReply(q, profile, unis, extra, date, open, l, done), card ? `${card.title}\n${card.text}` : ""].filter(Boolean).join("\n\n");
  }
  if (PERSONAL.test(q)) return agentReply(q, profile, unis, extra, date, open, l, done);
  const hits = findCards(q, 3);
  if (!hits.length || hits[0].score < 5) return agentReply(q, profile, unis, extra, date, open, l, done);
  const [best, ...rest] = hits;
  const more = rest.filter((h) => h.score >= best.score * 0.6).slice(0, 2);
  const first = opener(best.card, profile, unis, l);
  const next = nudges[0] ? `${nudges[0].title}. ${nudges[0].text}` : open[0] ? open[0].title[l] : "";
  const links = best.card.links?.map((x) => `${x.title}: ${x.url}`).join("\n");
  return [
    first,
    `${best.card.title}\n${best.card.text}`,
    links ? `${l === "ru" ? "Официальные ссылки" : l === "uz" ? "Rasmiy havolalar" : "Official links"}:\n${links}` : "",
    more.length ? `${l === "ru" ? "Ещё по теме" : l === "uz" ? "Shu mavzuda yana" : "Related"}: ${more.map((m) => `«${m.card.title}»`).join(", ")}` : "",
    next ? `${l === "ru" ? "Твой следующий шаг" : l === "uz" ? "Keyingi qadaming" : "Your next step"}: ${next}` : "",
    l === "ru" ? `(Ответ из базы знаний Getin, проверено: ${KB_REVIEWED}. Даты и суммы сверяй на официальных сайтах.)` : l === "uz" ? `(Getin bilimlar bazasidan javob, tekshirilgan: ${KB_REVIEWED}; kartochkalar hozircha rus tilida. Sana va summalarni rasmiy saytlarda tekshir.)` : `(From Getin's knowledge base, reviewed ${KB_REVIEWED}; the cards are in Russian for now.)`,
  ].filter(Boolean).join("\n\n");
}

/** "добавь задачу X на 40 минут" / "напомни мне X" / "add a task X" → a custom task for today, or null. */
export function offlineTask(q: string): { title: string; minutes: number } | null {
  // Uzbek puts the verb last: "SAT mashqi 40 daqiqa qoʻsh", "ertaga IELTSni eslat"; or first: "qoʻsh: ...".
  const uz = q.trim().match(/^(?:iltimos\s+)?(?:qo[ʻ'’`]?sh|eslat|rejalashtir)(?:ib qo[ʻ'’`]?y)?[:\s,]+(.+)$/i)
    ?? q.trim().match(/^(.+?)\s+(?:qo[ʻ'’`]?sh|eslat|rejalashtir)(?:ib qo[ʻ'’`]?y|ing)?[.!\s]*$/i);
  if (uz) {
    let title = uz[1].trim();
    let minutes = 30;
    const mm = title.match(/\s*(\d{1,3})\s*(?:daqiqa(?:ga|lik)?|daq|min[a-z]*)/i);
    const hh = title.match(/\s*(\d{1,2})\s*(?:soat(?:ga|lik)?)/i);
    if (mm) { minutes = Number(mm[1]); title = title.replace(mm[0], ""); }
    else if (hh) { minutes = Number(hh[1]) * 60; title = title.replace(hh[0], ""); }
    title = title.replace(/^(?:vazifa|vazifani)\s+/i, "").replace(/\s*\b(?:bugun(?:ga)?|bugungi)\b/i, "").replace(/\s+(?:vazifa(?:ni)?|vazifa sifatida)$/i, "").replace(/[.!:,\s]+$/, "").trim();
    if (title.length >= 3) return { title: title[0].toUpperCase() + title.slice(1, 120), minutes: Math.min(Math.max(minutes, 5), 240) };
  }
  const m = q.trim().match(/^(?:пожалуйста\s+)?(?:добавь|добавить|запиши|запланируй|поставь|напомни|add|remind me|schedule)(?:\s+(?:мне|в план|в задачи|to my tasks))*(?:\s+(?:задачу|задание|a task|task|to))?[:\s,]+(.+)$/i);
  if (!m) return null;
  let title = m[1].trim();
  let minutes = 30;
  const mm = title.match(/\s*(?:на|for)?\s*(\d{1,3})\s*(?:мин[а-яё]*|min[a-z]*)/i);
  const hh = title.match(/\s*(?:на|for)?\s*(\d{1,2})\s*(?:час[а-яё]*|h(?:ours?)?(?![a-z]))/i);
  if (mm) { minutes = Number(mm[1]); title = title.replace(mm[0], ""); }
  else if (hh) { minutes = Number(hh[1]) * 60; title = title.replace(hh[0], ""); }
  title = title.replace(/\s+(?:на\s+)?(?:сегодня|today)(?![a-zа-яё])/i, "").replace(/[.!\s]+$/, "").trim();
  if (title.length < 3) return null;
  return { title: title[0].toUpperCase() + title.slice(1, 120), minutes: Math.min(Math.max(minutes, 5), 240) };
}
