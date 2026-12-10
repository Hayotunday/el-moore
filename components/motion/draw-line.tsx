"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";
import { EASE_EDITORIAL } from "./ease";

/** A hairline rule that draws itself left → right. */
export default function DrawLine({
  className,
  delay = 0,
  trigger = "view",
}: {
  className?: string;
  delay?: number;
  trigger?: "view" | "mount";
}) {
  const reduce = useReducedMotion();
  const visible = {
    scaleX: 1,
    opacity: 1,
    transition: { duration: reduce ? 0.3 : 1.1, ease: EASE_EDITORIAL, delay },
  };
  return (
    <motion.div
      aria-hidden
      className={cn("hairline h-px w-full origin-left", className)}
      initial={reduce ? { opacity: 0 } : { scaleX: 0 }}
      {...(trigger === "mount"
        ? { animate: visible }
        : { whileInView: visible, viewport: { once: true, amount: 1 } })}
    />
  );
}
