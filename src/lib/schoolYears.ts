import type { StudentProfile } from "./types";

/**
 * How many grades school has. The student's own answer (profile.finalGrade) always wins; the country only suggests one,
 * because schools inside a country differ (NIS in Kazakhstan, IB and A-level schools, German states).
 *
 * Source of the lists: UNESCO UIS, years of primary + secondary school, 2025 (World Bank SE.PRM.DURS + SE.SEC.DURS), read in December 2026.
 * Where that count includes a preparatory year that has no grade number (Denmark, Romania, Bhutan, Australia...), the number of the last grade is used.
 * Every country that is not listed: 12.
 */
export const FINAL_GRADES = [11, 12, 13] as const;

const ELEVEN = new Set("UZ KZ RU TJ BY AZ BB CO CR SV GY JM KP NI PE VE".split(" "));
const THIRTEEN = new Set("GB NZ DE IT SM VA NO IS CZ SK SI LU MT BA ME MK BN LK FJ KI WS SB TO TV VU MU SC ZW UG TZ TN MR SN CI BJ BF BI CM CF TD CG GN NE TG HT".split(" "));

/** Year in which the current school year ends. From August on it is the next one. */
export const schoolYearEnd = (date = new Date()) => date.getFullYear() + (date.getMonth() >= 7 ? 1 : 0);

/** The usual last grade and graduation year for a student who is in `grade` now. */
function usual(country: string, grade: number, date?: Date): { final: number; year?: number } {
  const end = schoolYearEnd(date);
  const eleventh = end + 11 - grade; // when this student finishes grade 11
  // Kyrgyzstan: the classes of 2027 and 2028 are the last with 11 grades. The next one jumps over a grade and finishes the 12th in 2029.
  if (country === "KG") return eleventh <= 2028 ? { final: 11 } : eleventh === 2029 ? { final: 12, year: 2029 } : { final: 12 };
  // Ukraine: whoever started school in 2018 or later studies for 12 years, first graduation in 2030.
  if (country === "UA") return { final: end - grade >= 2018 ? 12 : 11 };
  return { final: ELEVEN.has(country) ? 11 : THIRTEEN.has(country) ? 13 : 12 };
}

export const usualFinalGrade = (country: string, grade: number, date?: Date) => Math.max(grade, usual(country, grade, date).final);

/** The student's last grade: their answer, or the usual one of the country. */
export const finalGradeOf = (p: Pick<StudentProfile, "country" | "grade" | "finalGrade">, date?: Date) => Math.max(p.grade, p.finalGrade ?? usualFinalGrade(p.country, p.grade, date));

/** Graduation year that follows from the grades. */
export function gradYearOf(p: Pick<StudentProfile, "country" | "grade" | "finalGrade">, date?: Date) {
  const u = usual(p.country, p.grade, date);
  const final = finalGradeOf(p, date);
  return final === u.final && u.year ? u.year : schoolYearEnd(date) + final - p.grade;
}

export const inFinalGrade = (p: Pick<StudentProfile, "country" | "grade" | "finalGrade">) => p.grade >= finalGradeOf(p);

/** One line for the AI, so that it never plans a grade the student does not have. */
export const gradeFacts = (p: StudentProfile) =>
  `grade ${p.grade}, the last grade at their school is ${finalGradeOf(p)}${p.finalGrade ? "" : " (usual for the country, not confirmed by the student)"}, finishes school in ${p.graduationYear}`;
