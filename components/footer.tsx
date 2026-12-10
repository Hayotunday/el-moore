"use client";

import Link from "next/link";
import RevealText from "@/components/motion/reveal-text";
import DrawLine from "@/components/motion/draw-line";

// The management/marketer portal is a separate deployment (a separate repo)
// as of the storefront/dashboard split — point this at its real deployed URL.
const MARKETER_PORTAL_URL = process.env.NEXT_PUBLIC_MARKETER_PORTAL_URL || "#";

const columns = [
  {
    heading: "Estates",
    links: [
      { label: "Showroom", href: "/listings" },
      { label: "Saved Properties", href: "/saved" },
      { label: "ROI Calculator", href: "/calculator" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About Us", href: "/about-us" },
      { label: "The Academy", href: "/blog" },
      { label: "Be A Marketer", href: MARKETER_PORTAL_URL },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Helpdesk", href: "/helpdesk" },
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="theme-dark w-full overflow-hidden">
      <div className="container pt-24">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <p className="headline max-w-[14ch]">
              Verified land. <em>Curated</em> living.
            </p>
            <p className="body-editorial mt-5 text-sm">
              A registered brokerage for verified land and property investment
              across Nigeria.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.heading}>
              <h4 className="label mb-5 text-text-3">({col.heading})</h4>
              <ul className="flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-text-2 transition-colors hover:text-ivory"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <DrawLine className="mt-20" />
        <div className="flex flex-wrap items-center justify-between gap-3 py-6 text-caption text-text-3">
          <p>© {new Date().getFullYear()} El-Moore Real Estate. All rights reserved.</p>
          <p>RC: 1938760</p>
        </div>
      </div>

      {/* Wordmark: sits clear of the edge on phones (plus the home-indicator
          inset); bleeds off the bottom edge from tablet width up. */}
      <div
        aria-hidden
        className="pointer-events-none select-none px-2 pb-[max(2rem,calc(env(safe-area-inset-bottom)+1rem))] sm:px-4 md:pb-0"
      >
        <RevealText
          as="div"
          lines={["El-Moore"]}
          className="display-xl text-center md:-mb-[0.2em] text-[min(clamp(calc(1rem_+_40px),16vw,17rem),var(--cap,100vw))] leading-none text-ivory/90"
        />
      </div>
    </footer>
  );
}
