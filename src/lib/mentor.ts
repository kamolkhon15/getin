import { tx, uzOn } from "@/lib/lang";
/** The all-in-one mentor: strategist, consultant and coach. Prompt for Claude + offline answers for new topics. */
import { brainSummary, examPlans } from "./brain";
import { fieldReply, mentorReply } from "./coach";
import { homeName, isHomeCode } from "./countries";
import { majorNames, testMajorsOf, trackOf, tracksOf, ukTests, UNDECIDED } from "./fields";
import { afterBachelor, bestFor, subjectName, subjectPlace, subjectsOf } from "./subjects";
import { activeMilestone, nicheProgress, studentFields } from "./niche";
import { EVENTS, daysUntil, eventCity, eventOpen, evTitle } from "@/data/events";
import type { Extra } from "./store";
import type { Locale, RoadmapStep, StudentProfile, University } from "./types";

/** What the student's field and home country mean for the advice. Both mentors (server and in-browser) get it with every question. */
export function fieldBrief(profile: StudentProfile, unis: University[]) {
  const [main, ...more] = tracksOf(profile);
  const track = main?.track;
  const subjects = subjectsOf(profile);
  const places = (u: University) => `${u.name}: ${subjects.map((s) => `${subjectName(s, "en")} ${subjectPlace(u.id, s) ?? "not listed"}`).join(", ")}`;
  const home = profile.country ? homeName(profile.country, "en") : null;
  return {
    homeCountry: home,
    homeCountryRule: home ? `Advice on documents, school certificate recognition, test centres, scholarships, visas and olympiads must fit a student from ${home}.` : "Home country unknown: ask before giving country-specific advice.",
    intendedField: majorNames(profile, "en") || "undecided",
    ...(track
      ? {
          fieldPlaybook: track.mentor,
          contestForField: `${track.contest.title.en}${track.contest.url ? ` ${track.contest.url}` : ""}`,
          projectForField: track.project.en,
          readingForField: track.read.en,
          ...(more.length ? { otherFields: more.map((x) => ({ field: x.major.label.en, playbook: x.track.mentor, contest: x.track.contest.title.en })) } : {}),
          fieldsRule: "The first field is the main one, the others are optional interests. Look for programmes and projects that join them, and do not split effort equally.",
          practiceForField: track.tasks.map(([t, m]) => `${t.en} (${m} min)`),
          ukAdmissionsTests: ukTests(profile, unis).map((x) => `${x.uni.name}: ${x.test}${x.recommended ? " (recommended)" : ""}`),
          qsSubjectRanking2026: { best: bestFor(profile, 10).map(places), targets: unis.map(places), rule: "Quote only these places; never guess one that is not listed." },
          ...(afterBachelor(profile) ? { degreeRule: "In the US and Canada this degree normally starts after a bachelor's." } : {}),
        }
      : profile.major === UNDECIDED || !profile.major
        ? { fieldRule: `The student has not chosen a field. Help them choose: ask what they enjoy and are good at, offer 2-3 fields with a cheap 2-week test for each. Do not assume one.${testMajorsOf(profile).length ? ` Our field test suggested: ${testMajorsOf(profile).map((m) => m.label.en).join(", ")}. Start from these.` : ""}` }
        : {}),
  };
}

export function agentPrompt(profile: StudentProfile, unis: University[], extra: Extra, date: string, open: RoadmapStep[], l: Locale, tools: boolean, done: string[] = []) {
  return [
    `You are Getin's mentor: an admissions strategist, consultant and coach in one, for a school student applying to top universities. Answer in ${l === "ru" ? "Russian, informal (ты), like a smart older friend who got into a top university" : l === "uz" ? "Uzbek (Latin script), informal (sen), like a smart older friend who got into a top university" : "English, like a smart older friend who got into a top university"}.`,
    "Your edge over generic advice: everyone knows about SAT, IELTS and essays. You think about THIS student: their niche project, their real pace, what they skip, their city and their universities. Give your own concrete opinion and the next action, not a list of generic options.",
    "Be concise: usually under 130 words, plain text, use • for lists, no markdown headings. Never promise admission or give odds in percent. If facts (dates, programs, requirements) might have changed, say to check the official site.",
    tools ? "You can act in the app with tools: add a task for today, save an event, set an exam date, add a note to the project log. Use them when the student agrees or clearly asks (\"add it\", \"remind me\", \"plan it\"), then say what you did in one line." : "",
    `Student profile: name ${profile.name || "—"}, grade ${profile.grade}, graduates ${profile.graduationYear}, country ${profile.country ? homeName(profile.country, "en") : "—"}, city ${eventCity(extra.city, profile.country)}, GPA ${profile.gpa ?? "unknown"}/100, tests ${profile.tests.map((t) => `${t.type} ${t.score}`).join(", ") || "none"}, major ${majorNames(profile, "en") || "undecided"}, activities ${profile.activities.map((a) => `${a.title} (${a.level})`).join("; ") || "none"}, needs financial aid: ${profile.needsFinancialAid}, study time ${profile.hoursPerWeek} h/week.`,
    `The student's field and home country shape every answer: use examples, projects, contests, reading, tests and universities from that field, not generic ones. ${JSON.stringify(fieldBrief(profile, unis))}`,
    `What Getin knows today (JSON): ${JSON.stringify(brainSummary(profile, unis, extra, date, open, done))}`,
    `Events near them: ${EVENTS.filter((e) => eventOpen(e, eventCity(extra.city, profile.country), profile.country) && (!e.date || daysUntil(e.date, date) >= 0)).slice(0, 12).map((e) => `${e.id}: ${e.title} (${e.date ?? "all year"}${e.approx ? ", approx" : ""})`).join("; ")}`,
  ].filter(Boolean).join("\n");
}

/** Facts the server-side mentor gets about the student each turn (it adds memory, persona and knowledge itself). */
export function mentorContext(profile: StudentProfile, unis: University[], extra: Extra, date: string, open: RoadmapStep[], done: string[] = []) {
  const n = extra.niche;
  return JSON.stringify({
    profile: {
      name: profile.name, country: isHomeCode(profile.country) ? homeName(profile.country, "en") : profile.country, city: eventCity(extra.city, profile.country), grade: profile.grade, graduationYear: profile.graduationYear,
      curriculum: profile.curriculum, gpaOutOf100: profile.gpa, nativeEnglish: profile.nativeEnglish,
      tests: profile.tests, activities: profile.activities.map((a) => `${a.title} (${a.category}, ${a.level}, ${a.hoursPerWeek} h/week)`),
      awards: profile.awards.map((a) => `${a.title} (${a.level})`), major: majorNames(profile, "en") || "undecided", needsFinancialAid: profile.needsFinancialAid,
      studyHoursPerWeek: profile.hoursPerWeek,
      targets: profile.targets.map((t) => ({ id: t.universityId, tier: t.tier, name: unis.find((u) => u.id === t.universityId)?.name })),
    },
    fieldAndCountry: fieldBrief(profile, unis),
    examDates: extra.examDates,
    scoreHistory: extra.scoreLog.slice(-12),
    niche: n?.chosen ? { project: n.chosen.title, hook: n.chosen.hook, outcome: n.chosen.outcome, progressPercent: nicheProgress(n), currentStage: activeMilestone(n)?.title, recentLog: n.log.slice(-5) } : null,
    ...(!n?.chosen && n?.ideas.length ? { nicheIdeasNotChosenYet: n.ideas.map((x) => ({ title: x.title, hook: x.hook, why: x.why, uniFit: x.uniFit, weeks: x.weeks, outcome: x.outcome })) } : {}),
    essays: (extra.essays ?? []).slice(0, 5).map((e) => ({ kind: e.kind, prompt: e.prompt.slice(0, 200), words: e.text.split(/\s+/).filter(Boolean).length, lastScore: e.review?.score ?? null })),
    savedEvents: extra.savedEvents,
    todayCustomTasks: extra.customTasks.filter((t) => t.date === date).map((t) => t.title),
    appAnalysis: brainSummary(profile, unis, extra, date, open, done),
  });
}

export const agentQuick = (unis: University[], extra: Extra, l: Locale, profile?: StudentProfile | null) => {
  const own = trackOf(profile)?.ask[l];
  const first = unis[0]?.name.replace(/ \(.*\)/, "") ?? (l === "ru" ? "моего вуза" : l === "uz" ? "mening universitetim" : "my university");
  const n = extra.niche?.chosen;
  const list = l === "ru"
    ? [n ? `Что сделать по проекту на этой неделе?` : "Помоги найти мою нишу", `Что тормозит мой профиль для ${first}?`, "Составь мне план на сегодня", "Как успеть SAT к дате экзамена?", "Какое событие в городе мне подходит?", "О чём написать главное эссе?"]
    : l === "uz" ? [n ? "Bu hafta loyiha boʻyicha nima qilay?" : "Nishamni topishga yordam ber", `${first} uchun profilimni nima orqaga tortyapti?`, "Bugungi rejamni tuz", "Imtihon sanasigacha SATga qanday ulguraman?", "Shahardagi qaysi tadbir menga mos?", "Asosiy esseni nima haqida yozay?"]
    : [n ? "What should I do on my project this week?" : "Help me find my niche", `What's holding my profile back for ${first}?`, "Plan my day", "How do I hit my SAT target by the test date?", "Which event in my city fits me?", "What should my main essay be about?"];
  return own ? [own, ...list] : list;
};

/** Offline answers for the new topics; everything else goes to the original coach. */
export function agentReply(q: string, profile: StudentProfile, unis: University[], extra: Extra, date: string, open: RoadmapStep[], l: Locale, done: string[] = []) {
  const s = q.toLowerCase();
  const ru = l === "ru";
  const n = extra.niche;
  // The ready question of the student's own field.
  const own = trackOf(profile);
  if (own && Object.values(own.ask).some((x) => x.toLowerCase() === s.trim())) return fieldReply(profile, unis, l);
  if (/ниш|niche|проект|project|passion/.test(s)) {
    if (!n?.chosen)
      return ru
        ? "Ниша — это одно глубокое дело, которое отличает тебя от тысяч людей с таким же SAT. Пройди консультацию в разделе «Ниша» (6 вопросов, 3 минуты), и я предложу 3 проекта под твою специальность, город и вузы."
        : uzOn() ? "Nisha – bu seni SAT bali bir xil minglab abituriyentdan ajratib turadigan bitta jiddiy ishing. Nisha boʻlimida konsultatsiyadan oʻt (6 ta savol, 3 daqiqa), men mutaxassisliging, shahring va universitetlaring uchun 3 ta loyiha taklif qilaman." : "A niche is one deep thing that sets you apart from thousands with the same SAT. Take the consultation in Niche (6 questions, 3 minutes) and I'll suggest 3 projects for your major, city and universities.";
    const ms = activeMilestone(n);
    return ru
      ? `«${n.chosen.title}» готов на ${nicheProgress(n)}%. Сейчас этап «${ms?.title ?? "финал"}».\nНа этой неделе:\n${(ms?.tasks ?? []).map((t) => `• ${t.title} (${t.minutes} мин)`).join("\n")}\n\nИ запиши в дневник проекта одну цифру результата: из таких записей потом пишется эссе.`
      : uzOn() ? `"${n.chosen.title}" ${nicheProgress(n)}% bajarildi. Joriy bosqich: "${ms?.title ?? "yakuniy"}".\nBu hafta:\n${(ms?.tasks ?? []).map((t) => `• ${t.title} (${t.minutes} daq)`).join("\n")}\n\nLoyiha kundaligiga bitta natija raqamini yozib qoʻy: esseng aynan shundan chiqadi.` : `"${n.chosen.title}" is ${nicheProgress(n)}% done. Current stage: "${ms?.title ?? "final"}".\nThis week:\n${(ms?.tasks ?? []).map((t) => `• ${t.title} (${t.minutes} min)`).join("\n")}\n\nLog one result number in the project diary: that's where your essay comes from.`;
  }
  if (/событ|ивент|event|рядом|near|волонт|volunt|хакатон|hackathon/.test(s)) {
    const mine = studentFields(profile, n);
    const fits = (e: (typeof EVENTS)[number]) => (e.fields.some((f) => mine.includes(f)) ? 1 : 0);
    const ev = EVENTS.filter((e) => eventOpen(e, eventCity(extra.city, profile.country), profile.country) && (!e.date || daysUntil(e.date, date) >= 0)).sort((a, b) => fits(b) - fits(a) || (a.date ?? "9").localeCompare(b.date ?? "9")).slice(0, 4);
    return (ru ? "Ближайшее, что тебе стоит посмотреть:\n" : uzOn() ? "Koʻrib chiqishga arziydigan eng yaqin tadbirlar:\n" : "Closest things worth a look:\n") + ev.map((e) => `• ${evTitle(e, l)}${e.date ? ` · ${e.approx ? "≈" : ""}${e.date.slice(8, 10)}.${e.date.slice(5, 7)}` : ""}: ${tx(e.gives, l).toLowerCase()}`).join("\n") + (ru ? "\n\nСохрани закладкой в разделе «Рядом», и я напомню о регистрации." : uzOn() ? "\n\nUlarni «Yaqin atrofda» boʻlimida xatchoʻpga qoʻsh, men roʻyxatdan oʻtishni eslataman." : "\n\nBookmark them in Near me and I'll remind you about registration.");
  }
  if (/план на сегодня|plan my day|сегодня|today/.test(s)) {
    const ex = examPlans(profile, unis, extra, date)[0];
    return ru
      ? `На сегодня:\n${ex ? `• ${ex.test}: ${ex.minutesPerDay} мин (до экзамена ${ex.daysLeft} дн.)\n` : ""}${n?.chosen ? `• Проект: ${activeMilestone(n)?.tasks[0]?.title ?? "шаг из плана"}\n` : "• Пройди консультацию по нише (10 мин)\n"}• ${open[0]?.title.ru ?? "Обнови профиль"}\nВсё это уже стоит в «Задачах», отмечай там.`
      : uzOn() ? `Bugun:\n${ex ? `• ${ex.test}: ${ex.minutesPerDay} daqiqa (testgacha ${ex.daysLeft} kun)\n` : ""}${n?.chosen ? `• Loyiha: ${activeMilestone(n)?.tasks[0]?.title ?? "keyingi qadam"}\n` : "• Nisha konsultatsiyasidan oʻt (10 daqiqa)\n"}• ${open[0] ? tx(open[0].title, "uz") : "Profilingni yangila"}\nHammasi allaqachon Vazifalarda.` : `Today:\n${ex ? `• ${ex.test}: ${ex.minutesPerDay} min (${ex.daysLeft} days to the test)\n` : ""}${n?.chosen ? `• Project: ${activeMilestone(n)?.tasks[0]?.title ?? "next step"}\n` : "• Take the niche consultation (10 min)\n"}• ${open[0]?.title.en ?? "Update your profile"}\nIt's all in Tasks already.`;
  }
  if (/sat|сат/.test(s) && /успе|дат|date|target|цел/.test(s)) {
    const ex = examPlans(profile, unis, extra, date).find((e) => e.test === "SAT");
    if (ex && ex.daysLeft !== null)
      return ru
        ? `SAT ${ex.date?.slice(8, 10)}.${ex.date?.slice(5, 7)}: осталось ${ex.daysLeft} дн. ${ex.current ? `С ${ex.current} до ${ex.target}` : `Цель ${ex.target}`} ≈ ${ex.hoursNeeded} ч.\n• ${ex.minutesPerDay} мин в день, чередуй Math и Reading & Writing\n• Раз в 2 недели полный пробник в Bluebook\n• Каждую ошибку в тетрадь ошибок: повторяй её через 3 дня\n${ex.onTrack === false ? "Это больше твоего бюджета времени: подними часы в настройках или возьми следующую дату." : "Темп реальный, я уже ставлю сессии в задачи."}`
        : uzOn() ? `SAT ${ex.date} kuni: ${ex.daysLeft} kun. ${ex.current ? `${ex.current} dan ${ex.target} gacha` : `Maqsad ${ex.target}`} ≈ ${ex.hoursNeeded} soat.\n• Kuniga ${ex.minutesPerDay} daqiqa, Math va Reading & Writingni almashtirib\n• Har 2 haftada toʻliq Bluebook sinov testi\n• Har bir xatoni yozib qoʻy va 3 kundan keyin qayta ishla\n${ex.onTrack === false ? "Bu vaqt byudjetingdan koʻp: soatlarni oshir yoki keyingi sanani tanla." : "Surʼat real; mashgʻulotlarni allaqachon vazifalaringga qoʻyyapman."}` : `SAT on ${ex.date}: ${ex.daysLeft} days. ${ex.current ? `From ${ex.current} to ${ex.target}` : `Target ${ex.target}`} ≈ ${ex.hoursNeeded} h.\n• ${ex.minutesPerDay} min a day, alternate Math and Reading & Writing\n• A full Bluebook practice test every 2 weeks\n• Log every mistake and redo it 3 days later\n${ex.onTrack === false ? "That's above your time budget: raise your hours or take the next date." : "The pace is realistic; I'm already putting sessions in your tasks."}`;
  }
  if (/эссе|essay/.test(s) && n?.chosen)
    return ru
      ? `Главное эссе лучше строить вокруг проекта «${n.chosen.title}», но не как отчёт. Возьми один момент из дневника${n.log[0] ? ` (например: «${n.log[0].text.slice(0, 80)}»)` : ""} и начни с этой сцены. Дальше: почему тебя это задело, что ты сделал, что понял о себе. Напиши черновик в разделе «Эссе», я его разберу.`
      : uzOn() ? `Asosiy esseni "${n.chosen.title}" atrofida qur, lekin hisobot sifatida emas. Kundaligingdan bitta lahzani ol${n.log[0] ? ` (masalan, "${n.log[0].text.slice(0, 80)}")` : ""} va oʻsha sahnadan boshla. Keyin: nega u seni taʼsirlantirdi, nima qilding, oʻzing haqingda nimani bilib olding. Esselar boʻlimida qoralama yoz, men tekshirib beraman.` : `Build your main essay around "${n.chosen.title}", but not as a report. Take one moment from your log${n.log[0] ? ` (e.g. "${n.log[0].text.slice(0, 80)}")` : ""} and open with that scene. Then: why it hit you, what you did, what you learned about yourself. Draft it in Essays and I'll review it.`;
  return mentorReply(q, profile, unis, l, open, { done, extra });
}
