import type { Metadata } from "next";
import { BASE_OPEN_GRAPH, SHARE_IMAGE } from "@/lib/site";

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Listings",
  description:
    "Browse verified land and property for sale in Lagos and Abuja. Every title is checked and documented before it is listed.",
  alternates: { canonical: "/listings" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    url: "/listings",
    title: "Listings | El-Moore Real Estate",
    description:
      "Browse verified land and property for sale in Lagos and Abuja. Every title is checked and documented before it is listed.",
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGE.url],
    title: "Listings | El-Moore Real Estate",
    description:
      "Browse verified land and property for sale in Lagos and Abuja. Every title is checked and documented before it is listed.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
