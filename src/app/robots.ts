import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** /robots.txt: everything is open to search engines except demos, search results and the API. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/samples/", "/search", "/api/"] },
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
