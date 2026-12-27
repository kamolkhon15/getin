import { timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { handle, HttpError } from "@/server/auth";
import { dbConfigured } from "@/server/db";
import { sendDueReminders, tick } from "@/server/push";

export const maxDuration = 60;

/**
 * Called on a schedule (vercel.json at 15:00–22:00 in Tashkent, .github/workflows/reminders.yml whenever GitHub gets to it).
 * With CRON_SECRET set it needs "Authorization: Bearer <secret>". Without one it still works, but at most every 10 minutes.
 */
export const GET = handle(async (req: Request) => {
  await connection();
  if (!dbConfigured()) return Response.json({ skipped: "no database" });
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json((await tick()) ?? { skipped: "ran recently" });
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  if (got.length !== want.length || !timingSafeEqual(got, want)) throw new HttpError(401, "bad_secret");
  return Response.json(await sendDueReminders());
});
