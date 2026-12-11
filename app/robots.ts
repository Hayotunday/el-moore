import type { MetadataRoute } from "next";
import { IS_INDEXABLE_DEPLOYMENT, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Preview deployments: nothing to index.
  if (!IS_INDEXABLE_DEPLOYMENT)
    return { rules: { userAgent: "*", disallow: "/" } };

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
