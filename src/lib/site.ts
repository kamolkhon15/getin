/** Public address of the site. Set NEXT_PUBLIC_SITE_URL once there is a domain; on Vercel the project address is used until then. */
const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "http://localhost:3000";
export const SITE_URL = (/^https?:\/\//.test(raw) ? raw : `https://${raw}`).replace(/\/+$/, "");
/** True only in the static claude.ai preview, which has no server: forms say so instead of failing. */
export const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";
export const SITE_NAME = "Getin";
export const abs = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;
