import type { Section } from "./sections";

/** What the server sends to the owner's page /admin. */

/** Periods the owner can look at, in days. */
export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];

/** Seen in the last 7 days, 8 to 30 days ago, or longer ago. */
export type Status = "active" | "quiet" | "gone";

export interface UserRow {
  id: string; name: string; email: string; google: boolean; created_at: string; seen_at: string;
  status: Status;
  country: string; grade: string; major: string; locale: string;
  /** Country and field are chosen. */
  profile: boolean;
  targets: number; tasks: number; essays: number; messages: number; ideas: number;
  /** Different days with any activity since sign-up. */
  days: number;
  /** Sections by how many days they were opened on, most used first. */
  sections: Section[];
}

export interface Measure { now: number; before: number }
export interface DayPoint { day: string; active: number; signups: number; guests: number; messages: number }
export interface FeedItem { kind: "signup" | "visit" | "mentor" | "ideas" | "feedback"; at: string; what: string | null; n: number; userId: string | null; who: string | null }
export interface Share { name: string; n: number }
export type Step = "signup" | "profile" | "targets" | "tasks" | "returned";

export interface OverviewData {
  period: Period;
  /** Accounts in total. */
  users: number;
  measures: Record<"active" | "signups" | "guests" | "messages", Measure>;
  /** Oldest first. */
  days: DayPoint[];
  /** Students who signed up in the period: how many reached each step and all the ones before it. */
  funnel: { step: Step; n: number }[];
  /** `of`: accounts old enough to tell. */
  back: { nextDay: { n: number; of: number }; later: { n: number; of: number } };
  /** Sign-up weeks, newest first. `back[k]`: how many were active k weeks later; weeks that have not ended are missing or partial. */
  cohorts: { week: string; size: number; back: number[] }[];
  sections: { section: Section; users: number; guestOpens: number }[];
  splits: Record<"country" | "grade" | "major" | "locale" | "unis", Share[]>;
  ai: { days: { day: string; value: number }[]; mentorToday: number; otherToday: number; full: number; mentorLimit: number; otherLimit: number; provider: string | null };
  feedbackNew: number;
  feed: FeedItem[];
  /** Most recently seen first, at most 1000. */
  list: UserRow[];
}

export interface ActivityDay { day: string; visits: { section: Section; opens: number; last_at: string }[]; messages: number }
export interface UserDetail {
  user: UserRow; unis: string[];
  /** Last 90 days with details, newest first. */
  days: ActivityDay[];
  today: string;
  /** Every day with activity, sign-up day first, YYYY-MM-DD. */
  active: string[];
}

export const FEEDBACK_STATUS = ["new", "doing", "done"] as const;
export type FeedbackStatus = (typeof FEEDBACK_STATUS)[number];
export interface FeedbackItem { id: string; status: FeedbackStatus; kind: "idea" | "bug" | "review"; mood: number | null; message: string; contact: string | null; page: string | null; locale: string | null; created_at: string; user_id: string | null; email: string | null }
