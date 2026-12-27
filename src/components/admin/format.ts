import { pluralRu } from "@/lib/lang";

const TZ = "Asia/Tashkent";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
export const time = (at: string) => new Date(at).toLocaleTimeString("ru-RU", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
/** "2027-01-05" -> "5 янв." */
export const shortDay = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("ru-RU", { timeZone: "UTC", day: "numeric", month: "short" });
export const fullDate = (at: string) => new Date(at).toLocaleDateString("ru-RU", { timeZone: TZ, day: "numeric", month: "long", year: "numeric" });
export const num = (n: number) => n.toLocaleString("ru-RU");
export const percent = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "–");
export const students = (n: number) => `${num(n)} ${pluralRu(n, "ученик", "ученика", "учеников")}`;

/** "5 минут назад", "сегодня в 14:20", "вчера в 9:00", "5 янв." */
export function ago(at: string) {
  const d = new Date(at);
  const min = Math.floor((Date.now() - d.getTime()) / 60_000);
  if (min < 1) return "только что";
  if (min < 60) return `${min} ${pluralRu(min, "минуту", "минуты", "минут")} назад`;
  const day = dayKey(d);
  if (day === dayKey(new Date())) return `сегодня в ${time(at)}`;
  if (day === dayKey(new Date(Date.now() - 864e5))) return `вчера в ${time(at)}`;
  return shortDay(day);
}
