/** Transactional email through Resend (free tier: https://resend.com). Off until RESEND_API_KEY and MAIL_FROM are set. */
export const mailConfigured = () => !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

/** Public address of the site. Links in emails must not trust the Host header when a fixed address is known. */
export function siteUrl(req: Request) {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  if (process.env.NEXT_PUBLIC_SITE_URL) return `https://${process.env.NEXT_PUBLIC_SITE_URL.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return host ? `${h.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? "http"}://${host}` : new URL(req.url).origin;
}

const RESET = {
  ru: { subject: "Новый пароль для Getin", text: (u: string) => `Чтобы задать новый пароль, открой ссылку:\n${u}\n\nСсылка работает 1 час. Если это был не ты, просто удали письмо.` },
  en: { subject: "Reset your Getin password", text: (u: string) => `Open this link to set a new password:\n${u}\n\nThe link works for 1 hour. If this wasn't you, just delete this email.` },
  uz: { subject: "Getin uchun yangi parol", text: (u: string) => `Yangi parol oʻrnatish uchun havolani och:\n${u}\n\nHavola 1 soat ishlaydi. Agar bu sen boʻlmasang, xatni oʻchirib yubor.` },
};

export async function sendResetEmail(to: string, link: string, locale: string) {
  const m = RESET[locale as keyof typeof RESET] ?? RESET.ru;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.MAIL_FROM, to: [to], subject: m.subject, text: m.text(link) }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`resend ${r.status}: ${(await r.text()).slice(0, 300)}`);
}
