/** The mentor ends an answer with "[[next: question | question]]". The app shows these as buttons, never as text. */
export function splitNext(raw: string): { text: string; next: string[] } {
  const next: string[] = [];
  const text = raw
    .replace(/\s*\[\[\s*(?:next\s*:)?([^\]]*\|[^\]]*|\s*next\s*:[^\]]*)\]\]/gi, (_, list: string) => { next.push(...list.replace(/^\s*next\s*:/i, "").split("|").map((s) => s.trim().replace(/^(?:next|first|second|third|первый|второй|третий|birinchi|ikkinchi|uchinchi)\s*:\s*/i, "").replace(/^["«“]|["»”]$/g, "")).filter((s) => s.length > 2 && s.length <= 90)); return ""; })
    // Unfinished marker while the answer is still streaming (or was cut off).
    .replace(/\s*\[(\[[^\]]*\]?)?$/, "")
    .trim();
  return { text, next: [...new Set(next)].slice(-3) };
}
