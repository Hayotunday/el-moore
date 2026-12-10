"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { Plus } from "lucide-react";
import SectionLabel from "@/components/ui/section-label";
import RevealText from "@/components/motion/reveal-text";
import FadeUp from "@/components/motion/fade-up";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "How is a title actually verified?",
    a: "Our team checks the Certificate of Occupancy or Governor's Consent against the relevant land registry, confirms there are no competing claims, and documents the chain of ownership before a property is ever listed for sale.",
  },
  {
    q: "Can I pay in installments?",
    a: "Yes — most properties support a structured installment plan alongside outright purchase. Your sales representative will walk you through the schedule and terms during the acquisition step.",
  },
  {
    q: "What happens after I sign?",
    a: "Your ownership documents — title, survey plan, and receipt — are uploaded to your personal Digital Vault, where you can access or download them at any time.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();

  return (
    <section id="faq" aria-label="Frequently asked questions" className="container grid gap-14 py-28 md:py-36 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <SectionLabel className="mb-8">Questions</SectionLabel>
        <RevealText
          lines={["Before you", <em key="r">reach out</em>]}
          className="display text-[min(clamp(calc(1rem_+_24px),4.5vw,4.25rem),var(--cap,100vw))]"
        />
        <FadeUp delay={0.2}>
          <p className="body-editorial mt-8">
            Still unsure about something? Our{" "}
            <Link href="/helpdesk" className="text-ivory underline underline-offset-4 hover:text-gold">
              helpdesk
            </Link>{" "}
            answers within one business day.
          </p>
        </FadeUp>
      </div>

      <FadeUp className="lg:col-span-6 lg:col-start-7 lg:pt-14">
        <ul className="border-t border-hairline">
          {faqs.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.q} className="border-b border-hairline">
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-7 text-left font-serif text-[1.2rem] font-light transition-opacity hover:opacity-80 md:text-[1.4rem]"
                  >
                    {item.q}
                    <Plus
                      className={cn(
                        "h-4 w-4 shrink-0 text-gold transition-transform duration-300",
                        isOpen && "rotate-45",
                      )}
                      strokeWidth={1.5}
                    />
                  </button>
                </h3>
                {/* Height animates from its current value, so rapid toggles
                    reverse smoothly mid-flight. */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-a-${i}`}
                      role="region"
                      aria-labelledby={`faq-q-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={
                        reduce
                          ? { duration: 0.15 }
                          : { type: "spring", bounce: 0, duration: 0.5 }
                      }
                      className="overflow-hidden"
                    >
                      <p className="max-w-[52ch] pb-7 text-body leading-relaxed text-text-2">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </FadeUp>
    </section>
  );
}
