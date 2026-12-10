import type { Metadata } from "next";
import { BASE_OPEN_GRAPH, SHARE_IMAGE } from "@/lib/site";

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "ROI Calculator",
  description:
    "Project how a property's value could grow over 1 to 10 years with El-Moore's appreciation calculator.",
  alternates: { canonical: "/calculator" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    url: "/calculator",
    title: "ROI Calculator | El-Moore Real Estate",
    description:
      "Project how a property's value could grow over 1 to 10 years with El-Moore's appreciation calculator.",
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGE.url],
    title: "ROI Calculator | El-Moore Real Estate",
    description:
      "Project how a property's value could grow over 1 to 10 years with El-Moore's appreciation calculator.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
