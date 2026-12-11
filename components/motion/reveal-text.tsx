"use client";

import type { ReactNode } from "react";
import { motion, type Variants } from "framer-motion";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";
import { EASE_EDITORIAL } from "./ease";

type Tag = "h1" | "h2" | "h3" | "p" | "div";

interface RevealTextProps {
  /** One entry per visual line — each slides up from behind its own mask. */
  lines: ReactNode[];
  as?: Tag;
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  /** "view" reveals on scroll-in (once); "mount" reveals immediately. */
  trigger?: "view" | "mount";
  /** With trigger="mount": hold the hidden state until this turns true. */
  play?: boolean;
}

/**
 * Masked line-by-line headline reveal. Under reduced motion the lines
 * simply cross-fade in place — no vertical travel.
 */
export default function RevealText({
  lines,
  as = "h2",
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
  trigger = "view",
  play = true,
}: RevealTextProps) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as];

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  // Whole `transform` strings (not y/scale shorthands) so framer-motion hands
  // the animation to the compositor: it keeps playing smoothly while scrolling.
  const line: Variants = reduce
    ? {
        // transform is reset too: the server rendered the full-motion hidden state.
        hidden: { opacity: 0, transform: "translateY(0%)" },
        visible: { opacity: 1, transform: "translateY(0%)", transition: { duration: 0.4 } },
      }
    : {
        hidden: { transform: "translateY(110%)" },
        visible: { transform: "translateY(0%)", transition: { duration: 0.95, ease: EASE_EDITORIAL } },
      };

  const playProps =
    trigger === "mount"
      ? { animate: play ? "visible" : "hidden" }
      : { whileInView: "visible", viewport: { once: true, amount: 0.5 } };

  return (
    <MotionTag className={className} initial="hidden" variants={container} {...playProps}>
      {lines.map((content, i) => (
        // Padding keeps italic overhangs and descenders inside the mask.
        <span
          key={i}
          className="-mb-[0.12em] block overflow-hidden pr-[0.12em] pb-[0.12em]"
        >
          <motion.span className={cn("block", lineClassName)} variants={line}>
            {content}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}
