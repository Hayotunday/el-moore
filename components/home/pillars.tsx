"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
// Used only by the hidden parts below; uncomment together with them.
// import SectionLabel from "@/components/ui/section-label";
// import RevealText from "@/components/motion/reveal-text";
// import RevealImage from "@/components/motion/reveal-image";
// import FadeUp from "@/components/motion/fade-up";
import { EASE_EDITORIAL } from "@/components/motion/ease";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/photo";
import { photos } from "@/lib/photos";

const pillars = [
  {
    title: ["Verified", "Titles"],
    body: "Every C of O and Governor's Consent checked and documented before a property is listed.",
    href: "/listings",
  },
  {
    title: ["The Digital", "Vault"],
    body: "Encrypted, permanent storage for your titles and survey plans — accessible anywhere.",
    href: "/saved",
  },
  {
    title: ["ROI", "Forecasting"],
    body: "Model your projected return before you commit, using real regional data.",
    href: "/calculator",
  },
  {
    title: ["The", "Academy"],
    body: "Masterclasses on title law and land use, written for buyers, not lawyers.",
    href: "/blog",
  },
];

/**
 * What You Get — (a) a split-screen statement, then (b) the four pillars as
 * translucent arch-topped panels over a dimmed interior photograph.
 */
export default function Pillars() {
  const reduce = useReducedMotion();

  return (
    <section aria-label="What every El-Moore client owns">
      {/* Hidden for now: (a) the split statement ("A vision of verified
          ownership"). Uncomment to bring it back.
      <div className="grid lg:min-h-[85vh] lg:grid-cols-2">
        <RevealImage
          src={photos.poolVilla.src}
          alt={photos.poolVilla.alt}
          sizes="(min-width: 1024px) 50vw, 100vw"
          direction="right"
          className="aspect-4/3 lg:aspect-auto"
        />
        <div className="container flex flex-col justify-center gap-8 py-20 lg:max-w-none lg:px-16 xl:px-24">
          <SectionLabel>What You Get</SectionLabel>
          <RevealText
            lines={["A vision of", <em key="v">verified</em>, "ownership"]}
            className="display text-[min(clamp(calc(1rem_+_24px),4.8vw,4.5rem),var(--cap,100vw))]"
          />
          <FadeUp delay={0.2} className="flex flex-col gap-7">
            <p className="body-editorial">
              Four things every El-Moore client owns from the day they sign — so
              your investment is protected long after the keys change hands.
            </p>
            <div>
              <Link href="/listings" className="pill pill-ivory">
                Browse Listings
              </Link>
            </div>
          </FadeUp>
        </div>
      </div>
      */}

      {/* (b) Pillar panels over a dimmed interior */}
      <div className="relative overflow-hidden py-20 md:py-28">
        <Photo src={photos.villaDusk.src} alt="" aria-hidden fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-forest-950/70" />

        <div className="container relative">
          {/* Hidden for now: the intro line above the panels. Uncomment to bring it back.
          <FadeUp className="mb-14 ml-auto max-w-sm md:mb-20">
            <p className="text-body leading-relaxed text-ivory/85">
              At El-Moore, we believe a title is more than paper — it is your
              family&apos;s security, held to a standard you can inspect.
            </p>
          </FadeUp>
          */}

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {pillars.map((p, i) => (
              <motion.li
                key={p.href}
                className={cn(i % 2 === 1 && "lg:mt-24")}
                initial={{ opacity: 0, transform: `translateY(${reduce ? 0 : 40}px)` }}
                whileInView={{ opacity: 1, transform: "translateY(0px)" }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.9, ease: EASE_EDITORIAL, delay: i * 0.1 }}
              >
                <Link
                  href={p.href}
                  className="arch-top glass-panel group flex min-h-80 flex-col items-center px-6 pt-16 pb-6 text-center transition-[background-color] duration-300 hover:bg-forest-900/70"
                >
                  <h3 className="font-serif text-[1.4rem] leading-[1.1] font-light uppercase italic">
                    {p.title[0]}
                    <br />
                    {p.title[1]}
                  </h3>
                  <p className="mt-5 max-w-[24ch] text-footnote leading-relaxed text-ivory/80">
                    {p.body}
                  </p>
                  <span className="label mt-auto self-end pt-10 text-caption text-ivory/70 transition-colors group-hover:text-gold">
                    ({i + 1})
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
