import { createHash, timingSafeEqual } from "node:crypto";
import { bump, checkOrigin, currentUser, handle, HttpError, readJson } from "@/server/auth";
import { dbConfigured, q } from "@/server/db";

const KINDS = ["idea", "bug", "review"];
const LOCALES = ["ru", "en", "uz"];
const ip = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\u0000/g, "").trim().slice(0, max) : "");

/** Anyone, signed in or not, can leave feedback. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  if (!dbConfigured()) throw new HttpError(503, "no_database");
  const b = await readJson(req, 16_000);
  if (text(b.website, 10)) return Response.json({ ok: true }); // a bot filled the hidden field
  const message = text(b.message, 2000);
  if (message.length < 3) throw new HttpError(400, "too_short");
  await bump(`feedback:${ip(req)}`, 20);
  const user = await currentUser();
  const page = text(b.page, 200);
  await q(
    "insert into feedback (user_id, kind, mood, message, contact, page, locale) values ($1, $2, $3, $4, $5, $6, $7)",
    [
      user?.id ?? null, KINDS.includes(String(b.kind)) ? b.kind : "review", [1, 2, 3].includes(Number(b.mood)) ? Number(b.mood) : null,
      message, text(b.contact, 120) || null, page.startsWith("/") ? page : null, LOCALES.includes(String(b.locale)) ? b.locale : null,
    ],
  );
  return Response.json({ ok: true });
});

/** The inbox opens only with FEEDBACK_KEY from the server environment. */
async function requireKey(req: Request) {
  const want = process.env.FEEDBACK_KEY?.trim();
  if (!want || want.length < 12) throw new HttpError(503, "no_key");
  // The page percent-encodes the key, because a header can't carry every character a password may have.
  let got = req.headers.get("x-feedback-key") ?? "";
  try { got = decodeURIComponent(got); } catch { /* not encoded: compare as it came */ }
  const sha = (s: string) => createHash("sha256").update(s).digest();
  if (timingSafeEqual(sha(got), sha(want))) return;
  await bump(`feedback-key:${ip(req)}`, 20);
  throw new HttpError(401, "bad_key");
}

export const GET = handle(async (req: Request) => {
  await requireKey(req);
  const items = await q(
    `select f.id, f.kind, f.mood, f.message, f.contact, f.page, f.locale, f.created_at, u.email
     from feedback f left join users u on u.id = f.user_id order by f.id desc limit 500`,
  );
  return Response.json({ items }, { headers: { "cache-control": "no-store" } });
});

export const DELETE = handle(async (req: Request) => {
  checkOrigin(req);
  await requireKey(req);
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^\d{1,15}$/.test(id)) throw new HttpError(400, "bad_id");
  await q("delete from feedback where id = $1", [id]);
  return Response.json({ ok: true });
});
