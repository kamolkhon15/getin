import type { Metadata } from "next";
import { SITE_NAME } from "./site";

const LANGS = { ru: "ru_RU", en: "en_US", uz: "uz_UZ" } as const;

interface PageMeta { title: string; description: string; path: string; image?: { url: string; alt: string; width?: number; height?: number }; lang?: keyof typeof LANGS; absolute?: boolean; languages?: Record<string, string> }

/** Title, description, canonical address and link preview for a page that search engines should show. */
export function publicPage({ title, description, path, image, lang = "ru", absolute = false, languages }: PageMeta): Metadata {
  const img = image ?? { url: `/og/${lang}.png`, alt: title, width: 1200, height: 630 };
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path, ...(languages ? { languages } : {}) },
    openGraph: { type: "website", siteName: SITE_NAME, title, description, url: path, locale: LANGS[lang], images: [img] },
    twitter: { card: "summary_large_image", title, description, images: [img.url] },
  };
}

/** Personal pages (plan, tasks, essays): nothing to find there, so they stay out of search results. */
export const privatePage = (title: string): Metadata => ({ title, robots: { index: false, follow: true } });

/** The landing page in every language, for hreflang. */
export const LANDING_LANGUAGES = { ru: "/", en: "/en", uz: "/uz", "x-default": "/" };

export const LANDING_META = {
  ru: {
    title: "Getin: поступление в топ-вузы мира, план и дорожная карта",
    description: "Бесплатный план поступления за границу для школьников 8–11 класса: 250 вузов QS 2027, требования, SAT и IELTS, дедлайны, эссе и ИИ-ментор.",
  },
  en: {
    title: "Getin: your roadmap to a top university",
    description: "A free admissions plan for high-school students: 250 QS 2027 universities, requirements, SAT and IELTS targets, deadlines, essays and an AI mentor.",
  },
  uz: {
    title: "Getin: dunyoning top universitetlariga kirish rejasi",
    description: "8–11-sinf oʻquvchilari uchun chet elda oʻqishga bepul reja: QS 2027 boʻyicha 250 ta universitet, talablar, SAT va IELTS, muddatlar, esse va AI mentor.",
  },
} as const;
