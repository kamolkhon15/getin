import { UNI_EXTRA } from "@/data/uniExtra";

/** Photos live in public/photos. The artifact build serves them from a relative folder. */
const BASE = process.env.NEXT_PUBLIC_PHOTO_BASE ?? "/photos/";
export const photo = (name: string) => `${BASE}${name}.webp`;

/** The original hand-picked set (Unsplash, free licence). Used for the landing carousel. */
export const FEATURED_PHOTOS = new Set([
  "mit", "imperial", "stanford", "oxford", "harvard", "cambridge", "caltech", "eth", "ucl", "nus", "hku", "ntu", "pku", "tsinghua",
  "upenn", "cornell", "yale", "cuhk", "unsw", "jhu", "berkeley", "epfl", "melbourne", "uchicago", "tum",
]);

/**
 * Universities that have their own campus photo: the featured set plus Wikimedia Commons photos
 * (free licences, credited on the university page). The rest get a generated cover.
 */
export const HAS_PHOTO = new Set([...FEATURED_PHOTOS, ...Object.keys(UNI_EXTRA).filter((id) => UNI_EXTRA[id].ph)]);

/** Credit line for a Commons photo, or null for the featured Unsplash set. */
export const photoCredit = (id: string) => UNI_EXTRA[id]?.ph ?? null;
