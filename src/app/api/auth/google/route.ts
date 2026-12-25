import { NextResponse, type NextRequest } from "next/server";
import { handle } from "@/server/auth";
import { googleConfigured, safePath, startFlow } from "@/server/google";
import { siteUrl } from "@/server/mail";
import { isLocale } from "@/lib/lang";

/** Sends the browser to Google's account chooser. */
export const GET = handle(async (req: NextRequest) => {
  const site = siteUrl(req);
  if (!googleConfigured()) return NextResponse.redirect(`${site}/login?google=off`);
  // Google returns to the main address, and the flow cookie has to be there: move over first if needed.
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const p = req.nextUrl.searchParams;
  if (host !== new URL(site).host && !p.get("moved")) return NextResponse.redirect(`${site}/api/auth/google?${p}&moved=1`);
  const l = p.get("locale");
  return NextResponse.redirect(await startFlow(site, { next: safePath(p.get("next")), accepted: p.get("accepted") === "1", minor: p.get("minor") !== "0", version: (p.get("version") ?? "").slice(0, 20) }, isLocale(l) ? l : "ru"));
});
