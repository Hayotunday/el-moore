import type { Metadata } from "next";
import { BASE_OPEN_GRAPH, SHARE_IMAGE } from "@/lib/site";

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Helpdesk",
  description:
    "Talk to an El-Moore consultant about a property, a title question, or your account.",
  alternates: { canonical: "/helpdesk" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    url: "/helpdesk",
    title: "Helpdesk | El-Moore Real Estate",
    description:
      "Talk to an El-Moore consultant about a property, a title question, or your account.",
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGE.url],
    title: "Helpdesk | El-Moore Real Estate",
    description:
      "Talk to an El-Moore consultant about a property, a title question, or your account.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
