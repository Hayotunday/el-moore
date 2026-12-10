"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type Phase = { from: string; arrived: boolean } | null;

/**
 * Feedback from the moment a link is pressed, not from when the next page's
 * code arrives (which, on a slow connection before prefetch lands, can be
 * seconds). One gold hairline under the navbar runs from the click until the
 * new page's content is on screen; app/(storefront)/loading.tsx marks the
 * in-between state with [data-route-loading]. The CSS waits 150ms before
 * showing it, so prefetched (instant) navigations never flash.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>(null);

  // The URL has moved on: from here, wait only while a loading state shows.
  if (phase && !phase.arrived && pathname !== phase.from) {
    setPhase({ ...phase, arrived: true });
  }

  // Capture phase: runs before next/link handles (and prevents) the click.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = (e.target as Element | null)?.closest?.(
        "a[href]",
      ) as HTMLAnchorElement | null;
      if (
        !a ||
        (a.target && a.target !== "_self") ||
        a.hasAttribute("download")
      )
        return;
      const url = new URL(a.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        url.pathname === window.location.pathname
      )
        return;
      setPhase({ from: window.location.pathname, arrived: false });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!phase) return;
    const done = () => setPhase(null);
    // Safety net: a click that something else cancelled must not leave it up.
    const giveUp = window.setTimeout(done, 15_000);
    if (!phase.arrived) return () => window.clearTimeout(giveUp);

    let raf = 0;
    const observer = new MutationObserver(() => check());
    const check = () => {
      if (document.querySelector("[data-route-loading]")) return;
      observer.disconnect();
      raf = requestAnimationFrame(done);
    };
    observer.observe(document.body, { childList: true, subtree: true });
    raf = requestAnimationFrame(check);
    return () => {
      window.clearTimeout(giveUp);
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [phase]);

  return phase ? <span aria-hidden className="route-progress" /> : null;
}
