import { checkOrigin, handle, HttpError, readJson } from "@/server/auth";
import { createAccount, takePending } from "@/server/google";

/** Creates the account once a new Google user has accepted the terms. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const b = await readJson<{ acceptTerms?: boolean; minor?: boolean; legalVersion?: string }>(req, 5000);
  if (!b.acceptTerms) throw new HttpError(400, "terms_required");
  const g = await takePending();
  if (!g) throw new HttpError(400, "google_expired");
  await createAccount(g, b.minor !== false, String(b.legalVersion ?? ""));
  return Response.json({ ok: true });
});
