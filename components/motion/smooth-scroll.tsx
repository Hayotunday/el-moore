"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Inertial smooth scrolling (Lenis). Native scroll position is still the
 * source of truth, so framer-motion's useScroll/whileInView keep working.
 *
 * Off entirely under prefers-reduced-motion, and on touch-first devices:
 * phones already scroll with native momentum (which Lenis leaves alone), so
 * there it would only add a per-frame loop competing with the scroll. Wheel input is left native
 * inside dialogs/drawers and while a modal has locked body scroll
 * (react-remove-scroll marks <body data-scroll-locked>), so overlays scroll
 * themselves and the page behind them stays put.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    const start = () => {
      lenis = new Lenis({
        autoRaf: true,
        anchors: { offset: -72 },
        duration: 1.1,
        easing: (t) => 1 - Math.pow(1 - t, 4),
        prevent: (node) =>
          document.body.hasAttribute("data-scroll-locked") ||
          !!node.closest('[role="dialog"], [data-vaul-drawer], [data-lenis-prevent]'),
      });
    };
    const stop = () => {
      lenis?.destroy();
      lenis = null;
    };

    if (!media.matches) start();
    const onChange = () => (media.matches ? stop() : !lenis && start());
    media.addEventListener("change", onChange);
    return () => {
      media.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  return null;
}
