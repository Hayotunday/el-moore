"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";

/**
 * Lets a dark section tell the navbar it's underneath it, so the bar can
 * switch to its ivory-on-forest treatment exactly while it overlaps — and
 * not on a route basis, which misfires on loading and not-found states.
 */
const ATTR = "data-nav-over-dark";

export function useDarkUnderNav(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const html = document.documentElement;
    let io: IntersectionObserver;
    const observe = () => {
      io?.disconnect();
      const navH = parseFloat(getComputedStyle(html).getPropertyValue("--nav-h")) * 16 || 72;
      // A strip exactly the height of the navbar at the top of the viewport.
      io = new IntersectionObserver(
        ([entry]) => html.toggleAttribute(ATTR, entry.isIntersecting),
        { rootMargin: `0px 0px ${-(window.innerHeight - navH)}px 0px` },
      );
      io.observe(el);
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      io?.disconnect();
      window.removeEventListener("resize", observe);
      html.removeAttribute(ATTR);
    };
  }, [ref]);
}

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: [ATTR] });
  return () => mo.disconnect();
};

export function useNavOverDark() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.hasAttribute(ATTR),
    () => false,
  );
}
