import { bump, checkLimit, checkOrigin, clientIp, createSession, handle, HttpError, readJson, verifyPassword } from "@/server/auth";
import { one } from "@/server/db";

export const POST = handle(async (req: Request) => {
  checkOrigin(req);
  const b = await readJson<{ email?: string; password?: string }>(req);
  const email = String(b.email ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(b.password ?? "").slice(0, 200);
  // Slows down password guessing. Only failed attempts count, so signing in often never locks anyone out.
  const byEmail = `login:${email}`;
  const byIp = `login-ip:${clientIp(req)}`;
  await checkLimit(byEmail, 20);
  await checkLimit(byIp, 300);
  const u = await one<{ id: string; email: string; name: string; password_hash: string }>("select id, email, name, password_hash from users where email = $1", [email]);
  if (!u || !(await verifyPassword(password, u.password_hash))) {
    await bump(byEmail, Infinity);
    await bump(byIp, Infinity);
    throw new HttpError(401, "bad_credentials");
  }
  await createSession(u.id);
  return Response.json({ user: { id: u.id, email: u.email, name: u.name } });
});
