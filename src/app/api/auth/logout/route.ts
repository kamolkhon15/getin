import { checkOrigin, destroySession, handle } from "@/server/auth";

export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  await destroySession();
  return Response.json({ ok: true });
});
