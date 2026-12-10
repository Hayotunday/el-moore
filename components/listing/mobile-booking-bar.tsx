"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { formatCurrency } from "@/lib/utils";
import type { Property } from "@/lib/api/types";

/**
 * Phones only: the booking card sits far down the page, so once the visitor
 * scrolls past the title this bar keeps the price and the action in reach.
 * It steps aside while the booking card itself is on screen.
 */
export default function MobileBookingBar({
  property,
  targetId,
}: {
  property: Property;
  targetId: string;
}) {
  const reduce = useReducedMotion();
  const [scrolledIn, setScrolledIn] = useState(false);
  const [cardVisible, setCardVisible] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolledIn(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const card = document.getElementById(targetId);
    const io = card
      ? new IntersectionObserver(([e]) => setCardVisible(e.isIntersecting), { threshold: 0.15 })
      : null;
    if (card) io!.observe(card);
    return () => {
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
    };
  }, [targetId]);

  const show = scrolledIn && !cardVisible && property.status !== "SOLD";

  // Lift floating buttons (the chat FAB) above the bar while it's up.
  useEffect(() => {
    const html = document.documentElement;
    const mq = window.matchMedia("(max-width: 1023.98px)");
    // Measured, not assumed: the bar grows with the reader's text size.
    const sync = () =>
      show && mq.matches && barRef.current
        ? html.style.setProperty("--bottom-bar", `${barRef.current.offsetHeight}px`)
        : html.style.removeProperty("--bottom-bar");
    sync();
    const raf = requestAnimationFrame(sync);
    const ro = new ResizeObserver(sync);
    if (barRef.current) ro.observe(barRef.current);
    mq.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", sync);
      html.style.removeProperty("--bottom-bar");
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="bar"
          ref={barRef}
          className="theme-dark glass-forest fixed inset-x-0 bottom-0 z-40 border-t border-hairline pb-[env(safe-area-inset-bottom)] lg:hidden"
          initial={reduce ? { opacity: 0 } : { y: "100%" }}
          animate={reduce ? { opacity: 1 } : { y: 0 }}
          exit={reduce ? { opacity: 0 } : { y: "100%" }}
          transition={{ type: "spring", bounce: 0, duration: 0.45 }}
        >
          <div className="container flex min-h-19 items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="ui-caps truncate text-caption text-text-3">{property.title}</p>
              <p className="numeral mt-0.5 text-[1.2rem] text-gold">{formatCurrency(property.price)}</p>
            </div>
            <a href={`#${targetId}`} className="pill pill-gold shrink-0 active:scale-[0.97]">
              Request inspection
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
