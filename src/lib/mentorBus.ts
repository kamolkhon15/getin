/** Hands a question from another page (dashboard box, quick prompt) to the mentor page. */
let pending: string | null = null;
export const askLater = (q: string) => { pending = q; };
export const takePending = () => { const q = pending; pending = null; return q; };
