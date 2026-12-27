import { overview } from "@/server/activity";
import { checkOrigin, clientIp, handle, readJson } from "@/server/auth";
import { ownerSignIn, ownerSignOut, requireOwner } from "@/server/owner";

export const GET = handle(async () => {
  await requireOwner();
  return Response.json(await overview(), { headers: { "cache-control": "no-store" } });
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
