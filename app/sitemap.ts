import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { listPublicProperties } from "@/lib/api/properties";
import { listPublishedPosts } from "@/lib/api/blog";

// Rebuilt at most once an hour, so new listings and posts appear without a deploy.
export const revalidate = 3600;

const STATIC_ROUTES = [
  "/",
  "/listings",
  "/calculator",
  "/blog",
  "/helpdesk",
  "/about-us",
];

/** Resolve to [] rather than fail: an API outage must not break the sitemap. */
async function safely<T>(load: () => Promise<T[]>, ms = 8000): Promise<T[]> {
  try {
    return await Promise.race([
      load(),
      new Promise<T[]>((resolve) => setTimeout(() => resolve([]), ms)),
    ]);
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [properties, posts] = await Promise.all([
    safely(listPublicProperties),
    safely(listPublishedPosts),
  ]);

  return [
    ...STATIC_ROUTES.map((path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency:
        path === "/" || path === "/listings"
          ? ("daily" as const)
          : ("monthly" as const),
      priority: path === "/" ? 1 : 0.7,
    })),
    ...properties.map((p) => ({
      url: `${SITE_URL}/listings/${p.id}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.publishedAt ? new Date(post.publishedAt) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
