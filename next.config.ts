import type { NextConfig } from "next";

// Conservative security headers that can't break the site. A full
// Content-Security-Policy needs the final list of hosts (API, R2, Google Maps
// embed, analytics) and should be added once those are settled.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // AVIF first (smallest), WebP for browsers without it.
    formats: ["image/avif", "image/webp"],
    // Qualities <Photo> may request: 70 for most photos, 82 for full-bleed heroes.
    qualities: [70, 82],
    // Optimised images are immutable per URL: cache them for 30 days.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Property and blog photos uploaded through the API live on Cloudflare R2.
    remotePatterns: [{ protocol: "https", hostname: "**.r2.dev" }],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
