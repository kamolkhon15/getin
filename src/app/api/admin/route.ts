import { PERIODS } from "@/lib/admin";
import { overview } from "@/server/activity";
import { checkOrigin, clientIp, handle, readJson } from "@/server/auth";
import { ownerSignIn, ownerSignOut, requireOwner } from "@/server/owner";

export const GET = handle(async (req: Request) => {
  await requireOwner();
  const days = Number(new URL(req.url).searchParams.get("days"));
  return Response.json(await overview(PERIODS.find((p) => p === days) ?? 30), { headers: { "cache-control": "no-store" } });
});

export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const b = await readJson(req, 2000);
  await ownerSignIn(typeof b.password === "string" ? b.password : "", clientIp(req));
  return Response.json({ ok: true });
});

export const DELETE = handle(async (req: Request) => {
  checkOrigin(req);
  await ownerSignOut();
  return Response.json({ ok: true });
});
