import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

/** Personal pages carry "noindex" themselves; they must stay crawlable for search engines to see it. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: ["/", "/api/events"], disallow: "/api/" }, sitemap: abs("/sitemap.xml") };
}
