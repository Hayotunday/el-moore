"use client";

import { useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

/*
 * Scroll-linked motion that never fights the scroll.
 *
 * Mobile browsers scroll on the compositor thread. A transform computed in
 * JavaScript from the scroll position lands a frame late, so the element
 * wobbles against the page (very visible on Android). Where the browser
 * supports CSS scroll-driven animations, the drift is declared in CSS
 * (globals.css, "Scroll-driven drift") and runs on the compositor in lockstep
 * with the scroll. Elsewhere it falls back to framer-motion only for a mouse
 * or trackpad; touch screens without support simply get no drift. Reduced
 * motion turns all of it off (in CSS and here).
 */

const FALLBACK_QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(FALLBACK_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const needsJsFallback = () =>
  !CSS.supports("animation-timeline: view()") && window.matchMedia(FALLBACK_QUERY).matches;

/** True only where scroll effects must be driven from JavaScript. */
function useJsScrollFallback(): boolean {
  return useSyncExternalStore(subscribe, needsJsFallback, () => false);
}

interface ParallaxProps {
  children: ReactNode;
  /** Pixels of drift across the element's pass through the viewport.
   *  Positive drifts up (slower than the scroll: feels further away). */
  speed?: number;
  className?: string;
}

/** Vertical drift while the element crosses the viewport. */
export function Parallax({ children, speed = 60, className }: ParallaxProps) {
  if (useJsScrollFallback()) {
    return (
      <JsParallax speed={speed} className={className}>
        {children}
      </JsParallax>
    );
  }
  return (
    <div className={cn("parallax-scope relative", className)}>
      <div className="parallax h-full w-full" style={{ "--drift": `${speed}px` } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}

function JsParallax({ children, speed, className }: Required<Omit<ParallaxProps, "className">> & { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  return (
    // Positioned so useScroll can measure the target's offset correctly.
    <div ref={ref} className={cn("relative", className)}>
      <motion.div style={{ y }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

interface PageTopDriftProps {
  children?: ReactNode;
  /** Drift reached once the page has scrolled one viewport height, as a
   *  percentage of the element's own height (e.g. "18%" or "-35%"). */
  to: string;
  className?: string;
}

/** Drift tied to the first screen of scroll: for a hero at the top of the page. */
export function PageTopDrift({ children, to, className }: PageTopDriftProps) {
  if (useJsScrollFallback()) {
    return (
      <JsPageTopDrift to={to} className={className}>
        {children}
      </JsPageTopDrift>
    );
  }
  return (
    <div className={cn("page-top-drift", className)} style={{ "--drift": to } as CSSProperties}>
      {children}
    </div>
  );
}

function JsPageTopDrift({ children, to, className }: PageTopDriftProps) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (v) => `calc(${to} * ${Math.min(1, v / window.innerHeight)})`);
  return (
    <motion.div style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}
