/**
 * Database access. Production: Postgres via DATABASE_URL (Neon, Supabase, Railway, any Postgres 14+).
 * Local development without DATABASE_URL: an embedded Postgres (PGlite) stored in ./.data/pg, so `npm run dev` works with zero setup.
 */
import { createHash } from "node:crypto";

type Row = Record<string, unknown>;
interface Driver { query: <T = Row>(text: string, params?: unknown[]) => Promise<T[]> }

const SCHEMA = `
create table if not exists users (
  id text primary key,
  email text not null unique,
  name text not null default '',
  password_hash text not null,
  accepted_terms_at timestamptz,
  created_at timestamptz not null default now()
);
alter table users add column if not exists legal_version text;
alter table users add column if not exists minor boolean;
alter table users add column if not exists google_sub text;
create unique index if not exists users_google on users(google_sub);
create table if not exists google_pending (
  token_hash text primary key,
  sub text not null,
  email text not null,
  name text not null default '',
  expires_at timestamptz not null
);
create table if not exists sessions (
  token_hash text primary key,
  user_id text not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_user on sessions(user_id);
create table if not exists user_state (
  user_id text primary key references users(id) on delete cascade,
  data jsonb not null,
  rev integer not null default 1,
  updated_at timestamptz not null default now()
);
create table if not exists mentor_messages (
  id bigserial primary key,
  user_id text not null references users(id) on delete cascade,
  role text not null,
  text text not null,
  meta jsonb,
  created_at timestamptz not null default now()
);
create index if not exists mentor_messages_user on mentor_messages(user_id, id);
create table if not exists mentor_memory (
  id bigserial primary key,
  user_id text not null references users(id) on delete cascade,
  category text not null,
  fact text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mentor_memory_user on mentor_memory(user_id, id);
create table if not exists usage_counters (
  key text not null,
  day date not null,
  count integer not null default 0,
  primary key (key, day)
);
create table if not exists feedback (
  id bigserial primary key,
  user_id text references users(id) on delete cascade,
  kind text not null,
  mood smallint,
  message text not null,
  contact text,
  page text,
  locale text,
  created_at timestamptz not null default now()
);
-- Set by the owner on /admin: new, doing, done.
alter table feedback add column if not exists status text not null default 'new';
create index if not exists feedback_user on feedback(user_id);
-- Which sections a signed-in student opened, per day (days in Tashkent time). Only names of sections, never their content. Read by the owner's page /admin.
create table if not exists activity (
  user_id text not null references users(id) on delete cascade,
  day date not null,
  section text not null,
  opens integer not null default 1,
  last_at timestamptz not null default now(),
  primary key (user_id, day, section)
);
create index if not exists activity_day on activity(day);
create table if not exists app_config (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
create table if not exists password_resets (
  token_hash text primary key,
  user_id text not null references users(id) on delete cascade,
  expires_at timestamptz not null
);
create table if not exists push_subscriptions (
  endpoint text primary key,
  user_id text not null references users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  tz text not null default 'Asia/Tashkent',
  hour integer not null default 18,
  locale text not null default 'ru',
  last_day text,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user on push_subscriptions(user_id);
-- Project ideas given out, so that two students never get the same one. key: question of the idea bank, or 'ai' with a short description in sig.
create table if not exists niche_ideas (
  id bigserial primary key,
  user_id text not null references users(id) on delete cascade,
  key text not null,
  sig text not null default '',
  created_at timestamptz not null default now()
);
alter table niche_ideas add column if not exists angle text not null default '';
create index if not exists niche_ideas_user on niche_ideas(user_id);
create index if not exists niche_ideas_key on niche_ideas(key, id);
-- Early builds stored some JSON double-encoded (a JSON string holding JSON). Unwrap it so nobody loses progress.
update user_state set data = (data #>> '{}')::jsonb where jsonb_typeof(data) = 'string';
update mentor_messages set meta = (meta #>> '{}')::jsonb where jsonb_typeof(meta) = 'string';
`;

/** True when accounts can work: a Postgres URL is set, or the embedded database is allowed. */
export function dbConfigured(): boolean {
  return !!(process.env.DATABASE_URL || process.env.POSTGRES_URL) || process.env.NODE_ENV !== "production" || !!process.env.ALLOW_EMBEDDED_DB;
}

const g = globalThis as unknown as { __getinDb?: Promise<Driver> };

/**
 * postgres.js JSON-encodes a parameter that Postgres reports as jsonb, so an already serialised string would be stored
 * as a JSON string instead of an object. Sending it as text and casting keeps both drivers identical.
 */
const jsonParams = (text: string) => text.replace(/(\$\d+)::jsonb/g, "$1::text::jsonb");

/** The connection never opened, so nothing ran and the query is safe to send again (a sleeping Neon database does this). */
const notConnected = (e: unknown) => ["CONNECT_TIMEOUT", "ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN"].includes(String((e as { code?: string })?.code));

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (i >= 2 || !notConnected(e)) throw e;
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
}

async function connect(): Promise<Driver> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    const sql = postgres(url, { max: Number(process.env.DATABASE_POOL ?? 5), idle_timeout: 20, connect_timeout: 10, prepare: false, onnotice: () => {} });
    const version = createHash("sha256").update(SCHEMA).digest("hex").slice(0, 16);
    try {
      await withRetry(async () => {
        const ready = await sql`select to_regclass('app_config') is not null as ok`;
        if (ready[0]?.ok && (await sql`select value from app_config where key = 'schema'`)[0]?.value === version) return;
        // Several server instances can start at once: one applies the schema, the others wait for it.
        await sql.begin(async (tx) => {
          await tx`select pg_advisory_xact_lock(724001)`;
          await tx.unsafe(SCHEMA);
          await tx`insert into app_config (key, value) values ('schema', ${version}) on conflict (key) do update set value = excluded.value, updated_at = now()`;
        });
      });
    } catch (e) {
      void sql.end({ timeout: 1 }).catch(() => {});
      throw e;
    }
    return { query: (text, params = []) => withRetry(async () => (await sql.unsafe(jsonParams(text), params as never[])) as never) };
  }
  if (process.env.NODE_ENV === "production" && !process.env.ALLOW_EMBEDDED_DB) {
    throw new Error("DATABASE_URL is not set. Set it to a Postgres connection string (see README).");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdirSync } = await import("node:fs");
  const dir = process.env.PGLITE_DIR ?? ".data/pg";
  mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  await db.exec(SCHEMA);
  // PGlite is single-connection: serialise queries so concurrent requests never interleave.
  let chain: Promise<unknown> = Promise.resolve();
  return {
    query: (text, params = []) => {
      const run = chain.then(() => db.query(jsonParams(text), params).then((r) => r.rows as never));
      chain = run.catch(() => {});
      return run;
    },
  };
}

export function db(): Promise<Driver> {
  if (!g.__getinDb) g.__getinDb = connect().catch((e) => { g.__getinDb = undefined; throw e; });
  return g.__getinDb;
}

export async function q<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await db()).query<T>(text, params);
}

export async function one<T = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  return (await q<T>(text, params))[0] ?? null;
}
