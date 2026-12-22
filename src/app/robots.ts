import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/transactions", "/transfers", "/accounts", "/goals", "/categories", "/settings", "/budgets", "/avoided", "/mindful", "/weekly", "/guide", "/faq", "/period", "/piggy", "/closings", "/glossary"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
