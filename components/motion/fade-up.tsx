"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { EASE_EDITORIAL } from "./ease";

/** Small supporting content (body copy, buttons) arriving after a headline. */
export default function FadeUp({
  children,
  className,
  delay = 0,
  trigger = "view",
  play = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  trigger?: "view" | "mount";
  /** With trigger="mount": hold the hidden state until this turns true. */
  play?: boolean;
}) {
  const reduce = useReducedMotion();
  const visible = {
    opacity: 1,
    transform: "translateY(0px)",
    transition: { duration: 0.8, ease: EASE_EDITORIAL, delay },
  };
  return (
    <motion.div
      className={className}
      // A whole transform string, so the compositor runs it (smooth mid-scroll).
      initial={{ opacity: 0, transform: `translateY(${reduce ? 0 : 18}px)` }}
      {...(trigger === "mount"
        ? { animate: play ? visible : undefined }
        : { whileInView: visible, viewport: { once: true, amount: 0.3 } })}
    >
      {children}
    </motion.div>
  );
}
