import type { Locale } from "./types";

/** The landing page has its own address in each language. */
export const landingPath = (l: Locale) => (l === "ru" ? "/" : `/${l}`);
export const landingLocale = (path: string): Locale | null => (path === "/en" ? "en" : path === "/uz" ? "uz" : null);
