import { bump, checkOrigin, handle, HttpError, readJson, requireUser } from "@/server/auth";
import { one } from "@/server/db";
import { sendTo, type Sub } from "@/server/push";

const TEXT = {
  ru: { title: "Уведомления работают", body: "Напомню, если задачи на сегодня останутся незакрытыми." },
  en: { title: "Notifications are on", body: "I'll remind you if today's tasks are still open." },
  uz: { title: "Bildirishnomalar yoqildi", body: "Bugungi vazifalar bajarilmay qolsa, eslataman." },
};

/** Sends a sample notification to this device. */
export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const u = await requireUser();
  await bump(`push-test:${u.id}`, 20);
  const b = await readJson<{ endpoint?: string }>(req, 10_000);
  const s = await one<Sub>("select * from push_subscriptions where user_id = $1 and endpoint = $2", [u.id, String(b.endpoint ?? "")]);
  if (!s) throw new HttpError(404, "no_device");
  const r = await sendTo(s, { ...TEXT[s.locale], url: "/tasks", tag: "test" });
  if (r !== "ok") throw new HttpError(502, r === "gone" ? "no_device" : "push_failed");
  return Response.json({ ok: true });
});
