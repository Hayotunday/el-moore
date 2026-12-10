"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";

interface ParallaxProps {
  children: ReactNode;
  /** Pixels of drift across the element's pass through the viewport.
   *  Positive drifts up (slower than scroll feels "further away"). */
  speed?: number;
  className?: string;
}

/** Scroll-linked vertical drift. Disabled under reduced motion. */
export default function Parallax({ children, speed = 60, className }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed]);

  return (
    // Positioned so useScroll can measure the target's offset correctly.
    <div ref={ref} className={cn("relative", className)}>
      <motion.div style={{ y: reduce ? 0 : y }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
