import { connection } from "next/server";
import { currentUser, handle, renewSession } from "@/server/auth";
import { aiConfig } from "@/server/claude";
import { googleConfigured } from "@/server/google";
import { dbConfigured } from "@/server/db";

export const GET = handle(async () => {
  await connection(); // read env and cookies per request, never at build time
  const accounts = dbConfigured();
  const user = accounts ? await currentUser() : null;
  if (user) await renewSession();
  const ai = aiConfig();
  return Response.json({ user, accounts, google: accounts && googleConfigured(), ai: { enabled: ai.enabled, search: ai.enabled && ai.webSearch, provider: ai.provider } }, { headers: { "cache-control": "no-store" } });
});
