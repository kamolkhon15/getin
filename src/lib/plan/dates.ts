/** Calendar dates as YYYY-MM-DD strings: they compare and sort as plain text. */
export const addDays = (date: string, n: number) => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Whole days from `a` to `b`. */
export const daysBetween = (a: string, b: string) => Math.round((new Date(`${b}T12:00:00`).getTime() - new Date(`${a}T12:00:00`).getTime()) / 864e5);
/** 0 = Monday ... 6 = Sunday. */
export const weekday = (date: string) => (new Date(`${date}T12:00:00`).getDay() + 6) % 7;
export const mondayOf = (date: string) => addDays(date, -weekday(date));
export const maxD = (...d: string[]) => d.reduce((a, b) => (a > b ? a : b));
export const minD = (...d: string[]) => d.reduce((a, b) => (a < b ? a : b));
