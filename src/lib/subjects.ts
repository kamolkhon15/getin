import { universities } from "@/data/universities";
import { QS_SUBJECT_RANKS, QS_SUBJECTS } from "@/data/qsSubjects";
import { sameCountry } from "./countries";
import { analyse, readiness, requirementOf } from "./engine";
import { majorsOf } from "./fields";
import type { Locale, StudentProfile, University } from "./types";

/** Universities ordered by the QS subject tables of the student's fields, and a starter list picked from that order. */
export type SubjectId = (typeof QS_SUBJECTS)[number]["id"];
type Fields = Pick<StudentProfile, "major" | "extraMajors"> | null | undefined;

/** QS has 41 subjects for our 62 fields: a field without its own table uses the subject it is taught under. */
const SUBJECT_OF: Record<string, SubjectId> = {
  cs: "cs", ai: "data", data: "data", cyber: "cs", games: "cs",
  mech: "mech", ee: "ee", robotics: "mech", civil: "civil", chemeng: "chemeng", aero: "mech", biomedeng: "eng", industrial: "mech",
  maths: "math", stats: "stats", actuarial: "stats", physics: "physics", astro: "physics",
  biology: "bio", chemistry: "chem", biotech: "bio", neuro: "bio", biomed: "bio",
  medicine: "med", dentistry: "dent", pharmacy: "pharm", nursing: "nurs", publichealth: "med", vet: "vet",
  economics: "econ", econometrics: "econ", finance: "fin", business: "biz", marketing: "mkt", accounting: "fin", entrepreneurship: "biz", tourism: "hosp",
  law: "law", politics: "pol", ir: "pol", ppe: "pol", publicpolicy: "policy", sociology: "soc",
  psychology: "psy", education: "edu", environment: "env", geography: "geog", geology: "geol", agriculture: "agri",
  architecture: "arch", designer: "art", fashion: "art", fineart: "art", film: "art", music: "perf", theatre: "perf",
  journalism: "media", history: "hist", literature: "lit", languages: "lang", linguistics: "ling", philosophy: "phil",
};

const column = new Map<SubjectId, number>(QS_SUBJECTS.map((s, i) => [s.id, i]));
const rows = new Map(Object.entries(QS_SUBJECT_RANKS).map(([id, row]) => [id, row.split(",")]));
const first = (place: string) => Number(place.match(/\d+/)?.[0]);

export const subjectName = (s: SubjectId, l: Locale) => QS_SUBJECTS[column.get(s)!].label[l];
/** "3", "=30" or "101-150" as QS prints it; undefined when QS does not list the university in this subject. */
export const subjectPlace = (uniId: string, s: SubjectId) => rows.get(uniId)?.[column.get(s)!] || undefined;

/** Subjects behind the student's fields, main one first, without repeats. */
export const subjectsOf = (p: Fields): SubjectId[] => [...new Set(majorsOf(p).map((m) => SUBJECT_OF[m.id]).filter(Boolean))];

/** Below every place in the table, so unlisted universities come after the listed ones. */
const unlisted = new Map<SubjectId, number>(QS_SUBJECTS.map((s) => [s.id, 1.5 * Math.max(...universities.map((u) => first(subjectPlace(u.id, s.id) ?? "1")))]));

/**
 * Lower is better. The geometric mean of the places, the main field counts twice:
 * a university has to be good in all chosen fields, and #1 against #10 matters more than #101 against #110.
 */
function fieldScore(uniId: string, subjects: SubjectId[]) {
  let sum = 0;
  let weight = 0;
  subjects.forEach((s, i) => {
    const w = i === 0 ? 2 : 1;
    const place = subjectPlace(uniId, s);
    sum += w * Math.log(place ? first(place) : unlisted.get(s)!);
    weight += w;
  });
  return sum / weight;
}

/** Best in the chosen subjects first; ties and unlisted ones by the overall QS place. */
export function sortBySubjects(list: University[], subjects: SubjectId[]): University[] {
  if (!subjects.length) return list;
  const score = new Map(list.map((u) => [u.id, fieldScore(u.id, subjects)]));
  return [...list].sort((a, b) => score.get(a.id)! - score.get(b.id)! || a.qsRank - b.qsRank);
}

// ---------- starter list ----------

export type Tier = StudentProfile["targets"][number]["tier"];
export const TIERS: Tier[] = ["dream", "target", "safety"];

/** Degrees that in the US and Canada start only after a bachelor's. */
const AFTER_BACHELOR = new Set(["medicine", "dentistry", "vet", "law"]);
/** Taught in the local language almost everywhere, because the graduate works with patients or courts. */
const LOCAL_LANGUAGE = new Set(["medicine", "dentistry", "vet", "nursing", "law"]);
const ENGLISH_SPEAKING = new Set(["UK", "IE", "US", "CA", "AU", "NZ", "SG", "HK", "ZA"]);
export const afterBachelor = (p: Fields) => { const m = majorsOf(p)[0]; return m && AFTER_BACHELOR.has(m.id) ? m : undefined; };

/** Strongest universities where this field can be started straight after school. */
export function bestFor(p: Fields, n: number) {
  const closed = afterBachelor(p) ? ["US", "CA"] : [];
  return sortBySubjects(universities, subjectsOf(p)).filter((u) => !closed.includes(u.country)).slice(0, n);
}

/** Rough level: the overall QS place, shifted by the grades and test scores the student has entered. */
export function tierFor(p: StudentProfile, u: University): Tier {
  const base = u.qsRank <= 50 ? 0 : u.qsRank <= 130 ? 1 : 2;
  const known = analyse(p, u).filter((i) => i.current && ["grades", "standardized_test", "english_test"].includes(i.requirement.kind));
  if (!known.length) return TIERS[base];
  const fit = readiness(known);
  if (fit < 50) return TIERS[Math.max(0, base - 1)];
  if (fit >= 90 && base === 0 && u.qsRank > 25) return "target";
  return TIERS[base];
}

/** Up to two universities per level: strong in the student's fields, open to school leavers, in English or at home, at most two per country. */
export function suggestUnis(p: StudentProfile): { uni: University; tier: Tier }[] {
  const subjects = subjectsOf(p);
  if (!subjects.length) return [];
  const main = majorsOf(p)[0].id;
  const chosen = new Set(p.targets.map((x) => x.universityId));
  const closed = afterBachelor(p) ? ["US", "CA"] : [];
  const byCountry = new Map<string, number>();
  const count = { dream: 0, target: 0, safety: 0 };
  const out: { uni: University; tier: Tier }[] = [];
  for (const u of sortBySubjects(universities, subjects)) {
    // Far down the table a university is often listed for research only, without the degree itself.
    if (chosen.has(u.id) || first(subjectPlace(u.id, subjects[0]) ?? "9999") > 300 || closed.includes(u.country)) continue;
    if (!sameCountry(p.country, u.country)) {
      if (requirementOf(u, "language_other")?.importance === "required") continue;
      if (LOCAL_LANGUAGE.has(main) && !ENGLISH_SPEAKING.has(u.country)) continue;
      // The IITs admit through India's own entrance exam, so they are nobody's safety abroad.
      if (u.country === "IN") continue;
    }
    const tier = tierFor(p, u);
    if (count[tier] >= 2 || (byCountry.get(u.country) ?? 0) >= 2) continue;
    count[tier]++;
    byCountry.set(u.country, (byCountry.get(u.country) ?? 0) + 1);
    out.push({ uni: u, tier });
  }
  return out.sort((a, b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier));
}
