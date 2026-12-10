import type { Metadata } from "next";
import { BASE_OPEN_GRAPH, SHARE_IMAGE } from "@/lib/site";

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "About Us",
  description:
    "El-Moore Real Estate is a registered brokerage for verified land and property investment across Nigeria.",
  alternates: { canonical: "/about-us" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    url: "/about-us",
    title: "About Us | El-Moore Real Estate",
    description:
      "El-Moore Real Estate is a registered brokerage for verified land and property investment across Nigeria.",
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGE.url],
    title: "About Us | El-Moore Real Estate",
    description:
      "El-Moore Real Estate is a registered brokerage for verified land and property investment across Nigeria.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
