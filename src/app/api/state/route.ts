import { after } from "next/server";
import { checkOrigin, handle, HttpError, readJson, requireUser } from "@/server/auth";
import { one } from "@/server/db";
import { tick } from "@/server/push";

const remind = () => after(() => tick().catch((e) => console.error("tick", e)));

/** ?rev=N: answers {unchanged} when the client already has the latest revision. */
export const GET = handle(async (req: Request) => {
  const u = await requireUser();
  remind();
  const known = new URL(req.url).searchParams.get("rev");
  const row = await one<{ data: unknown; rev: number }>("select data, rev from user_state where user_id = $1", [u.id]);
  if (known && row && Number(known) === row.rev) return Response.json({ unchanged: true, rev: row.rev }, { headers: { "cache-control": "no-store" } });
  return Response.json({ data: row?.data ?? null, rev: row?.rev ?? 0 }, { headers: { "cache-control": "no-store" } });
});

/** Saves the whole app state. `rev` is the revision the client started from: a stale write gets 409 with the newer state. */
export const PUT = handle(async (req: Request) => {
  checkOrigin(req);
  const u = await requireUser();
  const b = await readJson<{ data?: unknown; rev?: number; force?: boolean }>(req, 1_500_000);
  if (!b.data || typeof b.data !== "object" || Array.isArray(b.data)) throw new HttpError(400, "bad_state");
  remind();
  const data = JSON.stringify(b.data);
  const base = Number(b.rev ?? 0);
  const row = b.force
    ? await one<{ rev: number }>(
        `insert into user_state (user_id, data) values ($1, $2::jsonb)
         on conflict (user_id) do update set data = excluded.data, rev = user_state.rev + 1, updated_at = now() returning rev`, [u.id, data])
    : await one<{ rev: number }>(
        `insert into user_state (user_id, data) values ($1, $2::jsonb)
         on conflict (user_id) do update set data = excluded.data, rev = user_state.rev + 1, updated_at = now()
         where user_state.rev = $3 returning rev`, [u.id, data, base]);
  if (!row) {
    const cur = await one<{ data: unknown; rev: number }>("select data, rev from user_state where user_id = $1", [u.id]);
    return Response.json({ error: "conflict", data: cur?.data ?? null, rev: cur?.rev ?? 0 }, { status: 409 });
  }
  return Response.json({ rev: row.rev });
});
