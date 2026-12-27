import { bump, checkOrigin, clientIp, currentUser, handle, HttpError, readJson } from "@/server/auth";
import { trackGuest, trackUser } from "@/server/activity";
import { dbConfigured } from "@/server/db";
import { isOwner } from "@/server/owner";
import { isSection } from "@/lib/sections";

/** Counts that a section was opened. The owner's own visits and robots are left out. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const b = await readJson(req, 1000);
  if (!isSection(b.section)) throw new HttpError(400, "bad_section");
  if (!dbConfigured() || (await isOwner()) || /bot|crawl|spider|headless|lighthouse/i.test(req.headers.get("user-agent") ?? "")) return Response.json({ ok: true });
  const user = await currentUser();
  if (user) await trackUser(user.id, b.section);
  else {
    // A whole school can share one address, so the limit is generous.
    await bump(`track:${clientIp(req)}`, 3000);
    await trackGuest(b.section, b.first === true);
  }
  return Response.json({ ok: true });
});
