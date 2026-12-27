/** Sections of the site that visits are counted for, with the names the owner sees on /admin. */
export const SECTIONS = {
  home: "Главная", login: "Вход", onboarding: "Анкета", dashboard: "Обзор", tasks: "Задачи", mentor: "Ментор", niche: "Ниша", essay: "Эссе",
  events: "События", roadmap: "Карта", progress: "Прогресс", universities: "Вузы", compare: "Сравнение", settings: "Настройки",
} as const;
export type Section = keyof typeof SECTIONS;
export const isSection = (v: unknown): v is Section => typeof v === "string" && Object.hasOwn(SECTIONS, v);

/** "/universities/mit" -> "universities". Null for pages that are not counted (documents, the owner's page). */
export function sectionOf(path: string): Section | null {
  const first = path.split("/")[1] ?? "";
  if (first === "" || first === "en" || first === "uz") return "home";
  return first !== "home" && isSection(first) ? first : null;
}
