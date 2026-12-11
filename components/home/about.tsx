"use client";

import Link from "next/link";
import SectionLabel from "@/components/ui/section-label";
import RevealText from "@/components/motion/reveal-text";
import RevealImage from "@/components/motion/reveal-image";
import Parallax from "@/components/motion/parallax";
import FadeUp from "@/components/motion/fade-up";
import { photos } from "@/lib/photos";

const marks = ["Registered Brokerage", "Verified Titles Only", "Lagos & Abuja Coverage"];

/**
 * Who We Are — three staggered columns: headline anchored low-left, a tall
 * portrait centre, copy high-right. The offsets are deliberate.
 */
export default function About() {
  return (
    <section
      id="who-we-are"
      className="container grid scroll-mt-(--nav-h) gap-12 py-28 md:py-40 lg:grid-cols-12 lg:gap-8"
    >
      <div className="flex flex-col justify-between gap-10 lg:col-span-4">
        <SectionLabel>Who We Are</SectionLabel>
        <RevealText
          lines={[
            <em key="a">Verify</em>,
            "before you",
            <em key="b">trust.</em>,
          ]}
          className="display text-[min(clamp(calc(1rem_+_28px),5.5vw,5rem),var(--cap,100vw))]"
        />
      </div>

      <Parallax speed={50} className="lg:col-span-4">
        <RevealImage
          src={photos.officeTower.src}
          alt={photos.officeTower.alt}
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="aspect-4/5 w-full"
        />
      </Parallax>

      <div className="flex flex-col gap-6 lg:col-span-4 lg:pl-6">
        <FadeUp className="flex flex-col gap-5">
          <p className="body-editorial">
            At El-Moore, we help people buy land and property without fear of
            being cheated.
          </p>
          <p className="body-editorial">
            El-Moore exists because too many Nigerians have paid for land that
            was never really theirs to buy.
          </p>
          <p className="body-editorial">
            Every title we offer is checked, documented, and held in a digital
            vault before it ever reaches a listing — so the only thing you have
            to decide is whether the property is right for you.
          </p>
          <div className="pt-3">
            <Link href="/about-us" className="pill pill-ivory">
              Our Story
            </Link>
          </div>
        </FadeUp>

        <FadeUp delay={0.15} className="mt-auto">
          <ul className="flex flex-col">
            {marks.map((mark) => (
              <li
                key={mark}
                className="ui-caps flex items-center justify-between border-t border-hairline py-3.5 text-text-2"
              >
                {mark}
                <span className="h-1 w-1 rounded-full bg-gold" aria-hidden />
              </li>
            ))}
          </ul>
        </FadeUp>
      </div>
    </section>
  );
}
