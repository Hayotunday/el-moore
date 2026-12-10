import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Account pages: nothing for search engines there.
      disallow: [
        "/profile",
        "/saved",
        "/signin",
        "/signup",
        "/forgot-password",
        "/claim-account",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
