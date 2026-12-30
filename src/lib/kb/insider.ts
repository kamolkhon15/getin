import type { Locale, StudentProfile, University } from "../types";
import { finalGradeOf, inFinalGrade } from "../schoolYears";
import type { KbCard } from "./search";

/**
 * Pitfalls and little-known rules that decide an application, each read on the official page or law in December 2026.
 * `when` picks the ones that touch this very student, so the mentor warns before the mistake is made.
 * The same texts are knowledge cards, in three languages. Change a fact only together with its source.
 */
type L3 = Record<Locale, string>;
interface Ask { profile: StudentProfile; unis: University[]; /** Universities by id. */ has: (...ids: string[]) => University[]; uz: boolean; national: boolean; /** School ends with grade 11. */ eleven: boolean; score: (t: string) => number | null }
export interface Insider {
  id: string;
  title: L3;
  text: L3;
  tags: string[];
  source: { title: string; url: string };
  /** The knowledge base already has a fuller card on this: only a warning, not a card. */
  noCard?: boolean;
  /** Not about any one university: left out on a university's own page. */
  wide?: boolean;
  /** After this day the item is history (a deadline has passed). */
  until?: string;
  /** What it means for this student right now: takes the place of the title and goes before the general text. */
  now?: (a: Ask) => { title: L3; text: L3 } | null;
  /** How much it matters for this student: 0 no, 3 can cost the whole application. */
  when: (a: Ask) => number;
}

const NOW_OR_NEVER = ["stanford", "upenn", "cornell", "columbia", "northwestern"];

export const INSIDER: Insider[] = [
  {
    id: "aid-now-or-never",
    title: { ru: "Не попросишь деньги при подаче, не получишь их все 4 года", en: "Don't ask for aid when you apply, and it's gone for all 4 years", uz: "Topshirishda pul soʻramasang, 4 yil davomida ololmaysan" },
    text: {
      ru: "Stanford, Penn, Cornell, Columbia и Northwestern пишут это прямо: если иностранец не запросил помощь в заявке, потом попросить нельзя, даже если у семьи изменятся доходы. Не снимай галочку «нужна помощь» в надежде поднять шанс и доплатить потом. Если без помощи не потянуть, проси сразу или меняй вуз.",
      en: "Stanford, Penn, Cornell, Columbia and Northwestern say it directly: an international student who didn't request aid in the application can't ask later, even if the family's income changes. Don't untick “I need aid” hoping for better odds and a later request. If you can't pay without aid, ask now or change the university.",
      uz: "Stanford, Penn, Cornell, Columbia va Northwestern buni ochiq yozadi: xorijlik arizada yordam soʻramasa, keyin soʻrab boʻlmaydi, hatto oila daromadi oʻzgarsa ham. Imkoniyat oshadi deb «yordam kerak» belgisini olib tashlama. Yordamsiz toʻlay olmasang, darrov soʻra yoki universitetni almashtir.",
    },
    tags: ["финпомощь позже", "попросить помощь потом", "need-aware", "запросить помощь", "галочка", "apply for aid later", "yordam keyin"],
    source: { title: "Stanford: International Applicants", url: "https://admission.stanford.edu/apply/international/" },
    when: ({ has, profile, unis }) => (has(...NOW_OR_NEVER).length ? 3 : profile.needsFinancialAid && unis.some((u) => u.country === "US" && u.aidForInternationals === "need_aware") ? 2 : 0),
  },
  {
    id: "nus-12-years",
    title: { ru: "NUS требует 12 лет школы, а в Узбекистане их 11", en: "NUS asks for 12 years of school, Uzbekistan has 11", uz: "NUS 12 yillik maktab talab qiladi, Oʻzbekistonda esa 11 yil" },
    text: {
      ru: "Для «других» аттестатов NUS пишет: минимум 12 лет общего образования. Плюс обязательный AP Calculus BC (кроме Law) и на выбор: 5 AP или SAT и минимум 3 AP. Баллы College Board отправляет в NUS напрямую (код 3720). Напиши в приёмную сейчас, засчитают ли тебе год вуза, IB или A-level, иначе заявка может не пройти формальную проверку.",
      en: "For “other” school certificates NUS requires at least 12 years of general education. AP Calculus BC is compulsory (except for Law), plus either 5 APs or the SAT and at least 3 APs. College Board must send the scores directly (code 3720). Write to admissions now and ask whether a year of university, IB or A-levels would count, or the application may fail the formal check.",
      uz: "«Boshqa» attestatlar uchun NUS kamida 12 yillik umumiy taʼlim talab qiladi. AP Calculus BC majburiy (Lawdan tashqari), yana 5 ta AP yoki SAT va kamida 3 ta AP kerak. Ballarni College Board toʻgʻridan-toʻgʻri yuboradi (kod 3720). Hoziroq qabul boʻlimiga yozib, universitetdagi bir yil, IB yoki A-level hisobga olinadimi, soʻra, aks holda ariza rasmiy tekshiruvdan oʻtmasligi mumkin.",
    },
    tags: ["nus", "сингапур", "12 лет", "11 классов", "singapore", "ap calculus", "singapur"],
    source: { title: "NUS: Other High School Qualifications", url: "https://nus.edu.sg/oam/admissions/international-qualifications-for-foreigners/international-qualifications/other-high-school-qualifications" },
    when: ({ has, national, eleven }) => (has("nus").length && national && eleven ? 3 : 0),
  },
  {
    id: "uk-certificate",
    title: { ru: "Одного аттестата для Британии мало", en: "The school certificate alone doesn't open the UK", uz: "Britaniya uchun attestatning oʻzi yetmaydi" },
    text: {
      ru: "LSE прямо пишет, что узбекский аттестат не принимает. Edinburgh: средний балл от 70% и признанный foundation year, либо A-level, IB, SAT/ACT/AP. Birmingham: foundation или 2 года в признанном вузе. Реши в 9–10 классе, какую дорогу берёшь: экзамены AP или A-level без лишнего года, или foundation, который добавит год и деньги.",
      en: "LSE says outright that it doesn't accept the Uzbek certificate. Edinburgh wants a 70% average plus a recognised foundation year, or A-levels, IB, SAT/ACT/AP. Birmingham wants a foundation or 2 years at a recognised university. Decide in grade 9–10 which way you go: AP or A-level exams with no extra year, or a foundation that adds a year and its cost.",
      uz: "LSE oʻzbek attestatini qabul qilmasligini ochiq yozadi. Edinburgh: oʻrtacha 70% dan va tan olingan foundation year yoki A-level, IB, SAT/ACT/AP. Birmingham: foundation yoki tan olingan universitetda 2 yil. 9–10-sinfda yoʻlni tanla: ortiqcha yilsiz AP yoki A-level imtihonlari, yoki bir yil va pul qoʻshadigan foundation.",
    },
    tags: ["аттестат британия", "foundation", "lse", "edinburgh", "a-level", "attestat", "uk entry uzbekistan"],
    source: { title: "LSE: Uzbekistan", url: "https://www.lse.ac.uk/study-at-lse/international-students/uzbekistan" },
    when: ({ unis, national, uz }) => (uz && national && unis.some((u) => u.country === "UK") ? 3 : 0),
  },
  {
    id: "exam-refund",
    title: { ru: "Государство вернёт деньги за SAT от 1200 и IELTS от 7.0", en: "Uzbekistan refunds your exam fee for SAT 1200+ and IELTS 7.0+", uz: "Davlat SAT 1200+ va IELTS 7.0+ uchun pulingni qaytaradi" },
    text: {
      ru: "По постановлению №209 Узбекистан полностью возвращает плату за экзамен: SAT от 1200, IELTS от 7, TOEFL iBT от 94. Условия: гражданство, до 31 года, заявка в течение 180 дней после выдачи сертификата (my.gov.uz или центр госуслуг, Агентство по делам молодёжи). Каждый вид экзамена возвращают один раз. Нужны чек об оплате и сертификат в PDF, так что сохрани чек.",
      en: "Under resolution No. 209 Uzbekistan refunds the exam fee in full: SAT from 1200, IELTS from 7, TOEFL iBT from 94. Conditions: citizenship, under 31, and a claim within 180 days of the certificate (my.gov.uz or a public service centre, Youth Affairs Agency). Each type of exam is refunded once. You need the payment receipt and the certificate as a PDF, so keep the receipt.",
      uz: "209-son qarorga koʻra Oʻzbekiston imtihon toʻlovini toʻliq qaytaradi: SAT 1200 dan, IELTS 7 dan, TOEFL iBT 94 dan. Shartlar: fuqarolik, 31 yoshgacha, sertifikat berilganidan keyin 180 kun ichida ariza (my.gov.uz yoki davlat xizmatlari markazi, Yoshlar ishlari agentligi). Har bir imtihon turi bir marta qoplanadi. Toʻlov cheki va PDF sertifikat kerak, shuning uchun chekni saqla.",
    },
    tags: ["вернуть деньги за ielts", "компенсация", "возврат", "sat оплата", "нет денег на экзамен", "refund", "kompensatsiya", "xarajat", "pul qaytar"],
    source: { title: "Lex.uz: qaror 209-son", url: "https://lex.uz/docs/-5370812" },
    now: ({ score }) => {
      const has = ([["SAT", 1200], ["IELTS", 7], ["TOEFL", 94]] as const).filter(([t, min]) => (score(t) ?? 0) >= min).map(([t]) => `${t} ${score(t)}`).join(", ");
      return has ? {
        title: { ru: `Государство уже должно тебе деньги за экзамен (${has})`, en: `The state already owes you an exam refund (${has})`, uz: `Davlat senga imtihon pulini qaytarishi kerak (${has})` },
        text: {
          ru: "Твой результат уже подходит, пересдавать для этого не нужно. Если с выдачи сертификата не прошло 180 дней, подай заявку сейчас.",
          en: "Your score already qualifies, no retake needed. If the certificate is less than 180 days old, apply now.",
          uz: "Natijang allaqachon mos, buning uchun qayta topshirish shart emas. Sertifikat berilganiga 180 kun boʻlmagan boʻlsa, hoziroq ariza ber.",
        },
      } : null;
    },
    when: ({ uz, score }) => (!uz ? 0 : (score("SAT") ?? 0) >= 1200 || (score("IELTS") ?? 0) >= 7 || (score("TOEFL") ?? 0) >= 94 ? 3 : 1),
  },
  {
    id: "elyurt-double",
    title: { ru: "El-Yurt Umidi: 5 лет работы дома или вернуть вдвое", en: "El-Yurt Umidi: 5 years of work at home, or pay back double", uz: "El-Yurt Umidi: vatanda 5 yil ish yoki ikki barobar qaytarish" },
    text: {
      ru: "По указу ПФ-77 за бакалавриат надо отработать в Узбекистане 5 лет на полной занятости, а при нарушении вернуть двойную сумму расходов. Магистратура или PhD отсрочки сами не дают. Любое продолжение учёбы согласуй с фондом письменно до подачи. Зато без конкурса берут тех, кого приняли с полным грантом на обучение в топ-100 QS.",
      en: "Under decree PF-77 a bachelor's scholarship means 5 years of full-time work in Uzbekistan, and breaking the contract means paying back twice what was spent. Going on to a master's or PhD doesn't postpone it by itself. Agree any further study with the foundation in writing before you apply. On the plus side, a full-tuition offer from a QS top-100 university gets you in without the competition.",
      uz: "PF-77 farmoniga koʻra bakalavriat stipendiyasi uchun Oʻzbekistonda toʻliq bandlikda 5 yil ishlash kerak, shartnoma buzilsa, xarajat ikki barobar qaytariladi. Magistratura yoki PhD oʻz-oʻzidan muddatni uzaytirmaydi. Oʻqishni davom ettirishni topshirishdan oldin jamgʻarma bilan yozma kelish. Yaxshi tomoni: QS top-100 ga toʻliq oʻqish granti bilan qabul qilinganlar tanlovsiz olinadi.",
    },
    tags: ["el-yurt umidi", "эль юрт умиди", "отработка", "вернуться", "обязательство", "двойной размер", "elyurt", "qaytarish", "majburiyat"],
    source: { title: "Lex.uz: PF-77", url: "https://www.lex.uz/docs/-7520218" },
    when: ({ uz, profile }) => (uz && profile.needsFinancialAid ? 2 : 0),
  },
  {
    id: "elyurt-foundation",
    title: { ru: "С 2027/28 фонд может оплатить и foundation year", en: "From 2027/28 the state fund can also pay for a foundation year", uz: "2027/28 dan jamgʻarma foundation yilini ham toʻlashi mumkin" },
    text: {
      ru: "По новому указу El-Yurt Umidi с 2027/2028 учебного года покрывает контракт первого года foundation для тех, кого зачислили условно. Для Британии и других стран, где 11 классов мало, это закрывает самую дорогую дыру. Условия отбора смотри на el-yurt.uz перед подачей.",
      en: "Under a new decree El-Yurt Umidi covers the first-year foundation contract for conditionally admitted students from the 2027/2028 academic year. For the UK and other countries where 11 years of school isn't enough, that closes the most expensive gap. Check the selection terms at el-yurt.uz before applying.",
      uz: "Yangi farmonga koʻra El-Yurt Umidi 2027/2028 oʻquv yilidan shartli qabul qilinganlarning birinchi foundation yili shartnomasini qoplaydi. 11 yillik maktab yetmaydigan Britaniya va boshqa davlatlar uchun bu eng qimmat boʻshliqni yopadi. Topshirishdan oldin tanlov shartlarini el-yurt.uz da koʻr.",
    },
    tags: ["foundation", "оплатить foundation", "el-yurt", "условное зачисление", "conditional offer", "shartli qabul"],
    source: { title: "Kursiv: El-yurt umidi", url: "https://uz.kursiv.media/uz/2026-07-20/el-yurt-umidi-jamgarmasi-stipendiya-mablaglarini-yangi-yonalishlarda-moliyalashtiradi/" },
    when: ({ uz, national, unis }) => (uz && national && unis.some((u) => ["UK", "AU", "NL", "IE"].includes(u.country)) ? 2 : 0),
  },
  {
    id: "generous-colleges",
    wide: true,
    title: { ru: "Где деньги иностранцам дают на самом деле", en: "Where international students really get money", uz: "Xorijliklarga pul aslida qayerda beriladi" },
    text: {
      ru: "Средняя помощь одному иностранцу за 2024–25 год: Wesleyan $90 100 (108 человек), Williams $88 400 (123), Wellesley $88 100 (80), Colby $80 900 (205), Tufts $80 100 (231). Это почти полная стоимость, а знают о них в Узбекистане куда меньше, чем о Гарварде. Из известных больше всего людей поддержали Dartmouth (501), Yale (489) и Cornell (349). Добавь 2–3 таких колледжа к списку мечты.",
      en: "Average aid per international student in 2024–25: Wesleyan $90,100 (108 students), Williams $88,400 (123), Wellesley $88,100 (80), Colby $80,900 (205), Tufts $80,100 (231). That is close to the full cost, and far fewer people in Uzbekistan know them than Harvard. Among the famous ones Dartmouth (501), Yale (489) and Cornell (349) funded the most people. Add 2–3 such colleges to your dream list.",
      uz: "2024–25-yilda bitta xorijlikka oʻrtacha yordam: Wesleyan $90 100 (108 kishi), Williams $88 400 (123), Wellesley $88 100 (80), Colby $80 900 (205), Tufts $80 100 (231). Bu deyarli toʻliq narx, ularni esa Oʻzbekistonda Harvarddan ancha kam bilishadi. Mashhurlaridan eng koʻp odamga Dartmouth (501), Yale (489) va Cornell (349) yordam bergan. Orzu roʻyxatingga shunday 2–3 kollej qoʻsh.",
    },
    tags: ["где дают гранты", "полный грант сша", "wesleyan", "williams", "colby", "tufts", "wellesley", "кому дают помощь", "full aid", "toʻliq grant"],
    source: { title: "U.S. News / VnExpress", url: "https://e.vnexpress.net/news/news/education/20-us-universities-offering-highest-financial-aid-to-international-students-5009430.html" },
    when: ({ profile, unis }) => (profile.needsFinancialAid && (!unis.length || unis.some((u) => u.country === "US")) ? 2 : 0),
  },
  {
    id: "free-to-apply",
    wide: true,
    title: { ru: "Сильные колледжи, куда подать можно бесплатно", en: "Strong colleges that are free to apply to", uz: "Bepul topshirsa boʻladigan kuchli kollejlar" },
    text: {
      ru: "Обычно заявка стоит $75–90, но Carleton, Smith (женский), Reed, Sewanee и Wabash (мужской) не берут плату и с иностранцев. Проверь это на сайте колледжа в сезон подачи. Остальных попроси об освобождении от взноса (fee waiver) письмом: две фразы о доходе семьи и справка от школы.",
      en: "An application usually costs $75–90, but Carleton, Smith (women's), Reed, Sewanee and Wabash (men's) charge nothing, internationals included. Check the college's site in your season. Elsewhere ask for a fee waiver by email: two sentences about family income and a note from your school.",
      uz: "Ariza odatda $75–90 turadi, lekin Carleton, Smith (ayollar), Reed, Sewanee va Wabash (erkaklar) xorijliklardan ham pul olmaydi. Topshirish mavsumida kollej saytida tekshir. Qolganlaridan xat bilan toʻlovdan ozod qilishni (fee waiver) soʻra: oila daromadi haqida ikki gap va maktab maʼlumotnomasi.",
    },
    tags: ["бесплатная подача", "application fee", "fee waiver", "нет денег на заявки", "взнос", "free application", "ariza toʻlovi"],
    source: { title: "Unive: $0 application fee", url: "https://unive.ai/blogs/education/colleges-with-no-application-fee" },
    when: ({ profile, unis }) => (profile.needsFinancialAid && unis.some((u) => u.country === "US") ? 1 : 0),
  },
  {
    id: "all-scores",
    title: { ru: "MIT, Johns Hopkins и Carnegie Mellon хотят видеть все попытки SAT", en: "MIT, Johns Hopkins and Carnegie Mellon want every SAT sitting", uz: "MIT, Johns Hopkins va Carnegie Mellon barcha SAT urinishlarini soʻraydi" },
    text: {
      ru: "MIT просит указать все официальные попытки, даже будущие, и может учесть большой разрыв между ними, хотя смотрит прежде всего на лучшие баллы по секциям. То же пишут Johns Hopkins и Carnegie Mellon. Поэтому не ходи на настоящий SAT «просто попробовать»: для этого есть Bluebook. Последняя дата SAT для MIT: до 30 ноября для Early и до 31 декабря для Regular.",
      en: "MIT asks you to report every official sitting, even planned ones, and may weigh a big gap between them, though it mainly looks at your best section scores. Johns Hopkins and Carnegie Mellon say the same. So don't take the real SAT “just to try”: Bluebook is for that. Last SAT for MIT: before 30 November for Early Action and before 31 December for Regular.",
      uz: "MIT barcha rasmiy urinishlarni, hatto rejalashtirilganlarini ham koʻrsatishni soʻraydi va ular orasidagi katta farqni hisobga olishi mumkin, garchi asosan har boʻlimdagi eng yaxshi ballga qarasa ham. Johns Hopkins va Carnegie Mellon ham shunday yozadi. Shuning uchun haqiqiy SATga «sinab koʻrish» uchun borma: buning uchun Bluebook bor. MIT uchun oxirgi SAT: Early uchun 30-noyabrgacha, Regular uchun 31-dekabrgacha.",
    },
    tags: ["все попытки sat", "score choice", "superscore", "сколько раз сдавать sat", "mit sat", "all scores", "necha marta sat"],
    source: { title: "MIT: Tests & scores", url: "https://mitadmissions.org/apply/firstyear/tests-scores/" },
    when: ({ has }) => (has("mit", "jhu", "cmu").length ? 2 : 0),
  },
  {
    id: "css-differs",
    title: { ru: "Yale сам скажет, нужен ли CSS Profile, а Brown взнос не прощает", en: "Yale tells you if it needs the CSS Profile, Brown never waives its fee", uz: "Yale CSS Profile kerakmi, oʻzi aytadi, Brown esa toʻlovni kechirmaydi" },
    text: {
      ru: "Yale: иностранцу CSS Profile не нужен, пока приёмная его не попросит, анкета ISFAA не принимается, а перелёты домой и обратно дважды в год заложены в помощь. Brown: CSS Profile обязателен (код 3189), и освобождения от платы за него нет. Не плати за CSS сразу всем: сначала открой страницу помощи каждого вуза.",
      en: "Yale: international applicants don't need the CSS Profile unless the office asks, the ISFAA isn't accepted, and two round trips home a year are counted in the aid. Brown: the CSS Profile is required (code 3189) and there are no fee waivers. Don't pay CSS for everyone at once: open each university's aid page first.",
      uz: "Yale: xorijlikka CSS Profile idora soʻramaguncha kerak emas, ISFAA qabul qilinmaydi, yiliga ikki marta uyga borib-kelish yordamga kiritilgan. Brown: CSS Profile majburiy (kod 3189) va toʻlovdan ozod qilish yoʻq. CSS uchun hammaga birdan toʻlama: avval har bir universitetning yordam sahifasini och.",
    },
    tags: ["css profile", "css", "yale", "brown", "isfaa", "взнос css", "css fee waiver"],
    source: { title: "Yale: Financial Aid FAQ", url: "https://finaid.yale.edu/faq" },
    when: ({ has, profile }) => (has("yale", "brown").length && profile.needsFinancialAid ? 2 : 0),
  },
  {
    id: "stanford-translation",
    title: { ru: "Stanford: перевод делает школа, а не ты", en: "Stanford: the school translates, not you", uz: "Stanford: tarjimani maktab qiladi, sen emas" },
    text: {
      ru: "Табель и рекомендации для Stanford должен перевести на английский сотрудник школы, самому абитуриенту нельзя. Оценки школа отправляет напрямую, пересчитывать их в GPA не нужно. Заранее найди в школе человека, который это сделает: обычно учитель английского или завуч.",
      en: "Stanford wants transcripts and recommendations translated into English by a school official; applicants can't do it. The school sends the marks directly, and you don't convert them to a GPA. Find the person at school who will do it early: usually the English teacher or the deputy head.",
      uz: "Stanford uchun tabel va tavsiyanomalarni ingliz tiliga maktab xodimi tarjima qilishi kerak, abituriyentning oʻziga mumkin emas. Baholarni maktab toʻgʻridan-toʻgʻri yuboradi, GPAga oʻgirish shart emas. Buni qiladigan odamni oldindan top: odatda ingliz tili oʻqituvchisi yoki zavuch.",
    },
    tags: ["перевод документов", "stanford", "табель", "transcript translation", "tarjima"],
    source: { title: "Stanford: International Applicants", url: "https://admission.stanford.edu/apply/international/" },
    when: ({ has }) => (has("stanford").length ? 2 : 0),
  },
  {
    id: "germany-uzbek",
    title: { ru: "Германия: год в узбекском вузе меняет всё", en: "Germany: a year at a university at home changes everything", uz: "Germaniya: oʻzbek universitetidagi yil hammasini oʻzgartiradi" },
    text: {
      ru: "По данным DAAD, аттестат академического лицея открывает только Studienkolleg, а год в государственном вузе Узбекистана или СНГ даёт уже прямой доступ. С аттестатом обычной школы или колледжа на год дольше: Studienkolleg после года вуза, прямой доступ после двух. Uni-assist принимает переводы из Узбекистана, только если нотариус заверил подпись и личность переводчика. И проверь вуз в базе anabin: большинства частных там нет.",
      en: "According to DAAD, an academic lyceum certificate opens only the Studienkolleg, while one year at a state university in Uzbekistan or the CIS gives direct access. With an ordinary school or college certificate it takes a year longer: Studienkolleg after one year, direct access after two. Uni-assist accepts translations from Uzbekistan only if a notary attested the translator's signature and identity. And check your university in the anabin database: most private ones aren't there.",
      uz: "DAAD maʼlumotiga koʻra, akademik litsey attestati faqat Studienkollegga yoʻl ochadi, Oʻzbekiston yoki MDHdagi davlat universitetida bir yil esa toʻgʻridan-toʻgʻri kirish huquqini beradi. Oddiy maktab yoki kollej attestati bilan bir yil koʻproq: bir yildan keyin Studienkolleg, ikki yildan keyin toʻgʻridan-toʻgʻri. Uni-assist Oʻzbekistondan tarjimani faqat notarius tarjimon imzosi va shaxsini tasdiqlagan boʻlsa qabul qiladi. Universitetni anabin bazasida tekshir: xususiylarning koʻpi u yerda yoʻq.",
    },
    tags: ["германия", "studienkolleg", "anabin", "uni-assist", "нотариус", "germany", "germaniya", "direct access"],
    source: { title: "uni-assist: Uzbekistan", url: "https://uni-assist.de/en/tools/info-country-by-country/details-country/country/uz" },
    when: ({ unis, uz, national }) => (uz && national && unis.some((u) => u.country === "DE") ? 3 : 0),
  },
  {
    id: "italy-11",
    title: { ru: "Италия: к 11 классам нужен ещё год", en: "Italy: 11 years of school need one more", uz: "Italiya: 11 yillik maktabga yana bir yil kerak" },
    text: {
      ru: "Для 11-летней школы Италия просит добрать недостающий год: сданные экзамены первого курса вуза, годовую послешкольную квалификацию или сертификат foundation. Три AP на 3–5 спасают только обладателей американского High School Diploma. В итальянский вуз всё равно зачислят на первый курс. Bologna, например, своего foundation не ведёт, так что ищи его в другом вузе.",
      en: "For an 11-year school system Italy wants the missing year made up: passed first-year university exams, a one-year post-school qualification or a foundation certificate. Three APs at 3–5 only help holders of a US High School Diploma. You still start in the first year in Italy. Bologna, for one, runs no foundation year of its own, so look for one elsewhere.",
      uz: "11 yillik maktab uchun Italiya yetishmagan yilni toʻldirishni soʻraydi: universitet birinchi kursining topshirilgan imtihonlari, bir yillik maktabdan keyingi malaka yoki foundation sertifikati. 3–5 bahoga uchta AP faqat Amerika High School Diploma egalariga yordam beradi. Italiyada baribir birinchi kursdan boshlaysan. Masalan, Bologna oʻzida foundation oʻtkazmaydi, uni boshqa universitetdan qidir.",
    },
    tags: ["италия", "11 классов", "12 лет", "italy", "italiya", "universitaly", "foundation"],
    source: { title: "University of Bologna: foreign qualifications", url: "https://www.unibo.it/en/study/enrolment-fees-and-other-procedures/degree-programmes/enrolling-in-first-or-single-cycle-degree-programme-foreign-qualification" },
    when: ({ unis, national, eleven }) => (national && eleven && unis.some((u) => u.country === "IT") ? 3 : 0),
  },
  {
    id: "hungary-2027",
    title: { ru: "Венгрия: заявка до 15 января, но решает ещё и Ташкент", en: "Hungary: apply by 15 January, but Tashkent decides too", uz: "Vengriya: ariza 15-yanvargacha, lekin Toshkent ham hal qiladi" },
    text: {
      ru: "Stipendium Hungaricum 2027/28: онлайн до 15 января 2027, 14:00 по Центральной Европе. Кроме этого, тебя должно номинировать узбекское ведомство, списки оно отправляет до 28 февраля, и его срок может быть раньше. Нужно быть старше 18 лет на 31 августа 2027. Можно выбрать две программы, потом не меняются. Заявка, сохранённая, но не отправленная, не считается. Стипендия около €120 в месяц плюс общежитие, так что на жизнь нужны свои деньги.",
      en: "Stipendium Hungaricum 2027/28: online by 15 January 2027, 2 p.m. Central European Time. On top of that the Uzbek authority must nominate you; its lists are due by 28 February and its own deadline may be earlier. You must be 18 by 31 August 2027. You pick two programmes and can't change them later. An application that is saved but not submitted doesn't count. The stipend is about €120 a month plus a dormitory, so you need some money to live on.",
      uz: "Stipendium Hungaricum 2027/28: onlayn 2027-yil 15-yanvar, Markaziy Yevropa vaqti bilan 14:00 gacha. Bundan tashqari seni Oʻzbekiston idorasi nomzod qilib koʻrsatishi kerak, roʻyxatlar 28-fevralgacha yuboriladi, idoraning oʻz muddati ertaroq boʻlishi mumkin. 2027-yil 31-avgustda 18 yosh toʻlgan boʻlishi shart. Ikki dastur tanlanadi, keyin oʻzgarmaydi. Saqlangan, lekin yuborilmagan ariza hisoblanmaydi. Stipendiya oyiga taxminan €120 va yotoqxona, yashash uchun oʻz puling ham kerak.",
    },
    tags: ["stipendium hungaricum", "венгрия", "hungary", "vengriya", "номинация", "15 января"],
    source: { title: "Stipendium Hungaricum: Call 2027/28", url: "https://stipendiumhungaricum.hu/wp-content/uploads/2026/12/BA_MA_OTM_Call_for_Applications_2027_28.pdf" },
    until: "2027-01-15",
    when: ({ profile }) => (profile.needsFinancialAid && profile.graduationYear === 2027 ? 3 : 0),
  },
  {
    id: "kaist-2027",
    title: { ru: "KAIST оплачивает всех иностранцев, но не берёт Duolingo", en: "KAIST funds every international student, but rejects Duolingo", uz: "KAIST barcha xorijliklarga pul beradi, lekin Duolingoni olmaydi" },
    text: {
      ru: "KAIST пишет, что все иностранные студенты получают полную поддержку: обучение и расходы на жизнь. Обычный раунд на осень 2027 закрывается 14 января 2027 в 18:00 по Сеулу. Нужен IELTS от 6.5 или TOEFL, а Duolingo и домашние тесты не принимают. Плюс хотя бы одно из SAT, ACT, AP, IB, A-level или национальный экзамен. Рекомендации необязательны, но очень советуют.",
      en: "KAIST says all international students get full support: tuition and living costs. The regular round for autumn 2027 closes on 14 January 2027 at 18:00 Seoul time. You need IELTS 6.5+ or TOEFL; Duolingo and at-home tests are not accepted. Plus at least one of SAT, ACT, AP, IB, A-levels or a national exam. Recommendations are optional but strongly advised.",
      uz: "KAIST barcha xorijlik talabalar toʻliq yordam olishini yozadi: oʻqish va yashash xarajatlari. 2027-yil kuzi uchun oddiy raund 2027-yil 14-yanvar, Seul vaqti bilan 18:00 da yopiladi. IELTS 6.5+ yoki TOEFL kerak, Duolingo va uydan topshiriladigan testlar qabul qilinmaydi. Yana SAT, ACT, AP, IB, A-level yoki milliy imtihondan kamida bittasi. Tavsiyanoma majburiy emas, lekin juda tavsiya etiladi.",
    },
    tags: ["kaist", "корея", "duolingo", "korea", "koreya", "полный грант stem"],
    source: { title: "KAIST: Admissions Guide 2027", url: "https://admission.kaist.ac.kr/wz/api/common/files/view/intl-undergraduate/pdf/Admissions_Guide_for_2027_admission.pdf" },
    when: ({ has, profile }) => (has("kaist").length ? 3 : profile.needsFinancialAid && ["cs", "engineering", "physics", "math", "biology", "chemistry"].includes(profile.major) ? 1 : 0),
  },
  {
    id: "hkust-2027",
    title: { ru: "HKUST: хватит SAT 1190 и двух AP, стипендию рассмотрят сами", en: "HKUST: SAT 1190 and two APs are enough to apply, scholarships are automatic", uz: "HKUST: SAT 1190 va ikkita AP yetadi, stipendiya oʻzi koʻrib chiqiladi" },
    text: {
      ru: "Инженерная школа HKUST принимает заявку с SAT от 1190 и двумя AP на 3+, либо с пятью AP на 4+. Это порог, а не гарантия. На академические стипендии рассматривают всех без отдельной заявки, но приоритетный раунд закрывается рано, для 2027 года это было 25 ноября 2026.",
      en: "HKUST's engineering school takes applications with SAT 1190+ and two APs at 3+, or five APs at 4+. That's the threshold, not a guarantee. Everyone is considered for academic scholarships without a separate form, but the priority round closes early: for 2027 entry it was 25 November 2026.",
      uz: "HKUST muhandislik maktabi SAT 1190+ va 3+ bahoga ikkita AP yoki 4+ bahoga beshta AP bilan ariza qabul qiladi. Bu ostona, kafolat emas. Akademik stipendiyaga hamma alohida arizasiz koʻrib chiqiladi, lekin ustuvor raund erta yopiladi: 2027-yil qabuli uchun 2026-yil 25-noyabr edi.",
    },
    tags: ["hkust", "гонконг", "hong kong", "gonkong", "sat 1190"],
    source: { title: "HKUST Engineering: 2027 admissions", url: "https://seng.hkust.edu.hk/academics/undergraduate/2027-admissions/international-qualifications" },
    when: ({ has, unis }) => (has("hkust").length ? 3 : unis.some((u) => u.country === "HK") ? 1 : 0),
  },
  {
    id: "visa-social",
    title: { ru: "Виза США: проверят соцсети за 5 лет", en: "US visa: they check 5 years of social media", uz: "AQSH vizasi: 5 yillik ijtimoiy tarmoqlar tekshiriladi" },
    text: {
      ru: "В анкете DS-160 надо перечислить все ники в соцсетях за последние 5 лет, и пропущенный аккаунт выглядит как ложь. Начни вести список сейчас. Посольство в Ташкенте просит ещё и открыть профили на время проверки. Правила меняются часто, поэтому перед записью открой сайт посольства.",
      en: "The DS-160 form asks for every social media username you used in the last 5 years, and a missing account looks like a lie. Start the list now. The embassy in Tashkent also asks you to set your profiles to public during the check. The rules change often, so open the embassy's site before you book.",
      uz: "DS-160 anketasida oxirgi 5 yildagi barcha ijtimoiy tarmoq nomlarini yozish kerak, tushib qolgan hisob yolgʻondek koʻrinadi. Roʻyxatni hozirdan boshla. Toshkentdagi elchixona tekshiruv vaqtida profillarni ochiq qilib qoʻyishni ham soʻraydi. Qoidalar tez-tez oʻzgaradi, yozilishdan oldin elchixona saytini och.",
    },
    tags: ["виза сша", "соцсети", "ds-160", "f-1", "visa", "viza", "social media"],
    source: { title: "Kun.uz", url: "https://kun.uz/en/news/2025/06/21/us-embassy-tightens-visa-checks-for-students-from-uzbekistan-requires-them-to-make-their-social-media-accounts-public" },
    wide: true,
    when: ({ unis, uz }) => (uz && unis.some((u) => u.country === "US") ? 1 : 0),
  },
  {
    id: "gap-year",
    wide: true,
    title: { ru: "Gap year: можно, но не поступай «на всякий случай» дома", en: "Gap year: fine, but don't enrol at home “just in case”", uz: "Gap year: mumkin, lekin «har ehtimolga» uyda oʻqishga kirma" },
    text: {
      ru: "Год после школы вузы не наказывают, если видно, на что он ушёл: экзамен, работа, проект с результатом. Подвох в другом: если зачислиться в вуз дома, для университетов США ты можешь стать transfer-абитуриентом, а у перевода другие сроки, меньше мест и меньше денег иностранцам. Прежде чем подавать документы дома, спроси приёмные своих вузов письмом. И проверь возраст в стипендиях: у некоторых есть верхняя граница.",
      en: "Universities don't punish a year after school if it's clear what it went into: a test, a job, a project with a result. The catch is elsewhere: if you enrol at a university at home, US universities may treat you as a transfer applicant, with other deadlines, fewer places and less money for internationals. Email the admissions offices on your list before you enrol at home. And check age limits: some scholarships have them.",
      uz: "Maktabdan keyingi yil nimaga ketgani koʻrinsa (imtihon, ish, natijali loyiha), universitetlar buni yomon koʻrmaydi. Gap boshqa joyda: uyda universitetga kirsang, AQSH universitetlari seni transfer abituriyent deb hisoblashi mumkin, unda muddatlar boshqa, joy va xorijliklarga pul kamroq. Uyda hujjat topshirishdan oldin roʻyxatingdagi qabul boʻlimlariga yozib soʻra. Stipendiyalardagi yosh chegarasini ham tekshir.",
    },
    tags: ["gap year", "гэп", "пропустить год", "год после школы", "transfer", "перевод в другой вуз", "bir yil tanaffus"],
    source: { title: "Stanford: International Applicants", url: "https://admission.stanford.edu/apply/international/" },
    when: ({ profile, unis }) => (inFinalGrade(profile) && unis.some((u) => u.country === "US") ? 1 : 0),
  },
  {
    id: "home-uni-first",
    title: { ru: "Поступил в вуз дома, и на первый курс MIT подать уже нельзя", en: "Enrol at home first, and MIT's first-year application is closed to you", uz: "Avval uyda oliygohga kirsang, MIT birinchi kursiga topshira olmaysan" },
    text: {
      ru: "MIT пишет: если ты уже зачислен в другой вуз, заявка первокурсника не для тебя, а перевод возможен только после года учёбы. Harvard принимает переводом около 12 человек в год. Если цель топ США, а с первого раза не вышло, безопаснее gap year с проектом и новая заявка, чем «пока поучусь дома». Перед тем как подписывать контракт с местным вузом, проверь правило first-year на сайте каждого вуза из списка.",
      en: "MIT says the first-year application isn't for anyone already enrolled at another institution, and you can only transfer after a year of study. Harvard takes about 12 transfers a year. If you aim for the top US universities and miss the first time, a gap year with a project and a new application is safer than “I'll study at home for now”. Before you sign a contract with a local university, check the first-year rule at each one on your list.",
      uz: "MIT yozadi: boshqa oliygohga qabul qilingan boʻlsang, birinchi kurs arizasi sen uchun emas, transfer esa faqat bir yil oʻqigach mumkin. Harvard transfer orqali yiliga 12 ga yaqin odam oladi. Maqsad AQSH topi boʻlsa va birinchi safar chiqmasa, «hozircha uyda oʻqib turaman»dan koʻra loyihali gap year va yangi ariza xavfsizroq. Mahalliy oliygoh bilan shartnoma imzolashdan oldin roʻyxatingdagi har universitetning first-year qoidasini tekshir.",
    },
    tags: ["поступить дома", "учусь в вузе", "уже студент", "год в вузе", "запасной вуз", "transfer", "first-year", "mit", "oliygohda oʻqiyapman", "talabaman"],
    source: { title: "MIT: First-year eligibility", url: "https://mitadmissions.org/apply/firstyear/first-year-eligibility/" },
    when: ({ uz, unis, profile }) => (uz && unis.some((u) => u.country === "US") ? (inFinalGrade(profile) ? 2 : 1) : 0),
  },
  {
    id: "sat-state-grant",
    title: { ru: "SAT от 1200 даёт дополнительный госгрант дома", en: "SAT 1200+ can earn an extra state grant at home", uz: "SAT 1200+ uyda qoʻshimcha davlat granti beradi" },
    text: {
      ru: "В приёме 2026/27 абитуриент с SAT от 1200 мог попасть в государственный вуз Узбекистана по дополнительному гранту, если математика и иностранный язык входят в экзамены этой специальности. Баллы надо отправить из College Board по коду 35787, скриншоты не принимают. Доставка идёт около 10 рабочих дней, а регистрация была 5–25 июня. Это бесплатный запасной вариант к зарубежному списку. Не путай с возвратом платы за экзамен (180 дней, my.gov.uz): это другая программа. Правила следующего года сверь на gov.uz.",
      en: "In the 2026/27 admissions an applicant with SAT 1200+ could enter an Uzbek state university on an additional grant if maths and a foreign language are among that programme's exams. Scores must be sent from the College Board to code 35787; screenshots aren't accepted. Delivery takes about 10 working days and registration ran 5–25 June. It is a free safety option beside your list abroad. Don't confuse it with the exam fee refund (180 days, my.gov.uz), which is a separate programme. Check next year's rules on gov.uz.",
      uz: "2026/27 qabulida SAT 1200+ natijali abituriyent davlat oliygohiga qoʻshimcha grant asosida kirishi mumkin edi, agar matematika va xorijiy til shu yoʻnalish imtihonlariga kirsa. Ball College Board dan 35787 kodi bilan yuboriladi, skrinshot olinmaydi. Yetkazish 10 ish kuniga yaqin, roʻyxat 5–25-iyunda edi. Bu xorijiy roʻyxatingga bepul zaxira. Imtihon toʻlovini qaytarish (180 kun, my.gov.uz) bilan adashtirma: u boshqa dastur. Keyingi yil qoidalarini gov.uz da tekshir.",
    },
    tags: ["госгрант", "грант дома", "государственный вуз", "запасной вариант", "sat 1200", "davlat granti", "zaxira", "35787", "safety"],
    source: { title: "Gov.uz: SAT imtiyozi", url: "https://gov.uz/en/uzbmb/news/view/174891" },
    wide: true,
    when: ({ uz, score }) => (uz && (score("SAT") ?? 0) >= 1200 ? 2 : 0),
  },
  {
    id: "china-exam",
    title: { ru: "Стипендия Китая: без экзамена CSCA заявку не примут", en: "Chinese government scholarship: no CSCA exam, no application", uz: "Xitoy stipendiyasi: CSCA imtihonisiz ariza oʻtmaydi" },
    text: {
      ru: "На бакалавриат по стипендии CSC нужен отдельный экзамен CSCA, SAT его не заменяет. Математику, физику и химию можно сдавать на английском. Сессии в январе, марте, апреле, июне и декабре. Узнай у вуза, какие предметы ему нужны, и запишись до того, как закроется приём.",
      en: "A bachelor's CSC scholarship needs a separate exam, the CSCA, and the SAT doesn't replace it. Maths, physics and chemistry can be taken in English. Sessions are in January, March, April, June and December. Ask the university which subjects it wants and register before its deadline.",
      uz: "CSC stipendiyasi bilan bakalavriatga alohida CSCA imtihoni kerak, SAT uning oʻrnini bosmaydi. Matematika, fizika va kimyoni inglizcha topshirsa boʻladi. Sessiyalar yanvar, mart, aprel, iyun va dekabrda. Universitetdan qaysi fanlar kerakligini soʻra va qabul yopilishidan oldin yozil.",
    },
    tags: [],
    noCard: true,
    source: { title: "Shanghai.gov.cn: CSCA", url: "https://english.shanghai.gov.cn/en-Individuals-Education-CSCA/20260813/9565875c1c214744971b07e9236da16f.html" },
    when: ({ unis }) => (unis.some((u) => u.country === "CN") ? 3 : 0),
  },
  {
    id: "pearson-school",
    title: { ru: "Стипендию Pearson (Торонто) начинает школа, и только для одного", en: "Toronto's Pearson award starts at your school, for one student only", uz: "Pearson (Toronto) stipendiyasini maktab boshlaydi, faqat bitta oʻquvchiga" },
    text: {
      ru: "Полную стипендию Lester B. Pearson нельзя просто попросить: тебя выдвигает школа, один ученик в год. Для набора 2027 срок был 9 октября, и до него же школа должна зарегистрироваться. Поговори с директором ещё в августе выпускного класса, первым.",
      en: "You can't simply apply for the full Lester B. Pearson scholarship: your school nominates you, one student a year. For the 2027 intake the deadline was 9 October, and the school had to be registered by then too. Talk to your principal in August of your final year, before anyone else does.",
      uz: "Toʻliq Lester B. Pearson stipendiyasini shunchaki soʻrab boʻlmaydi: seni maktab koʻrsatadi, yiliga bitta oʻquvchi. 2027-yil qabulida muddat 9-oktyabr edi, maktab ham shu kungacha roʻyxatdan oʻtishi kerak. Bitiruv sinfi avgustida direktor bilan birinchi boʻlib gaplash.",
    },
    tags: [],
    noCard: true,
    source: { title: "U of T: Lester B. Pearson", url: "https://future.utoronto.ca/scholarships/lester-b-pearson-international-scholarship-program" },
    when: ({ has, profile }) => (has("toronto").length ? (profile.needsFinancialAid ? 3 : 2) : 0),
  },
];

export const INSIDER_CARDS: KbCard[] = INSIDER.filter((x) => !x.noCard).map((x) => ({ id: x.id, topic: "insider", title: x.title.ru, text: x.text.ru, tags: x.tags, links: [x.source] }));
export const insiderIn = (l: Locale) => Object.fromEntries(INSIDER.map((x) => [x.id, { title: x.title[l], text: x.text[l] }]));

export interface Trap { id: string; title: string; text: string; source: { title: string; url: string }; weight: number; wide: boolean }

/** The pitfalls that touch this student, the costly ones first. */
export function trapsFor(profile: StudentProfile, unis: University[], date: string, l: Locale): Trap[] {
  const ask: Ask = {
    profile, unis,
    has: (...ids) => unis.filter((u) => ids.includes(u.id)),
    uz: profile.country === "UZ",
    national: profile.curriculum === "national",
    eleven: finalGradeOf(profile) <= 11,
    score: (t) => profile.tests.find((x) => x.type === t)?.score ?? null,
  };
  return INSIDER.filter((x) => !x.until || x.until >= date)
    .map((x) => ({ x, now: x.now?.(ask) }))
    .map(({ x, now }) => ({ id: x.id, title: (now?.title ?? x.title)[l], text: [now?.text[l], x.text[l]].filter(Boolean).join(" "), source: x.source, weight: x.when(ask), wide: !!x.wide }))
    .filter((x) => x.weight > 0)
    .sort((a, b) => b.weight - a.weight);
}
