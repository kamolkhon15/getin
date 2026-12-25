// Makes a one-hour password reset link by hand, for when no email provider is connected.
// Usage: DATABASE_URL=postgresql://... node scripts/reset-link.mjs student@mail.com https://your-site
import { createHash, randomBytes } from "node:crypto";
import postgres from "postgres";

const [email, site] = process.argv.slice(2);
if (!email || !site || !process.env.DATABASE_URL) {
  console.error("Usage: DATABASE_URL=postgresql://... node scripts/reset-link.mjs <email> <site address>");
  process.exit(1);
}
const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 1 });
try {
  const [user] = await sql`select id from users where email = ${email.trim().toLowerCase()}`;
  if (!user) throw new Error("No account with this email");
  const token = randomBytes(32).toString("base64url");
  await sql`delete from password_resets where user_id = ${user.id}`;
  await sql`insert into password_resets (token_hash, user_id, expires_at) values (${createHash("sha256").update(token).digest("hex")}, ${user.id}, now() + interval '1 hour')`;
  console.log(`${site.replace(/\/$/, "")}/login?reset=${token}`);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
