import { connection } from "next/server";
import { checkOrigin, handle, HttpError, readJson, requireUser } from "@/server/auth";
import { q } from "@/server/db";
import { publicKey, validEndpoint, validTz } from "@/server/push";
import { isLocale } from "@/lib/lang";

/** The key the browser needs to subscribe. */
export const GET = handle(async () => {
  await connection();
  await requireUser();
  return Response.json({ publicKey: await publicKey() }, { headers: { "cache-control": "no-store" } });
});

/** Saves this device (or updates its hour, language and time zone). A device belongs to whoever signed in on it last. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const u = await requireUser();
  const b = await readJson<{ subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } }; hour?: number; tz?: string; locale?: string }>(req, 10_000);
  const s = b.subscription;
  const hour = Number(b.hour);
  if (!validEndpoint(s?.endpoint) || !/^[\w-]{80,100}=*$/.test(s?.keys?.p256dh ?? "") || !/^[\w-]{16,40}=*$/.test(s?.keys?.auth ?? "")) throw new HttpError(400, "bad_subscription");
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new HttpError(400, "bad_hour");
  await q(
    `insert into push_subscriptions (endpoint, user_id, p256dh, auth, tz, hour, locale) values ($1, $2, $3, $4, $5, $6, $7)
     on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, tz = excluded.tz, hour = excluded.hour, locale = excluded.locale,
       last_day = case when push_subscriptions.hour = excluded.hour and push_subscriptions.user_id = excluded.user_id then push_subscriptions.last_day end`,
    [s!.endpoint, u.id, s!.keys!.p256dh, s!.keys!.auth, validTz(b.tz) ? b.tz : "Asia/Tashkent", hour, isLocale(b.locale) ? b.locale : "ru"]);
  // Ten devices are plenty; older ones are dropped.
  await q("delete from push_subscriptions where user_id = $1 and endpoint not in (select endpoint from push_subscriptions where user_id = $1 order by created_at desc limit 10)", [u.id]);
  return Response.json({ ok: true });
});

export const DELETE = handle(async (req: Request) => {
  checkOrigin(req);
  const u = await requireUser();
  const b = await readJson<{ endpoint?: string }>(req, 10_000);
  await q("delete from push_subscriptions where user_id = $1 and endpoint = $2", [u.id, String(b.endpoint ?? "")]);
  return Response.json({ ok: true });
});
