import type { MetadataRoute } from "next";
import { universities } from "@/data/universities";
import { LEGAL_DOCS } from "@/lib/legal";
import { HAS_PHOTO, photo } from "@/lib/photos";
import { LANDING_LANGUAGES } from "@/lib/seo";
import { abs } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(Object.entries(LANDING_LANGUAGES).map(([l, p]) => [l, abs(p)]));
  return [
    ...["/", "/en", "/uz"].map((p) => ({ url: abs(p), priority: 1, alternates: { languages } })),
    { url: abs("/universities"), priority: 0.9 },
    { url: abs("/events"), priority: 0.8, changeFrequency: "daily" as const },
    ...universities.map((u) => ({ url: abs(`/universities/${u.id}`), priority: 0.7, ...(HAS_PHOTO.has(u.id) ? { images: [abs(photo(u.id))] } : {}) })),
    ...Object.keys(LEGAL_DOCS).map((d) => ({ url: abs(`/legal/${d}`), priority: 0.2 })),
  ];
}
