"use client";

import SectionLabel from "@/components/ui/section-label";
import RevealText from "@/components/motion/reveal-text";
import RevealImage from "@/components/motion/reveal-image";
import Parallax from "@/components/motion/parallax";
import DrawLine from "@/components/motion/draw-line";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { EASE_EDITORIAL } from "@/components/motion/ease";
import { photos } from "@/lib/photos";

const steps = [
  {
    title: "Browse verified listings",
    body: "Every property in the showroom has already cleared title verification before it's published.",
  },
  {
    title: "Schedule an inspection",
    body: "Visit the property in person with our team, Monday to Friday, at a time that works for you.",
  },
  {
    title: "Secure with our sales team",
    body: "Choose outright payment or an installment plan, and sign with full documentation support.",
  },
  {
    title: "Receive your digital title",
    body: "Your ownership documents are uploaded to your personal Vault, ready whenever you need them.",
  },
];

/** The Process — statement + steps left, overlapping photographs right. */
export default function Process() {
  const reduce = useReducedMotion();
  return (
    <section
      id="process"
      aria-label="How you own with El-Moore"
      className="container grid gap-16 py-28 md:py-40 lg:grid-cols-12 lg:gap-8"
    >
      <div className="flex flex-col lg:col-span-5">
        <SectionLabel className="mb-8">The Process</SectionLabel>
        <RevealText
          lines={[
            "How you",
            <span key="o">
              <em>own</em> with
            </span>,
            <span key="e" className="whitespace-nowrap">El-Moore</span>,
          ]}
          className="display text-[min(clamp(calc(1rem_+_24px),4.5vw,4.25rem),var(--cap,100vw))]"
        />
        <DrawLine className="mt-12" />
        <ol className="flex flex-col">
          {steps.map((step, i) => (
            <motion.li
              key={step.title}
              className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-hairline py-6"
              initial={{ opacity: 0, transform: `translateY(${reduce ? 0 : 18}px)` }}
              whileInView={{ opacity: 1, transform: "translateY(0px)" }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.8, ease: EASE_EDITORIAL, delay: i * 0.08 }}
            >
                <span className="label pt-0.5 text-caption text-gold">
                  ({String(i + 1).padStart(2, "0")})
                </span>
                <div>
                  <h3 className="text-body font-medium">{step.title}</h3>
                  <p className="mt-1.5 text-callout leading-relaxed text-text-2">{step.body}</p>
                </div>
            </motion.li>
          ))}
        </ol>
      </div>

      {/* Large frame with a smaller one overlapping its left edge */}
      <div className="relative min-h-[28rem] lg:col-span-6 lg:col-start-7 lg:min-h-[44rem]">
        <RevealImage
          src={photos.residenceDriveway.src}
          alt={photos.residenceDriveway.alt}
          sizes="(min-width: 1024px) 40vw, 82vw"
          direction="left"
          className="absolute inset-y-0 right-0 w-[82%]"
        />
        <Parallax speed={80} className="absolute bottom-[12%] left-0 z-10 w-[46%]">
          <RevealImage
            src={photos.residenceMarble.src}
            alt={photos.residenceMarble.alt}
            sizes="(min-width: 1024px) 23vw, 46vw"
            direction="up"
            delay={0.3}
            className="aspect-4/3 w-full"
          />
        </Parallax>
      </div>
    </section>
  );
}
