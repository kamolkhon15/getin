/**
 * Fetches every source and returns upcoming opportunities. Runs on the server (API route) and in the sync script.
 * One failing source never breaks the rest: it is reported in `errors`.
 */
import { dedupe, parseRss, parseTelegram, toEvent, type FeedEvent, type RawPost } from "./parse.ts";
import { WEB_FEEDS, channels } from "./sources.ts";

export interface Feed {
  updatedAt: string;
  events: FeedEvent[];
  sources: { name: string; url: string; ok: boolean; posts: number; found: number }[];
}

const UA = "Mozilla/5.0 (compatible; GetinEventsBot/1.0)";

async function get(url: string, ms = 12000) {
  const r = await fetch(url, { headers: { "user-agent": UA, "accept-language": "ru,en;q=0.8" }, signal: AbortSignal.timeout(ms), redirect: "follow" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
}

/** Reads one public channel; follows "older posts" once so a quiet day still shows the last ~40 posts. */
async function telegram(channel: string): Promise<RawPost[]> {
  const html = await get(`https://t.me/s/${channel}`);
  const posts = parseTelegram(html, channel);
  const oldest = posts[0]?.url.match(/\/(\d+)$/)?.[1];
  if (oldest && posts.length >= 10) {
    const older = await get(`https://t.me/s/${channel}?before=${oldest}`).then((h) => parseTelegram(h, channel)).catch(() => []);
    return [...older, ...posts];
  }
  return posts;
}

async function rss(url: string): Promise<RawPost[]> {
  return parseRss(await get(url), new URL(url).hostname.replace(/^www\./, ""));
}

export async function collect(today: string): Promise<Feed> {
  const jobs = [
    ...channels().map((c) => ({ name: `@${c}`, url: `https://t.me/s/${c}`, run: () => telegram(c) })),
    ...WEB_FEEDS.map((u) => ({ name: new URL(u).hostname.replace(/^www\./, ""), url: u, run: () => rss(u) })),
  ];
  const results = await Promise.all(jobs.map(async (j) => {
    try {
      const posts = await j.run();
      const events = posts.map((p) => toEvent(p, today)).filter((e): e is FeedEvent => !!e);
      return { meta: { name: j.name, url: j.url, ok: true, posts: posts.length, found: events.length }, events };
    } catch {
      return { meta: { name: j.name, url: j.url, ok: false, posts: 0, found: 0 }, events: [] as FeedEvent[] };
    }
  }));
  const events = dedupe(results.flatMap((r) => r.events)).sort((a, b) => (a.deadline ?? a.date ?? "").localeCompare(b.deadline ?? b.date ?? ""));
  return { updatedAt: new Date().toISOString(), events, sources: results.map((r) => r.meta) };
}
