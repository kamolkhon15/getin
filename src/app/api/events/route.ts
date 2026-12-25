import { cacheLife } from "next/cache";
import { collect } from "@/lib/feed/collect";

/**
 * GET /api/events: fresh opportunities from public Telegram channels and opportunity sites.
 * Cached for an hour: the first visitor after that triggers a background refresh, nobody waits on Telegram.
 */
export async function GET() {
  return Response.json(await feed());
}

async function feed() {
  "use cache";
  cacheLife("hours");
  const d = new Date(Date.now() + 5 * 3600e3); // Tashkent time, UTC+5
  return collect(d.toISOString().slice(0, 10));
}
