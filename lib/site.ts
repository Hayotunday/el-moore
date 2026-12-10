// Public site settings shared by metadata, the sitemap and robots.txt.
// Set NEXT_PUBLIC_SITE_URL to the production domain (e.g. https://el-moore.com)
// so share cards, canonical links and the sitemap point at the real site.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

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
