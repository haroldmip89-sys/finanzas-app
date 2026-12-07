import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/transactions", "/transfers", "/accounts", "/goals", "/categories", "/settings", "/analysis", "/avoided", "/mindful", "/weekly", "/guide"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
