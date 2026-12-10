import type { Metadata } from "next";
import { BASE_OPEN_GRAPH, SHARE_IMAGE } from "@/lib/site";

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "The Academy",
  description:
    "Guides on buying land and property in Nigeria: titles, due diligence, and building long-term wealth.",
  alternates: { canonical: "/blog" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    url: "/blog",
    title: "The Academy | El-Moore Real Estate",
    description:
      "Guides on buying land and property in Nigeria: titles, due diligence, and building long-term wealth.",
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGE.url],
    title: "The Academy | El-Moore Real Estate",
    description:
      "Guides on buying land and property in Nigeria: titles, due diligence, and building long-term wealth.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
