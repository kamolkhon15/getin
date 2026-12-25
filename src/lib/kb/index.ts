import { TESTS } from "./tests";
import { US } from "./us";
import { ESSAYS } from "./essays";
import { AID } from "./aid";
import { WORLD } from "./world";
import { STRATEGY } from "./strategy";
import { UNIS } from "./unis";
import { cardText, searchKb, type KbCard } from "./search";

/** Getin's admissions knowledge base: ~70 advice cards in Russian, reviewed December 2026. */
export const KB: KbCard[] = [...TESTS, ...US, ...ESSAYS, ...AID, ...WORLD, ...STRATEGY, ...UNIS];
export const KB_REVIEWED = "декабрь 2026";

export const findCards = (query: string, k = 4) => searchKb(KB, query, k);
/** The whole base as one text block (for models with a big context, e.g. Claude). */
export const kbFullText = () => KB.map(cardText).join("\n\n");
export { cardText, type KbCard };
