// Public site settings shared by metadata, the sitemap and robots.txt.
//
// Site URL, first match wins:
//   1. NEXT_PUBLIC_SITE_URL: set it to the real domain (e.g. https://el-moore.com)
//   2. On Vercel: the project's production domain, which Vercel provides
//   3. Local development: http://localhost:3000
const vercelProductionHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelProductionHost
    ? `https://${vercelProductionHost}`
    : "http://localhost:3000")
).replace(/\/$/, "");

/**
 * False on Vercel preview deployments (every branch and pull request gets
 * one). Those must stay out of search engines, so robots.txt and the
 * robots meta tag block indexing there. True in production and locally.
 */
export const IS_INDEXABLE_DEPLOYMENT =
  (process.env.VERCEL_ENV ||
    process.env.NEXT_PUBLIC_VERCEL_ENV ||
    "production") === "production";

export const SITE_DESCRIPTION =
  "A registered brokerage for verified land and property investment across Nigeria. Every title is checked and documented before it is listed.";

/** Fields every page's share card keeps when it sets its own title. */
export const SHARE_IMAGE = {
  url: "/og-image.jpg", // built by scripts/generate-brand-assets.mjs
  width: 1200,
  height: 630,
  alt: "El-Moore Real Estate: a lit villa with a reflecting pool at twilight",
};

/**
 * Fields every page's share card keeps when it sets its own title. (A page
 * that sets `openGraph` replaces the parent's whole object, so the image has
 * to travel with it.)
 */
export const BASE_OPEN_GRAPH = {
  type: "website" as const,
  siteName: "El-Moore Real Estate",
  locale: "en_NG",
  images: [SHARE_IMAGE],
};
