import type { Deadline, Requirement, University } from "@/lib/types";
import { noteUz } from "./notes-uz";

/**
 * Catalog: QS World University Rankings 2027, top 25 (published June 2026).
 * Source of ranks: https://magazine.qs.com/qs-insights-magazine-42/results
 *
 * IMPORTANT: every university has verifiedAt: null. Requirement values below are a
 * first draft and must be checked against each official admissions page before launch.
 * The UI shows an "unverified" badge while verifiedAt is null.
 */

const QS_YEAR = 2027;

// ---------- requirement builders ----------

const usTests = (importance: Requirement["importance"], sat: number, act: number, note?: [string, string]): Requirement => ({
  id: "tests",
  kind: "standardized_test",
  importance,
  options: [
    { test: "SAT", competitive: sat },
    { test: "ACT", competitive: act },
  ],
  note: {
    ru: note?.[0] ?? `SAT или ACT. Сильный уровень: SAT ${sat}+ / ACT ${act}+.`,
    en: note?.[1] ?? `SAT or ACT. Competitive level: SAT ${sat}+ / ACT ${act}+.`,
  },
});

const english = (
  importance: Requirement["importance"],
  ielts?: number,
  toefl?: number,
  duolingo?: number,
): Requirement => ({
  id: "english",
  kind: "english_test",
  importance,
  options: [
    ...(ielts ? [{ test: "IELTS" as const, min: ielts }] : []),
    ...(toefl ? [{ test: "TOEFL" as const, min: toefl }] : []),
    ...(duolingo ? [{ test: "DUOLINGO" as const, min: duolingo }] : []),
  ],
  note:
    importance === "not_used"
      ? { ru: "Отдельный тест по английскому не требуется.", en: "No separate English test required." }
      : {
          ru: `Для неносителей языка: ${[ielts && `IELTS ${ielts}`, toefl && `TOEFL ${toefl}`, duolingo && `Duolingo ${duolingo}`].filter(Boolean).join(" / ")}.`,
          en: `For non-native speakers: ${[ielts && `IELTS ${ielts}`, toefl && `TOEFL ${toefl}`, duolingo && `Duolingo ${duolingo}`].filter(Boolean).join(" / ")}.`,
        },
});

const grades = (competitiveGpa: number, ru: string, en: string): Requirement => ({
  id: "grades",
  kind: "grades",
  importance: "required",
  competitiveGpa,
  note: { ru, en },
});

const essays = (ru: string, en: string): Requirement => ({
  id: "essays",
  kind: "essays",
  importance: "required",
  note: { ru, en },
});

const recs = (n: number): Requirement => ({
  id: "recs",
  kind: "recommendations",
  importance: "required",
  note: {
    ru: `${n} рекомендации от учителей + отзыв школьного консультанта.`,
    en: `${n} teacher recommendations + counselor report.`,
  },
});

const ucasReference: Requirement = {
  id: "recs",
  kind: "recommendations",
  importance: "required",
  note: { ru: "Одна рекомендация от школы (UCAS reference).", en: "One school reference (UCAS)." },
};

const activities = (minLevel: Requirement["minActivityLevel"]): Requirement => ({
  id: "activities",
  kind: "extracurricular",
  importance: "recommended",
  minActivityLevel: minLevel,
  note: {
    ru: "Сильные внеклассные достижения: исследования, олимпиады, лидерство, проекты с результатом.",
    en: "Strong extracurriculars: research, olympiads, leadership, projects with impact.",
  },
});

const interview = (importance: Requirement["importance"]): Requirement => ({
  id: "interview",
  kind: "interview",
  importance,
  note: {
    ru: importance === "required" ? "Собеседование для отобранных кандидатов." : "Собеседование с выпускником, если есть возможность.",
    en: importance === "required" ? "Interview for shortlisted applicants." : "Alumni interview when available.",
  },
});

const admissionTest = (ru: string, en: string): Requirement => ({
  id: "admission_test",
  kind: "admission_test",
  importance: "required",
  note: { ru, en },
});

const language = (ru: string, en: string): Requirement => ({
  id: "language",
  kind: "language_other",
  importance: "required",
  note: { ru, en },
});

const usCommon = (sat: number, act: number, testImportance: Requirement["importance"] = "required") => [
  usTests(testImportance, sat, act),
  grades(95, "Почти все оценки отличные, сложная программа (AP/IB/профильные классы).", "Near-top grades in the most rigorous curriculum available."),
  essays("Эссе Common App + дополнительные эссе вуза.", "Common App essay + supplemental essays."),
  recs(2),
  activities("national"),
];

const d = (type: Deadline["type"], month: number, day: number): Deadline => ({ type, month, day });

// ---------- catalog ----------

const core: University[] = [
  {
    id: "mit", name: "Massachusetts Institute of Technology (MIT)", country: "US", qsRank: 1, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "need_blind", officialUrl: "https://mitadmissions.org/apply/", verifiedAt: null,
    deadlines: [d("early", 11, 1), d("regular", 1, 5)],
    requirements: [
      usTests("required", 1550, 35),
      english("required", 7, 90, 120),
      grades(95, "Сильные оценки, особенно по математике и естественным наукам (вплоть до анализа и физики).", "Strong grades, especially math through calculus and physics."),
      essays("Короткие эссе в собственной анкете MIT.", "Short-answer essays in the MIT application."),
      { ...recs(2), note: { ru: "2 рекомендации: учитель математики/естественных наук и учитель гуманитарного предмета.", en: "2 recommendations: one math/science and one humanities teacher." } },
      interview("recommended"),
      activities("national"),
    ],
  },
  {
    id: "imperial", name: "Imperial College London", country: "UK", qsRank: 2, qsYear: QS_YEAR,
    system: "ucas", aidForInternationals: "limited", officialUrl: "https://www.imperial.ac.uk/study/apply/undergraduate/", verifiedAt: null,
    deadlines: [d("ucas", 1, 14)],
    requirements: [
      grades(93, "A-level A*A*A–A*AA или IB 38–42 (зависит от программы).", "A-levels A*A*A–A*AA or IB 38–42 depending on course."),
      english("required", 6.5, 92),
      essays("Personal statement в UCAS.", "UCAS personal statement."),
      ucasReference,
      admissionTest("Для некоторых программ: вступительный тест (например, TMUA или ESAT).", "Some courses require an admissions test (e.g. TMUA or ESAT)."),
      interview("recommended"),
    ],
  },
  {
    id: "stanford", name: "Stanford University", country: "US", qsRank: 2, qsYear: QS_YEAR,
    system: "common_app", aidForInternationals: "need_aware", officialUrl: "https://admission.stanford.edu/apply/", verifiedAt: null,
    deadlines: [d("early", 11, 1), d("regular", 1, 5)],
    requirements: [...usCommon(1540, 35), english("not_used")],
  },
  {
    id: "oxford", name: "University of Oxford", country: "UK", qsRank: 4, qsYear: QS_YEAR,
    system: "ucas", aidForInternationals: "limited", officialUrl: "https://www.ox.ac.uk/admissions/undergraduate", verifiedAt: null,
    deadlines: [d("ucas", 10, 15)],
    requirements: [
      grades(95, "A-level A*A*A–AAA, IB 38–40, или SAT 1470+ вместе с AP (оценки 5).", "A-levels A*A*A–AAA, IB 38–40, or SAT 1470+ with APs at 5."),
      english("required", 7, 100),
      essays("Personal statement в UCAS, для некоторых программ письменная работа.", "UCAS personal statement; written work for some courses."),
      ucasReference,
      admissionTest("Вступительный тест по большинству программ (MAT, TMUA, LNAT и др.).", "Admissions test for most courses (MAT, TMUA, LNAT, etc.)."),
      interview("required"),
    ],
  },
  {
    id: "harvard", name: "Harvard University", country: "US", qsRank: 5, qsYear: QS_YEAR,
    system: "common_app", aidForInternationals: "need_blind", officialUrl: "https://college.harvard.edu/admissions/apply", verifiedAt: null,
    deadlines: [d("early", 11, 1), d("regular", 1, 1)],
    requirements: [...usCommon(1540, 35), english("not_used"), interview("recommended")],
  },
  {
    id: "cambridge", name: "University of Cambridge", country: "UK", qsRank: 6, qsYear: QS_YEAR,
    system: "ucas", aidForInternationals: "limited", officialUrl: "https://www.undergraduate.study.cam.ac.uk/applying", verifiedAt: null,
    deadlines: [d("ucas", 10, 15)],
    requirements: [
      grades(96, "A-level A*A*A–A*AA, IB 40–42 (776 на HL), или SAT 1500+ вместе с AP.", "A-levels A*A*A–A*AA, IB 40–42 (776 HL), or SAT 1500+ with APs."),
      english("required", 7.5, 110),
      essays("Personal statement в UCAS + анкета My Cambridge Application.", "UCAS personal statement + My Cambridge Application."),
      ucasReference,
      admissionTest("Вступительный тест по многим программам (ESAT, TMUA, STEP и др.).", "Admissions test for many courses (ESAT, TMUA, STEP, etc.)."),
      interview("required"),
    ],
  },
  {
    id: "caltech", name: "California Institute of Technology (Caltech)", country: "US", qsRank: 7, qsYear: QS_YEAR,
    system: "common_app", aidForInternationals: "need_aware", officialUrl: "https://www.admissions.caltech.edu/apply", verifiedAt: null,
    deadlines: [d("early", 11, 1), d("regular", 1, 3)],
    requirements: [...usCommon(1550, 35), english("recommended", 7, 100, 125)],
  },
  {
    id: "eth", name: "ETH Zurich", country: "CH", qsRank: 8, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://ethz.ch/en/studies/bachelor/application.html", verifiedAt: null,
    deadlines: [d("regular", 4, 30)],
    requirements: [
      language("Бакалавриат преподаётся на немецком: нужен немецкий уровня C1.", "Bachelor's programmes are taught in German: German C1 required."),
      grades(90, "Аттестат, признаваемый в Швейцарии; для многих стран нужен вступительный экзамен ETH.", "School certificate recognised in Switzerland; many countries need the ETH entrance exam."),
      admissionTest("Сокращённый или полный вступительный экзамен ETH, если аттестат не признаётся напрямую.", "Reduced or full ETH entrance exam if the certificate is not directly recognised."),
    ],
  },
  {
    id: "ucl", name: "UCL", country: "UK", qsRank: 8, qsYear: QS_YEAR,
    system: "ucas", aidForInternationals: "limited", officialUrl: "https://www.ucl.ac.uk/prospective-students/undergraduate/how-apply", verifiedAt: null,
    deadlines: [d("ucas", 1, 14)],
    requirements: [
      grades(88, "A-level A*AA–AAB или IB 34–39 (зависит от программы).", "A-levels A*AA–AAB or IB 34–39 depending on course."),
      english("required", 6.5, 92),
      essays("Personal statement в UCAS.", "UCAS personal statement."),
      ucasReference,
    ],
  },
  {
    id: "nus", name: "National University of Singapore (NUS)", country: "SG", qsRank: 10, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://www.nus.edu.sg/oam/apply-to-nus", verifiedAt: null,
    deadlines: [d("regular", 2, 15)],
    requirements: [
      grades(90, "Сильный аттестат; для национальных программ часто нужен SAT/ACT.", "Strong school results; national curricula often need SAT/ACT."),
      usTests("recommended", 1450, 32, ["Для многих национальных программ: SAT/ACT.", "SAT/ACT for many national curricula."]),
      english("required", 6.5, 92),
      essays("Короткие эссе в анкете, для некоторых программ собеседование.", "Short essays; interviews for some programmes."),
    ],
  },
  {
    id: "hku", name: "The University of Hong Kong", country: "HK", qsRank: 11, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://admissions.hku.hk/apply/international-qualifications", verifiedAt: null,
    deadlines: [d("regular", 12, 1)],
    requirements: [
      grades(88, "Сильный аттестат; для национальных программ SAT/ACT/AP.", "Strong school results; SAT/ACT/AP for national curricula."),
      usTests("recommended", 1400, 31),
      english("required", 6.5, 93),
      essays("Personal statement.", "Personal statement."),
    ],
  },
  {
    id: "ntu", name: "Nanyang Technological University (NTU Singapore)", country: "SG", qsRank: 12, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://www.ntu.edu.sg/admissions/undergraduate", verifiedAt: null,
    deadlines: [d("regular", 1, 31)],
    requirements: [
      grades(88, "Сильный аттестат; для национальных программ SAT/ACT.", "Strong school results; SAT/ACT for national curricula."),
      usTests("recommended", 1400, 31),
      english("required", 6.5, 90),
      essays("Короткие эссе в анкете.", "Short essays in the application."),
    ],
  },
  {
    id: "pku", name: "Peking University", country: "CN", qsRank: 13, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://www.isd.pku.edu.cn/", verifiedAt: null,
    deadlines: [d("regular", 1, 15)],
    requirements: [
      language("Большинство программ на китайском: нужен HSK (обычно уровень 5–6).", "Most programmes taught in Chinese: HSK required (usually level 5–6)."),
      grades(90, "Сильный аттестат.", "Strong school results."),
      admissionTest("Возможны вступительные экзамены или собеседование.", "Entrance exams or interview may apply."),
    ],
  },
  {
    id: "tsinghua", name: "Tsinghua University", country: "CN", qsRank: 14, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://www.tsinghua.edu.cn/en/Admissions.htm", verifiedAt: null,
    deadlines: [d("regular", 1, 15)],
    requirements: [
      language("Большинство программ на китайском: нужен HSK (обычно уровень 5–6).", "Most programmes taught in Chinese: HSK required (usually level 5–6)."),
      grades(90, "Сильный аттестат.", "Strong school results."),
      admissionTest("Возможны вступительные экзамены или собеседование.", "Entrance exams or interview may apply."),
    ],
  },
  {
    id: "upenn", name: "University of Pennsylvania", country: "US", qsRank: 15, qsYear: QS_YEAR,
    system: "common_app", aidForInternationals: "need_aware", officialUrl: "https://admissions.upenn.edu/how-to-apply", verifiedAt: null,
    deadlines: [d("early", 11, 1), d("regular", 1, 5)],
    requirements: [...usCommon(1530, 34), english("recommended", 7, 100, 120)],
  },
  {
    id: "cornell", name: "Cornell University", country: "US", qsRank: 16, qsYear: QS_YEAR,
    system: "common_app", aidForInternationals: "need_aware", officialUrl: "https://admissions.cornell.edu/apply", verifiedAt: null,
    deadlines: [d("early", 11, 1), d("regular", 1, 2)],
    requirements: [...usCommon(1520, 34), english("required", 7, 100, 125)],
  },
  {
    id: "yale", name: "Yale University", country: "US", qsRank: 16, qsYear: QS_YEAR,
    system: "common_app", aidForInternationals: "need_blind", officialUrl: "https://admissions.yale.edu/apply", verifiedAt: null,
    deadlines: [d("early", 11, 1), d("regular", 1, 2)],
    requirements: [
      { ...usTests("required", 1540, 35), note: { ru: "Тесты обязательны: SAT, ACT, AP или IB на выбор (test-flexible).", en: "Testing required: SAT, ACT, AP or IB (test-flexible)." } },
      ...usCommon(1540, 35).slice(1),
      english("recommended", 7, 100, 120),
      interview("recommended"),
    ],
  },
  {
    id: "cuhk", name: "The Chinese University of Hong Kong (CUHK)", country: "HK", qsRank: 18, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://admission.cuhk.edu.hk/", verifiedAt: null,
    deadlines: [d("regular", 1, 15)],
    requirements: [
      grades(85, "Сильный аттестат; для национальных программ SAT/ACT.", "Strong school results; SAT/ACT for national curricula."),
      usTests("recommended", 1350, 29),
      english("required", 6, 79),
      essays("Personal statement.", "Personal statement."),
    ],
  },
  {
    id: "unsw", name: "UNSW Sydney", country: "AU", qsRank: 19, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://www.unsw.edu.au/study/how-to-apply/undergraduate", verifiedAt: null,
    deadlines: [d("regular", 11, 30)],
    requirements: [
      grades(85, "Аттестат с проходным баллом по выбранной программе.", "School results meeting the programme's entry score."),
      english("required", 6.5, 90),
    ],
  },
  {
    id: "jhu", name: "Johns Hopkins University", country: "US", qsRank: 20, qsYear: QS_YEAR,
    system: "common_app", aidForInternationals: "need_aware", officialUrl: "https://apply.jhu.edu/", verifiedAt: null,
    deadlines: [d("early", 11, 1), d("regular", 1, 2)],
    requirements: [...usCommon(1530, 34), english("recommended", 7, 100, 125)],
  },
  {
    id: "berkeley", name: "University of California, Berkeley", country: "US", qsRank: 20, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://admission.berkeley.edu/apply/", verifiedAt: null,
    deadlines: [d("regular", 11, 30)],
    requirements: [
      { ...usTests("not_used", 1500, 34), note: { ru: "SAT/ACT не учитываются (test-blind).", en: "SAT/ACT not considered (test-blind)." } },
      grades(93, "Сильные оценки за два года перед подачей.", "Strong grades in the two years before you apply."),
      essays("4 эссе Personal Insight Questions.", "4 Personal Insight Questions."),
      english("required", 6.5, 80, 115),
      activities("city"),
    ],
  },
  {
    id: "epfl", name: "EPFL", country: "CH", qsRank: 22, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://www.epfl.ch/education/admission/", verifiedAt: null,
    deadlines: [d("regular", 4, 30)],
    requirements: [
      language("Бакалавриат преподаётся на французском: нужен французский уровня B2.", "Bachelor's programmes are taught in French: French B2 required."),
      grades(90, "Аттестат, признаваемый в Швейцарии; иначе вступительный экзамен.", "Certificate recognised in Switzerland; otherwise an entrance exam."),
    ],
  },
  {
    id: "melbourne", name: "The University of Melbourne", country: "AU", qsRank: 22, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://study.unimelb.edu.au/how-to-apply", verifiedAt: null,
    deadlines: [d("regular", 11, 30)],
    requirements: [
      grades(85, "Аттестат с проходным баллом по выбранной программе.", "School results meeting the programme's entry score."),
      english("required", 6.5, 79),
    ],
  },
  {
    id: "uchicago", name: "University of Chicago", country: "US", qsRank: 24, qsYear: QS_YEAR,
    system: "common_app", aidForInternationals: "need_aware", officialUrl: "https://collegeadmissions.uchicago.edu/apply", verifiedAt: null,
    deadlines: [d("early", 11, 1), d("regular", 1, 6)],
    requirements: [...usCommon(1530, 34, "optional"), english("recommended", 7, 100, 120)],
  },
  {
    id: "tum", name: "Technical University of Munich", country: "DE", qsRank: 25, qsYear: QS_YEAR,
    system: "own", aidForInternationals: "limited", officialUrl: "https://www.tum.de/en/studies/application", verifiedAt: null,
    deadlines: [d("regular", 7, 15)],
    requirements: [
      language("Большинство программ на немецком (нужен немецкий C1); есть несколько программ на английском.", "Most programmes in German (German C1); a few English-taught programmes."),
      grades(85, "Аттестат, признаваемый в Германии; для некоторых стран нужен год Studienkolleg или 1–2 курса вуза дома.", "Certificate recognised in Germany; some countries need Studienkolleg or 1–2 years of university first."),
      admissionTest("Для многих программ: оценка мотивации и собеседование (Eignungsverfahren).", "Many programmes use an aptitude assessment with interview."),
    ],
  },
];



// ---------- QS 2027 places 26–250 ----------
// Ranks and names: QS World University Rankings 2027 (June 2026), cross-checked on
// forwardpathway.us/world-university-ranking and xuanxiao.org (mirror of the QS table).
// Requirements for these are generated from typical rules of the country's admissions
// system (verifiedAt: null) and shown with the "data is being checked" badge.

type Row = [number, string, string, string];
const ROWS: Row[] = [
  [26, 'Fudan University', "CN", "fudan"],
  [27, 'Princeton University', "US", "princeton"],
  [28, 'The University of Sydney', "AU", "sydney"],
  [29, 'The Australian National University (ANU)', "AU", "anu"],
  [30, 'McGill University', "CA", "mcgill"],
  [31, 'Monash University', "AU", "monash"],
  [32, 'University of Toronto', "CA", "toronto"],
  [33, 'The Hong Kong University of Science and Technology (HKUST)', "HK", "hkust"],
  [34, 'Université PSL', "FR", "psl"],
  [35, 'The University of Edinburgh', "UK", "edinburgh"],
  [36, 'Shanghai Jiao Tong University', "CN", "shanghai-jiao-tong"],
  [37, "King's College London (KCL)", "UK", "kcl"],
  [38, 'Seoul National University', "KR", "seoul-national"],
  [39, 'The University of Tokyo', "JP", "tokyo"],
  [40, 'The University of Manchester', "UK", "manchester"],
  [40, 'The University of Queensland', "AU", "queensland"],
  [42, 'Yonsei University', "KR", "yonsei"],
  [43, 'Columbia University', "US", "columbia"],
  [43, 'Institut Polytechnique de Paris', "FR", "institut-polytechnique-paris"],
  [45, 'Northwestern University', "US", "northwestern"],
  [45, 'University of British Columbia (UBC)', "CA", "ubc"],
  [47, 'Zhejiang University', "CN", "zhejiang"],
  [48, 'Delft University of Technology (TU Delft)', "NL", "tu-delft"],
  [49, 'University of California, Los Angeles (UCLA)', "US", "ucla"],
  [50, 'The Hong Kong Polytechnic University (PolyU)', "HK", "polyu"],
  [51, 'University of Michigan (U-M)', "US", "michigan"],
  [52, 'City University of Hong Kong (CityUHK)', "HK", "cityuhk"],
  [52, 'Korea University', "KR", "korea"],
  [54, 'National Taiwan University (NTU Taiwan)', "TW", "national-taiwan"],
  [55, 'Carnegie Mellon University (CMU)', "US", "cmu"],
  [56, 'Universiti Malaya (UM)', "MY", "malaya"],
  [57, 'University of Bristol', "UK", "bristol"],
  [58, 'New York University (NYU)', "US", "nyu"],
  [59, 'KU Leuven', "BE", "ku-leuven"],
  [60, 'University of Amsterdam (UvA)', "NL", "uva"],
  [61, 'Ludwig-Maximilians-Universität München (LMU)', "DE", "lmu"],
  [62, 'London School of Economics and Political Science (LSE)', "UK", "lse"],
  [63, 'King Fahd University of Petroleum and Minerals (KFUPM)', "SA", "kfupm"],
  [64, 'Kyoto University', "JP", "kyoto"],
  [65, 'KAIST', "KR", "kaist"],
  [66, 'Brown University', "US", "brown"],
  [67, 'The University of Auckland', "NZ", "auckland"],
  [68, 'University of Warwick', "UK", "warwick"],
  [68, 'University of Birmingham', "UK", "birmingham"],
  [70, 'Duke University', "US", "duke"],
  [71, 'Lund University', "SE", "lund"],
  [72, 'The University of Texas at Austin', "US", "texas-austin"],
  [73, 'Sorbonne Université', "FR", "sorbonne"],
  [74, 'University of Illinois Urbana-Champaign (UIUC)', "US", "uiuc"],
  [75, 'Trinity College Dublin (TCD)', "IE", "tcd"],
  [76, 'Université Paris-Saclay', "FR", "paris-saclay"],
  [77, 'The University of Western Australia (UWA)', "AU", "uwa"],
  [77, 'University of Leeds', "UK", "leeds"],
  [79, 'Adelaide University', "AU", "adelaide"],
  [80, 'University of Glasgow', "UK", "glasgow"],
  [81, 'University of California San Diego (UCSD)', "US", "ucsd"],
  [82, 'KTH Royal Institute of Technology', "SE", "kth-royal"],
  [82, 'University of Sheffield', "UK", "sheffield"],
  [84, 'Universidad de Buenos Aires (UBA)', "AR", "uba"],
  [85, 'Durham University', "UK", "durham"],
  [86, 'Heidelberg University', "DE", "heidelberg"],
  [87, 'Politecnico di Milano', "IT", "politecnico-milano"],
  [87, 'University of Technology Sydney (UTS)', "AU", "uts"],
  [87, 'Uppsala University', "SE", "uppsala"],
  [90, 'Nanjing University', "CN", "nanjing"],
  [90, 'University of Copenhagen', "DK", "copenhagen"],
  [92, 'Pennsylvania State University', "US", "pennsylvania-state"],
  [92, 'University of Washington', "US", "washington"],
  [94, 'Boston University (BU)', "US", "bu"],
  [95, 'The University of Osaka', "JP", "osaka"],
  [96, 'University of Alberta', "CA", "alberta"],
  [97, 'Institute of Science Tokyo', "JP", "science-tokyo"],
  [97, 'University of Nottingham', "UK", "nottingham"],
  [98, 'Freie Universität Berlin', "DE", "freie-berlin"],
  [98, 'University of Zurich (UZH)', "CH", "uzh"],
  [100, 'Purdue University', "US", "purdue"],
  [100, 'University College Dublin (UCD)', "IE", "ucd"],
  [102, 'Tohoku University', "JP", "tohoku"],
  [103, 'Queen Mary University of London (QMUL)', "UK", "qmul"],
  [104, 'RWTH Aachen University', "DE", "rwth-aachen"],
  [105, 'Technical University of Denmark (DTU)', "DK", "dtu"],
  [106, 'POSTECH', "KR", "postech"],
  [107, 'King Saud University', "SA", "king-saud"],
  [108, 'Sungkyunkwan University (SKKU)', "KR", "skku"],
  [109, 'Qatar University', "QA", "qatar"],
  [110, 'Karlsruhe Institute of Technology (KIT)', "DE", "kit"],
  [111, 'Sapienza University of Rome', "IT", "sapienza-rome"],
  [111, 'University of Southampton', "UK", "southampton"],
  [113, 'University of Waterloo', "CA", "waterloo"],
  [113, 'Utrecht University', "NL", "utrecht"],
  [115, 'Lomonosov Moscow State University', "RU", "lomonosov-moscow-state"],
  [115, 'University of St Andrews', "UK", "st-andrews"],
  [118, 'Indian Institute of Technology Delhi (IITD)', "IN", "iitd"],
  [119, 'Leiden University', "NL", "leiden"],
  [119, 'Pontificia Universidad Católica de Chile', "CL", "pontificia-catolica-chile"],
  [119, 'RMIT University', "AU", "rmit"],
  [122, 'Rice University', "US", "rice"],
  [123, 'University of Bologna', "IT", "bologna"],
  [123, 'University of Helsinki', "FI", "helsinki"],
  [125, 'University of Bath', "UK", "bath"],
  [126, 'Aalto University', "FI", "aalto"],
  [126, 'Macquarie University', "AU", "macquarie"],
  [128, 'Aarhus University', "DK", "aarhus"],
  [128, 'Universiti Sains Malaysia (USM)', "MY", "usm"],
  [130, 'Universiti Kebangsaan Malaysia (UKM)', "MY", "ukm"],
  [131, 'University of Oslo', "NO", "oslo"],
  [131, 'University of Wisconsin–Madison', "US", "wisconsin"],
  [133, 'Universidade de São Paulo (USP)', "BR", "usp"],
  [134, 'Indian Institute of Technology Bombay (IITB)', "IN", "iitb"],
  [134, 'University of Science and Technology of China (USTC)', "CN", "ustc"],
  [136, 'University of Exeter', "UK", "exeter"],
  [137, 'University of California, Davis', "US", "california-davis"],
  [138, 'Universiti Putra Malaysia (UPM)', "MY", "upm"],
  [139, 'University of Liverpool', "UK", "liverpool"],
  [140, 'Humboldt-Universität zu Berlin', "DE", "humboldt-berlin"],
  [140, 'University of Vienna', "AT", "vienna"],
  [142, 'Georgia Institute of Technology', "US", "georgia"],
  [142, 'National Tsing Hua University', "TW", "national-tsing-hua"],
  [142, 'Western University', "CA", "western"],
  [145, 'Universidad Nacional Autónoma de México (UNAM)', "MX", "unam"],
  [146, 'Tongji University', "CN", "tongji"],
  [147, 'Khalifa University', "AE", "khalifa"],
  [148, 'Erasmus University Rotterdam', "NL", "erasmus-rotterdam"],
  [149, 'Newcastle University', "UK", "newcastle"],
  [150, 'Ghent University', "BE", "ghent"],
  [150, 'University of Basel', "CH", "basel"],
  [152, 'Eindhoven University of Technology (TU/e)', "NL", "eindhoven"],
  [153, 'University of Southern California (USC)', "US", "usc"],
  [154, 'Wageningen University & Research', "NL", "wageningen-research"],
  [155, 'Hanyang University', "KR", "hanyang"],
  [156, 'Nagoya University', "JP", "nagoya"],
  [157, 'University of Groningen', "NL", "groningen"],
  [158, 'Technische Universität Berlin', "DE", "technische-berlin"],
  [158, 'Universiti Teknologi Malaysia (UTM)', "MY", "utm"],
  [158, 'University of North Carolina at Chapel Hill', "US", "north-carolina-chapel-hill"],
  [158, 'University of York', "UK", "york"],
  [162, 'Université de Montréal', "CA", "montreal"],
  [162, 'Washington University in St. Louis (WashU)', "US", "washu"],
  [164, 'Lancaster University', "UK", "lancaster"],
  [165, 'Universitat de Barcelona', "ES", "barcelona"],
  [165, 'Wuhan University', "CN", "wuhan"],
  [167, 'Stockholm University', "SE", "stockholm"],
  [168, 'University of Geneva', "CH", "geneva"],
  [169, 'Texas A&M University', "US", "texas-a-m"],
  [170, 'Indian Institute of Technology Madras (IITM)', "IN", "iitm"],
  [171, 'Kyushu University', "JP", "kyushu"],
  [172, 'Arizona State University', "US", "arizona-state"],
  [173, 'University of California, Santa Barbara (UCSB)', "US", "ucsb"],
  [174, 'Chalmers University of Technology', "SE", "chalmers"],
  [174, 'McMaster University', "CA", "mcmaster"],
  [174, "Queen's University Belfast", "UK", "queen-s-belfast"],
  [177, 'Al-Farabi Kazakh National University', "KZ", "al-farabi-kazakh-national"],
  [177, 'National Yang Ming Chiao Tung University', "TW", "nycu"],
  [179, 'Cardiff University', "UK", "cardiff"],
  [179, 'Hokkaido University', "JP", "hokkaido"],
  [179, "Queen's University at Kingston", "CA", "queen-s-kingston"],
  [182, 'Michigan State University', "US", "michigan-state"],
  [183, 'Emory University', "US", "emory"],
  [184, 'University of Cape Town', "ZA", "cape-town"],
  [185, 'Technische Universität Dresden', "DE", "technische-dresden"],
  [185, 'Universidad de Chile', "CL", "chile"],
  [185, 'Vrije Universiteit Amsterdam', "NL", "vrije-universiteit-amsterdam"],
  [188, 'Tecnológico de Monterrey', "MX", "tecnologico-monterrey"],
  [189, 'Curtin University', "AU", "curtin"],
  [190, 'Harbin Institute of Technology', "CN", "harbin"],
  [191, 'National Cheng Kung University', "TW", "national-cheng-kung"],
  [191, 'TU Wien', "AT", "tu-wien"],
  [191, 'Universitas Indonesia', "ID", "universitas-indonesia"],
  [191, 'University of Bern', "CH", "bern"],
  [195, 'University of Wollongong', "AU", "wollongong"],
  [196, 'UCLouvain', "BE", "uclouvain"],
  [196, 'University of Reading', "UK", "reading"],
  [198, 'University of Otago', "NZ", "otago"],
  [199, 'Universidad Complutense de Madrid', "ES", "complutense-madrid"],
  [200, 'King Abdulaziz University', "SA", "king-abdulaziz"],
  [201, 'The Ohio State University', "US", "ohio-state"],
  [201, 'Waseda University', "JP", "waseda"],
  [203, 'Loughborough University', "UK", "loughborough"],
  [204, 'University of Padua', "IT", "padua"],
  [205, 'Indian Institute of Technology Kharagpur', "IN", "indian-kharagpur"],
  [206, 'Universitas Gadjah Mada', "ID", "universitas-gadjah-mada"],
  [206, 'Politecnico di Torino', "IT", "politecnico-torino"],
  [208, 'Tel Aviv University', "IL", "tel-aviv"],
  [209, 'University of Bonn', "DE", "bonn"],
  [209, 'Universität Hamburg', "DE", "hamburg"],
  [211, 'Universitat Autònoma de Barcelona', "ES", "autonoma-barcelona"],
  [212, 'Chulalongkorn University', "TH", "chulalongkorn"],
  [213, 'Hamad Bin Khalifa University', "QA", "hamad-bin-khalifa"],
  [213, 'Keio University', "JP", "keio"],
  [215, 'Massey University', "NZ", "massey"],
  [216, 'Hong Kong Baptist University', "HK", "hong-kong-baptist"],
  [217, 'United Arab Emirates University', "AE", "united-arab-emirates"],
  [218, 'FAU Erlangen-Nürnberg', "DE", "fau-erlangen-nurnberg"],
  [218, 'The Hebrew University of Jerusalem', "IL", "hebrew-jerusalem"],
  [220, 'University College Cork', "IE", "college-cork"],
  [221, 'Indian Institute of Science (IISc)', "IN", "iisc"],
  [221, 'Indian Institute of Technology Kanpur', "IN", "indian-kanpur"],
  [223, 'American University of Beirut (AUB)', "LB", "aub"],
  [223, 'University of Twente', "NL", "twente"],
  [225, 'University of Gothenburg', "SE", "gothenburg"],
  [226, 'Universidad Autónoma de Madrid', "ES", "autonoma-madrid"],
  [227, 'Deakin University', "AU", "deakin"],
  [228, 'University of Florida', "US", "florida"],
  [228, 'University of Ottawa', "CA", "ottawa"],
  [230, 'University of Tübingen', "DE", "tubingen"],
  [230, 'Griffith University', "AU", "griffith"],
  [230, 'University of Strathclyde', "UK", "strathclyde"],
  [233, 'Universidad de los Andes', "CO", "los-andes"],
  [233, 'University of Lausanne', "CH", "lausanne"],
  [235, 'École Normale Supérieure de Lyon', "FR", "ens-lyon"],
  [235, 'Tianjin University', "CN", "tianjin"],
  [237, 'Beijing Normal University', "CN", "beijing-normal"],
  [237, 'Universidade de Lisboa', "PT", "lisboa"],
  [239, 'Central European University', "AT", "central-european"],
  [240, 'Queensland University of Technology (QUT)', "AU", "qut"],
  [241, 'La Trobe University', "AU", "la-trobe"],
  [241, 'Victoria University of Wellington', "NZ", "victoria-wellington"],
  [243, 'Beijing Institute of Technology', "CN", "beijing"],
  [244, 'University of Newcastle (Australia)', "AU", "newcastle-au"],
  [245, 'University of Freiburg', "DE", "freiburg"],
  [246, 'Université Paris 1 Panthéon-Sorbonne', "FR", "paris-1-pantheon-sorbonne"],
  [246, 'University of Surrey', "UK", "surrey"],
  [248, 'Université Libre de Bruxelles', "BE", "libre-bruxelles"],
  [249, 'University of Calgary', "CA", "calgary"],
  [250, 'Technische Universität Darmstadt', "DE", "technische-darmstadt"],

];

const TEST_REQUIRED_US = new Set(["princeton", "brown", "georgia", "purdue", "texas-austin", "dartmouth", "georgetown", "cmu"]);
const UC = new Set(["ucla", "ucsd", "california-davis", "ucsb"]);
const NEED_BLIND = new Set(["princeton"]);
const US_PRIVATE = new Set(["princeton", "columbia", "northwestern", "cmu", "nyu", "brown", "duke", "bu", "rice", "usc", "washu", "emory", "georgetown"]);

const tier = (rank: number) => (rank <= 50 ? 0 : rank <= 100 ? 1 : rank <= 175 ? 2 : 3);
const pick = <T,>(rank: number, xs: [T, T, T, T]) => xs[tier(rank)];

const anglo = (ielts: number, toefl: number) => english("required", ielts, toefl);
const localLang = (lang: [string, string], level = "B2") =>
  language(
    `Большинство программ бакалавриата на ${lang[0]} языке (уровень ${level}+). Есть программы на английском: смотри список на сайте вуза.`,
    `Most bachelor's programmes are taught in ${lang[1]} (${level}+). Some are in English: check the university's list.`,
  );
const LANG: Record<string, [string, string]> = {
  DE: ["немецком", "German"], AT: ["немецком", "German"], FR: ["французском", "French"], IT: ["итальянском", "Italian"],
  ES: ["испанском", "Spanish"], PT: ["португальском", "Portuguese"], BR: ["португальском", "Portuguese"], MX: ["испанском", "Spanish"],
  AR: ["испанском", "Spanish"], CL: ["испанском", "Spanish"], CO: ["испанском", "Spanish"], RU: ["русском", "Russian"],
  JP: ["японском", "Japanese"], KR: ["корейском", "Korean"], CN: ["китайском", "Chinese"], TW: ["китайском", "Chinese"],
  TH: ["тайском", "Thai"], ID: ["индонезийском", "Indonesian"], SA: ["арабском", "Arabic"], IL: ["иврите", "Hebrew"],
};
const officialSearch = (name: string) => `https://www.google.com/search?q=${encodeURIComponent(`${name} undergraduate admissions international`)}`;

function generate([rank, name, country, id]: Row): University {
  const base = { id, name, country, qsRank: rank, qsYear: QS_YEAR, officialUrl: officialSearch(name), verifiedAt: null };
  const gpa = pick(rank, [93, 90, 87, 85]);
  switch (country) {
    case "US": {
      const sat = pick(rank, [1520, 1480, 1420, 1380]);
      const act = pick(rank, [34, 33, 31, 30]);
      const testImp: Requirement["importance"] = UC.has(id) ? "not_used" : TEST_REQUIRED_US.has(id) ? "required" : "optional";
      const tests = UC.has(id)
        ? { ...usTests("not_used", sat, act), note: { ru: "Калифорнийский университет: SAT/ACT не учитываются.", en: "University of California: SAT/ACT not considered." } }
        : usTests(testImp, sat, act);
      return {
        ...base, system: UC.has(id) ? "own" : "common_app",
        aidForInternationals: NEED_BLIND.has(id) ? "need_blind" : US_PRIVATE.has(id) ? "need_aware" : "limited",
        deadlines: UC.has(id) ? [d("regular", 11, 30)] : [d("early", 11, 1), d("regular", 1, 5)],
        requirements: [
          tests,
          grades(Math.max(gpa, 90), "Сильные оценки с 9 класса до выпускного и сложные предметы.", "Strong grades from grade 9 to your final year and a rigorous curriculum."),
          UC.has(id) ? essays("4 эссе Personal Insight Questions.", "4 Personal Insight Questions.") : essays("Эссе Common App + дополнительные эссе вуза.", "Common App essay + supplemental essays."),
          ...(UC.has(id) ? [] : [recs(2)]),
          anglo(pick(rank, [7, 7, 6.5, 6.5]), pick(rank, [100, 100, 90, 80])),
          activities(rank <= 100 ? "national" : "city"),
        ],
      };
    }
    case "UK":
      return {
        ...base, system: "ucas", aidForInternationals: "limited", deadlines: [d("ucas", 1, 14)],
        requirements: [
          grades(gpa, "Аттестат + часто год Foundation или A-level/IB с высокими баллами.", "School certificate, often plus Foundation year or strong A-levels/IB."),
          essays("Personal statement в UCAS: 3 вопроса, до 4000 символов.", "UCAS personal statement: 3 questions, up to 4,000 characters."),
          ucasReference,
          anglo(pick(rank, [7, 6.5, 6.5, 6.5]), pick(rank, [100, 92, 90, 88])),
        ],
      };
    case "CA":
      return {
        ...base, system: "own", aidForInternationals: "limited", deadlines: [d("regular", 1, 15)],
        requirements: [
          grades(gpa, "Высокий средний балл по профильным предметам за два последних класса.", "High average in the required subjects over your last two grades."),
          essays("Для части программ: дополнительный профиль или короткие эссе.", "Some programmes ask for a supplementary profile or short essays."),
          anglo(6.5, 90),
          activities("city"),
        ],
      };
    case "AU": case "NZ":
      return {
        ...base, system: "own", aidForInternationals: "limited", deadlines: [d("regular", 11, 30)],
        requirements: [
          grades(gpa - 3, "Аттестат + часто Foundation-год для выпускников 11-летней школы.", "School certificate, often with a Foundation year."),
          anglo(6.5, 79),
        ],
      };
    case "HK": case "SG":
      return {
        ...base, system: "own", aidForInternationals: "limited", deadlines: [d("regular", 1, 31)],
        requirements: [
          grades(gpa, "Сильный аттестат; часто смотрят SAT/AP/A-level для иностранцев.", "Strong school results; SAT/AP/A-levels often considered."),
          usTests("recommended", pick(rank, [1450, 1400, 1350, 1300]), pick(rank, [32, 31, 29, 28])),
          anglo(6.5, 80),
          interview("recommended"),
        ],
      };
    case "NL": case "BE": case "SE": case "DK": case "FI": case "NO": case "IE": case "CH":
      return {
        ...base, system: "own", aidForInternationals: "limited", deadlines: [d("regular", country === "SE" ? 1 : country === "NL" ? 5 : 4, country === "NL" ? 1 : 15)],
        requirements: [
          grades(gpa, "Аттестат, признаваемый в стране; для некоторых нужен 1 курс вуза дома.", "Certificate recognised in the country; some require a year of university first."),
          anglo(6.5, 90),
          ...(country === "CH" ? [localLang(["немецком или французском", "German or French"])] : []),
          ...(country === "NL" ? [essays("Мотивационное письмо для программ с отбором.", "Motivation letter for selective programmes.")] : []),
        ],
      };
    default: {
      const lang = LANG[country];
      return {
        ...base, system: "own", aidForInternationals: "limited",
        deadlines: [d("regular", ["JP", "KR"].includes(country) ? 11 : ["CN", "TW"].includes(country) ? 3 : 4, country === "CN" ? 31 : 30)],
        requirements: [
          grades(gpa - 2, "Аттестат и оценки по профильным предметам.", "School certificate and grades in key subjects."),
          ...(lang ? [localLang(lang, ["JP", "KR", "CN", "TW"].includes(country) ? "HSK 4 / JLPT N2 / TOPIK 4" : "B2")] : []),
          english(lang ? "recommended" : "required", 6, 80),
          ...(["CN", "KR", "JP", "IN", "RU", "KZ", "TW"].includes(country) ? [admissionTest("Вступительные испытания или собеседование для иностранцев.", "Entrance exams or an interview for international applicants.")] : []),
        ],
      };
    }
  }
}

const withUz = (u: University): University => ({
  ...u,
  requirements: u.requirements.map((r) => ({ ...r, note: { ...r.note, uz: r.note.uz ?? noteUz(r.note.en) } })),
});
export const universities: University[] = [...core, ...ROWS.map(generate)].map(withUz).sort((a, b) => a.qsRank - b.qsRank);

export const universityById = (id: string) => universities.find((u) => u.id === id);
