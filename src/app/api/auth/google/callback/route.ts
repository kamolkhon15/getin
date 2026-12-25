import { NextResponse, type NextRequest } from "next/server";
import { createSession, handle } from "@/server/auth";
import { createAccount, exchange, findAccount, googleConfigured, holdPending, takeFlow } from "@/server/google";
import { siteUrl } from "@/server/mail";

/** Google sends the person back here. Every outcome ends on /login, which shows the next step or moves on. */
export const GET = handle(async (req: NextRequest) => {
  const site = siteUrl(req);
  const f = await takeFlow();
  const go = (result: string) => NextResponse.redirect(`${site}/login?${new URLSearchParams({ google: result, ...(f?.next ? { next: f.next } : {}) })}`);
  const p = req.nextUrl.searchParams;
  if (p.get("error")) return go("cancelled");
  const code = p.get("code");
  if (!googleConfigured() || !f || !code || p.get("state") !== f.state) return go("error");
  try {
    const g = await exchange(code, site, f);
    const id = await findAccount(g);
    if (id) await createSession(id);
    else if (f.accepted) await createAccount(g, f.minor, f.version);
    else { await holdPending(g); return go("terms"); }
    return go("ok");
  } catch (e) {
    console.error("google sign-in", e);
    return go("error");
  }
});
