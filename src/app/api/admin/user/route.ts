import { userDetail } from "@/server/activity";
import { handle } from "@/server/auth";
import { requireOwner } from "@/server/owner";

export const GET = handle(async (req: Request) => {
  await requireOwner();
  return Response.json(await userDetail(new URL(req.url).searchParams.get("id") ?? ""), { headers: { "cache-control": "no-store" } });
});
