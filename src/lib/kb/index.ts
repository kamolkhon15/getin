import { TESTS } from "./tests";
import { US } from "./us";
import { ESSAYS } from "./essays";
import { AID } from "./aid";
import { WORLD } from "./world";
import { STRATEGY } from "./strategy";
import { UNIS } from "./unis";
import { EN } from "./en";
import { UZ } from "./uz";
import type { Locale } from "../types";
import { cardText, searchKb, type KbCard } from "./search";

/** Getin's admissions knowledge base: ~70 advice cards in Russian, reviewed December 2026. */
export const KB: KbCard[] = [...TESTS, ...US, ...ESSAYS, ...AID, ...WORLD, ...STRATEGY, ...UNIS];
export const KB_REVIEWED = "декабрь 2026";

export const findCards = (query: string, k = 4) => searchKb(KB, query, k, (c) => [EN[c.id], UZ[c.id]].flatMap((t) => (t ? [t.title, t.text] : [])));
/** The whole base as one text block (for models with a big context, e.g. Claude). */
export const kbFullText = () => KB.map(cardText).join("\n\n");
export { cardText, type KbCard };

/** Card translations by id. A card without one is shown in Russian. */
const LOCAL: Partial<Record<Locale, Record<string, { title: string; text: string }>>> = { en: EN, uz: UZ };
export const localCard = (c: KbCard, l: Locale) => LOCAL[l]?.[c.id] ?? { title: c.title, text: c.text };
export const hasLocal = (c: KbCard, l: Locale) => l === "ru" || !!LOCAL[l]?.[c.id];
