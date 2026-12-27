import type { Section } from "./sections";

/** What the server sends to the owner's page /admin. */
export interface UserRow {
  id: string; name: string; email: string; google: boolean; created_at: string; seen_at: string;
  country: string; grade: string; major: string; targets: number; essays: number; messages: number; ideas: number;
  /** Section -> on how many of the last 30 days it was opened. */
  sections: Partial<Record<Section, number>>;
}
export interface FeedItem { kind: "signup" | "visit" | "mentor" | "ideas" | "feedback"; at: string; what: string | null; n: number; userId: string | null; who: string | null }
export interface OverviewData {
  totals: { users: number; newToday: number; newWeek: number; newPrevWeek: number; activeToday: number; activeWeek: number; guestsToday: number; guestsWeek: number; feedback: number };
  /** The last 30 days, oldest first. */
  days: { day: string; signups: number; active: number }[];
  sections: { section: Section; users: number; opens: number; guestOpens: number }[];
  feed: FeedItem[];
  /** Most recently seen first. */
  users: UserRow[];
}
export interface ActivityDay { day: string; visits: { section: Section; opens: number; last_at: string }[]; messages: number }
export interface UserDetail { user: UserRow; unis: string[]; days: ActivityDay[] }
export interface FeedbackItem { id: string; kind: "idea" | "bug" | "review"; mood: number | null; message: string; contact: string | null; page: string | null; locale: string | null; created_at: string; email: string | null }
