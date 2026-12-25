/** Tells a fresh idea from one that every applicant has, and from one another student already got. */

/** Projects that admissions readers see again and again, in the three languages of the app. */
const CLICHE: RegExp[] = [
  /(telegram|телеграм|chat|чат)[\s-]*(bot|бот)[^.]{0,60}(\bsat\b|ielts|exam|test prep|экзамен|егэ|ент|imtihon|homework|домашн|uy vazifa)/i,
  /(\bsat\b|ielts)[^.]{0,40}(platform|bot\b|app\b|платформ|бот|приложен|ilova|kurs)/i,
  /(free|бесплатн|bepul)[^.]{0,30}(tutoring|lessons|courses|репетитор|урок|курс|dars|repetitor)/i,
  /(english|английск|ingliz)[^.]{0,20}(club|клуб|klub)/i,
  /\b(mental health|wellness|mindfulness)\b[^.]{0,30}(app|bot|platform|club|awareness)/i,
  /(приложени|платформ|бот)[^.]{0,40}(ментальн|психическ|выгоран)/i,
  /(raise|raising|spread) awareness|повы(сить|шение) осведомл|xabardorlikni oshirish/i,
  /(recycling|переработк|qayta ishlash)[^.]{0,30}(app\b|campaign|startup|приложен|кампани|стартап|ilova|aksiya)/i,
  /(plant|leaf|crop)[^.]{0,20}disease[^.]{0,30}(detect|classif|app)|болезн\S* (растений|листьев)[^.]{0,40}(нейросет|приложен|модел)/i,
  /(smart|умн\S+|aqlli)\s+(bin|мусорк|урн|chiqindi qutisi|greenhouse|теплиц|issiqxona|home|дом\b)/i,
  /(start|found|launch|create|создать|открыть|основать)[^.]{0,20}(a |an )?(club|podcast|blog|клуб|подкаст|блог)\b/i,
  /(financial literacy|финансов\S+ грамотност|moliyaviy savodxonlik)[^.]{0,30}(course|app|workshop|курс|приложен|kurs|ilova)/i,
  /model united nations|\bmun\b/i,
  /(volunteer|волонт[её]р)[^.]{0,25}(platform|app\b|платформ|приложен)/i,
];
export const isCliche = (text: string) => CLICHE.some((re) => re.test(text));

const STOP = new Set("the and for with from that this which when what how why does can are its their into one who whom than use using used student students people person local project your you they them his her every each between about would could before after".split(" "));
/** Rough word stems (shorter for Russian, where the endings change more): enough to see that two short descriptions are about the same thing. */
export const stems = (s: string) => new Set((s.toLowerCase().match(/[\p{L}\d]{3,}/gu) ?? []).filter((w) => !STOP.has(w)).map((w) => w.slice(0, /[а-яё]/.test(w) ? 4 : 5)));

/** 0..1: the shared part of the shorter description. */
export function similarity(a: Set<string>, b: Set<string>) {
  const small = Math.min(a.size, b.size);
  if (small < 3) return 0;
  let n = 0;
  for (const x of a) if (b.has(x)) n++;
  return n / small;
}
export const TOO_CLOSE = 0.6;
