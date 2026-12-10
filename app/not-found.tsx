"use client";

import { useRef } from "react";
import Link from "next/link";
import SectionLabel from "@/components/ui/section-label";
import RevealText from "@/components/motion/reveal-text";
import FadeUp from "@/components/motion/fade-up";
import { useDarkUnderNav } from "@/components/nav-theme";

export default function NotFound() {
  const ref = useRef<HTMLElement>(null);
  useDarkUnderNav(ref);

  return (
    <section
      ref={ref}
      className="theme-dark relative -mt-(--nav-h) flex min-h-svh items-end overflow-hidden bg-background pt-(--nav-h) text-foreground"
    >
      {/* Oversized numeral, set as texture behind the message */}
      <span
        aria-hidden
        className="numeral pointer-events-none absolute -top-[0.08em] right-[-0.04em] text-[min(clamp(calc(1rem_+_208px),42vw,40rem),var(--cap,100vw))] leading-none text-ivory/[0.04] select-none"
      >
        404
      </span>

      <div className="container relative pb-20 md:pb-28">
        <SectionLabel className="mb-8">Error 404</SectionLabel>
        <RevealText
          as="h1"
          trigger="mount"
          lines={["This plot", <span key="m">isn&apos;t on <em>the map</em></span>]}
          className="display text-[min(clamp(calc(1rem_+_28px),7vw,6.5rem),var(--cap,100vw))]"
        />
        <FadeUp trigger="mount" delay={0.35} className="mt-10 max-w-md">
          <p className="body-editorial">
            The page you&apos;re looking for has moved or never existed. Every
            verified estate is still in the showroom.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/listings" className="pill pill-gold">
              Visit the showroom
            </Link>
            <Link href="/" className="pill pill-ghost">
              Return home
            </Link>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
