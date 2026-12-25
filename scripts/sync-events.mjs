// Refreshes src/data/feed-snapshot.json from Telegram channels and opportunity sites.
// The snapshot ships with the site, so events show up even where /api/events can't run (static preview).
// Run: npm run sync:events   (Node 22.18+; GitHub Actions runs it every 6 hours, see .github/workflows)
import { writeFileSync } from "node:fs";
import { collect } from "../src/lib/feed/collect.ts";

const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const feed = await collect(today);
writeFileSync(new URL("../src/data/feed-snapshot.json", import.meta.url), JSON.stringify(feed, null, 1) + "\n");
for (const s of feed.sources) console.log(`${s.ok ? "ok  " : "FAIL"} ${s.name.padEnd(28)} posts ${String(s.posts).padStart(3)}  events ${s.found}`);
console.log(`${feed.events.length} upcoming events saved`);
