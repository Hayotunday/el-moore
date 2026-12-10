"use client";

import AnimatedCounter from "@/components/animated-counter";
import SectionLabel from "@/components/ui/section-label";
import Parallax from "@/components/motion/parallax";
import FadeUp from "@/components/motion/fade-up";
import { cn } from "@/lib/utils";

interface StatsProps {
  liveListings: number;
  locations: number;
  assetsCurated: number;
}

type Stat = {
  value?: number;
  static?: string;
  unit?: string;
  caption: string;
  size: "lg" | "md";
  place: string;
  drift: number;
};

/**
 * By the numbers — figures scattered across an open field like a magazine
 * spread. No boxes, no icons; each figure drifts at its own parallax rate.
 */
export default function Stats({ liveListings, locations, assetsCurated }: StatsProps) {
  const stats: Stat[] = [
    {
      value: assetsCurated,
      unit: "assets",
      caption: "Curated across our Lagos and Abuja portfolio",
      size: "lg",
      place: "lg:col-start-1 lg:col-span-5 lg:row-start-2",
      drift: 30,
    },
    {
      value: 100,
      unit: "%",
      caption: "Of titles verified before listing — no exceptions",
      size: "md",
      place: "lg:col-start-6 lg:col-span-3 lg:row-start-1",
      drift: 70,
    },
    {
      value: liveListings,
      unit: "live",
      caption: "Listings available to inspect this month",
      size: "md",
      place: "lg:col-start-10 lg:col-span-3 lg:row-start-1",
      drift: 90,
    },
    {
      static: "24/7",
      caption: "Access to your documents in the Digital Vault",
      size: "lg",
      place: "lg:col-start-5 lg:col-span-4 lg:row-start-3",
      drift: 50,
    },
    {
      value: locations,
      unit: "cities",
      caption: "Locations covered by our verification team",
      size: "md",
      place: "lg:col-start-10 lg:col-span-3 lg:row-start-3",
      drift: 20,
    },
  ];

  return (
    <section aria-label="El-Moore by the numbers" className="container py-24 md:py-36">
      <SectionLabel className="mb-14 lg:mb-6">By the Numbers</SectionLabel>
      <div className="grid grid-cols-1 gap-x-8 gap-y-14 min-[21rem]:grid-cols-2 lg:grid-cols-12 lg:grid-rows-[auto_auto_auto] lg:gap-y-20">
        {stats.map((s, i) => (
          <Parallax key={s.caption} speed={s.drift} className={cn(s.place, s.size === "lg" && "min-[21rem]:col-span-2")}>
            <FadeUp delay={i * 0.08}>
              <p
                className={cn(
                  "numeral flex items-baseline gap-2",
                  s.size === "lg"
                    ? "text-[min(clamp(calc(1rem_+_48px),9vw,8rem),var(--cap,100vw))]"
                    : "text-[min(clamp(calc(1rem_+_32px),5.5vw,5rem),var(--cap,100vw))]",
                )}
              >
                {s.static ?? <AnimatedCounter value={s.value ?? 0} />}
                {s.unit && (
                  <span className="font-serif text-body font-light italic tracking-normal text-text-3">
                    {s.unit}
                  </span>
                )}
              </p>
              <p className="mt-3 max-w-[22ch] text-footnote leading-relaxed text-text-2">
                {s.caption}
              </p>
            </FadeUp>
          </Parallax>
        ))}
      </div>
    </section>
  );
}
