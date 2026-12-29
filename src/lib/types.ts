import type { Txt } from "./lang";
export type Locale = "ru" | "en" | "uz";

export type TestType =
  | "SAT"
  | "ACT"
  | "IELTS"
  | "TOEFL"
  | "DUOLINGO"
  | "AP"
  | "IB"
  | "A_LEVEL";

export type Curriculum = "national" | "ib" | "a_level" | "ap";

export type ActivityLevel = "school" | "city" | "national" | "international";

export interface TestScore {
  type: TestType;
  score: number | null; // null = planned, not taken yet
  plannedDate?: string; // YYYY-MM
}

export interface Activity {
  id: string;
  title: string;
  category: "research" | "leadership" | "volunteering" | "olympiad" | "sport" | "arts" | "work" | "other";
  level: ActivityLevel;
  hoursPerWeek: number;
}

export interface StudentProfile {
  name: string;
  /** ISO code of the home country, picked from data/world.ts. */
  country: string;
  grade: number; // 8..12
  graduationYear: number;
  curriculum: Curriculum;
  gpa: number | null; // normalised 0..100
  nativeEnglish: boolean;
  tests: TestScore[];
  activities: Activity[];
  awards: { id: string; title: string; level: ActivityLevel }[];
  /** Id from MAJORS in lib/fields.ts (old profiles may still hold unrecognised free text). */
  major: string;
  /** Up to two more field ids, optional: never "undecided" and never the main one. */
  extraMajors?: string[];
  /** Best matches of the field test (ids from MAJORS). Used only while major is still "undecided". */
  testMajors?: string[];
  needsFinancialAid: boolean;
  hoursPerWeek: number; // time available for preparation
  focus?: string[]; // what the student finds hardest right now (asked in onboarding)
  targets: { universityId: string; tier: "dream" | "target" | "safety" }[];
}

export type RequirementKind =
  | "standardized_test"
  | "english_test"
  | "grades"
  | "essays"
  | "recommendations"
  | "interview"
  | "admission_test"
  | "extracurricular"
  | "language_other";

export type Importance = "required" | "recommended" | "optional" | "not_used";

/** A machine-checkable rule. A requirement passes when any option passes. */
export interface ScoreOption {
  test: TestType;
  min?: number; // hard minimum
  competitive?: number; // middle of admitted students / strong level
}

export interface Requirement {
  id: string;
  kind: RequirementKind;
  importance: Importance;
  options?: ScoreOption[];
  minGpa?: number;
  competitiveGpa?: number;
  minActivityLevel?: ActivityLevel;
  note: Txt;
}

export interface Deadline {
  type: "early" | "regular" | "ucas";
  month: number; // 1..12
  day: number;
}

export interface University {
  id: string;
  name: string;
  country: string;
  qsRank: number;
  qsYear: number;
  system: "common_app" | "ucas" | "own";
  acceptanceRate?: number;
  aidForInternationals: "need_blind" | "need_aware" | "limited";
  officialUrl: string;
  /** null = data not yet verified against the official site */
  verifiedAt: string | null;
  deadlines: Deadline[];
  requirements: Requirement[];
}

export type GapStatus = "met" | "partial" | "missing" | "todo" | "not_applicable";

export interface GapItem {
  universityId: string;
  requirement: Requirement;
  status: GapStatus;
  current?: string;
  target?: string;
  weight: number;
}

export interface RoadmapStep {
  id: string;
  title: Record<Locale, string>;
  dueMonth: string; // YYYY-MM
  phase: string; // e.g. "2027-H1"
  kind: RequirementKind | "application";
  priority: "high" | "medium" | "low";
  sources: string[]; // university ids
}

// ---------- niche / passion project ----------

export type ProjectType = "research" | "product" | "social" | "creative" | "startup";

export interface NicheIdea {
  id: string;
  title: string;
  type: ProjectType;
  /** One-line "spike": what admissions officers will remember. */
  hook: string;
  /** Why it fits this student. */
  why: string;
  /** How it connects to the target universities / major. */
  uniFit: string;
  /** Why another applicant could not repeat it. Ideas saved before December 2026 have none. */
  edge?: string;
  /** Which question of the idea bank it is; the AI's own ideas have none. */
  key?: string;
  firstSteps: string[];
  /** Measurable result after ~3 months. */
  outcome: string;
  difficulty: 1 | 2 | 3;
  weeks: number;
  skills: string[];
}

export interface Milestone {
  id: string;
  week: number;
  title: string;
  tasks: { id: string; title: string; minutes: number }[];
}

export interface NicheState {
  answers: Record<string, string | string[]>;
  ideas: NicheIdea[];
  chosen: NicheIdea | null;
  milestones: Milestone[];
  doneTasks: string[];
  log: { date: string; text: string }[];
  startedAt: string | null;
  source: "ai" | "local";
  /** Titles and bank keys already shown, so "other ideas" never repeats one. */
  seen?: string[];
}

/** The last change of the field of study: shown to the student, told to the mentor, and enough to take it back. */
export interface FieldChange {
  /** Time of the change, also the key of the project that was put away with it. */
  at: string;
  date: string; // YYYY-MM-DD
  from: string;
  fromAlso: string[];
  to: string;
  added: string[];
  dropped: StudentProfile["targets"];
  /** Title of the project that was put away. */
  project?: string;
  /** The student closed the note about it. */
  hidden?: boolean;
}

/** A project that was put away, with the field it belonged to. */
export interface PastNiche { at: string; date: string; major: string; niche: NicheState }

// ---------- essays ----------

export type MarkCat = "spelling" | "grammar" | "punctuation" | "style" | "cliche" | "vague" | "logic";
/** One highlighted place in the essay. `quote` is an exact excerpt; `before` (text right before it) tells repeats apart. */
export interface EssayMark {
  id: string;
  cat: MarkCat;
  quote: string;
  before?: string;
  /** Ready correction, only for language mistakes: ideas and style stay the student's own work. */
  fix?: string;
  why: string;
}

/** Why a sentence sounds machine-written. */
export type AiReason = "contrast" | "words" | "connector" | "aphorism" | "triad" | "pattern";
/** Likelihood that the text sounds AI-written: a hint with suspicious passages, never a verdict. */
export interface AiCheck {
  at: string;
  level: "low" | "mid" | "high" | "unknown";
  /** Why there is no estimate. */
  why?: "language" | "short";
  value: number; // 0..100
  passages: { quote: string; reasons: AiReason[]; note?: string }[];
  /** First guess: the network on the server has not answered yet. */
  early?: boolean;
}

export interface EssayReview {
  at: string;
  source: "ai" | "local";
  score: number; // 0..100
  scores: { key: string; label: string; value: number; note: string }[];
  strengths: string[];
  fixes: { issue: string; how: string; quote?: string }[];
  rewrite?: { before: string; after: string };
  questions: string[];
  verdict: string;
  /** Added later, so older saved reviews don't have them. */
  marks?: EssayMark[];
  ideas?: { title: string; text: string }[];
  ai?: AiCheck;
  /** What an AI review was made from: the same text gets the same score. */
  of?: { key: string; locale: Locale };
}

export interface EssayDoc {
  id: string;
  kind: "common_app" | "ucas" | "supplement" | "other";
  prompt: string;
  text: string;
  limit: number; // words for Common App, characters for UCAS
  updatedAt: string;
  review?: EssayReview;
  /** The topic idea this essay grew from. */
  idea?: string;
  history: { at: string; words: number; score: number }[];
}
