"use client";

import { motion } from "framer-motion";
import type { StaticImageData } from "next/image";
import Photo from "@/components/ui/photo";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";
import { EASE_EDITORIAL } from "./ease";

type Direction = "up" | "down" | "left" | "right";

const hiddenClip: Record<Direction, string> = {
  up: "inset(100% 0% 0% 0%)", // opens upward from the bottom edge
  down: "inset(0% 0% 100% 0%)",
  left: "inset(0% 0% 0% 100%)", // opens leftward from the right edge
  right: "inset(0% 100% 0% 0%)",
};

interface RevealImageProps {
  /** A static import (gets a blur placeholder) or a URL. */
  src: string | StaticImageData;
  alt: string;
  className?: string;
  imgClassName?: string;
  direction?: Direction;
  delay?: number;
  trigger?: "view" | "mount";
  /** Set on the image a user sees first (LCP) so it isn't lazy-loaded. */
  priority?: boolean;
  /** With trigger="mount": hold the hidden state until this turns true. */
  play?: boolean;
  /** Rendered width of the image, for the responsive srcset. */
  sizes?: string;
  quality?: number;
}

/**
 * Image that wipes open with a clip-path while the photo inside settles
 * from a slight zoom — the "window opening" reveal from the reference.
 * Reduced motion: a plain fade.
 */
export default function RevealImage({
  src,
  alt,
  className,
  imgClassName,
  direction = "up",
  delay = 0,
  trigger = "view",
  priority = false,
  play = true,
  sizes = "100vw",
  quality,
}: RevealImageProps) {
  const reduce = useReducedMotion();
  const transition = { duration: 1.2, ease: EASE_EDITORIAL, delay };

  const playProps =
    trigger === "mount"
      ? { animate: play ? "visible" : "hidden" }
      : { whileInView: "visible", viewport: { once: true, amount: 0.25 } };

  // The in-view trigger lives on an unclipped outer box: Chrome's
  // IntersectionObserver honours the target's own clip-path, so a fully
  // clipped element would never count as visible. Variants cascade inward.
  return (
    <motion.div className={cn("relative", className)} initial="hidden" {...playProps}>
      <motion.div
        className="absolute inset-0 overflow-hidden"
        variants={
          reduce
            ? {
                // clipPath is reset too: the server rendered the clipped state.
                hidden: { opacity: 0, clipPath: "inset(0% 0% 0% 0%)" },
                visible: { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.5, delay } },
              }
            : {
                hidden: { clipPath: hiddenClip[direction] },
                visible: { clipPath: "inset(0% 0% 0% 0%)", transition },
              }
        }
      >
        <motion.div
          className="absolute inset-0"
          variants={
            reduce
              ? { hidden: { transform: "scale(1)" }, visible: { transform: "scale(1)" } }
              : {
                  // Whole transform strings: compositor-run, smooth mid-scroll.
                  hidden: { transform: "scale(1.15)" },
                  visible: { transform: "scale(1)", transition: { ...transition, duration: 1.5 } },
                }
          }
        >
          <Photo
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            quality={quality}
            className={cn("object-cover", imgClassName)}
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
