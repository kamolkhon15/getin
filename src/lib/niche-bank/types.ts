/** [ru, en, uz] */
export type T3 = [string, string, string];

/** One idea: a question from a field (f) asked of something the student has close by (w). t: the narrower topics it fits. */
export interface Core { f: string; w: string; t: string[]; title: T3; hook: T3; s1: T3; s2: T3 }
