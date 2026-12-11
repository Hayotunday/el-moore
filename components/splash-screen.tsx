"use client";

import { useEffect, useState } from "react";
import Photo from "@/components/ui/photo";
import logoOnDark from "@/public/assets/el-moore-1.png";

/** How long the splash holds before it starts fading out (ms). */
export const SPLASH_MS = 1300;
const SPLASH_REDUCED_MS = 200;
const FADE_MS = 600;

// performance.now() at which the splash begins to fade. Stays 0 when the
// splash never ran (client-side navigation), so intros start immediately.
let splashFadeAt = 0;

/**
 * Seconds until the splash starts fading — page intros use this as their
 * delay so they begin exactly as the splash lifts, and never wait on a
 * client-side navigation where no splash is shown.
 */
export function splashRemaining(): number {
  return Math.max(0, splashFadeAt - performance.now()) / 1000;
}

export default function SplashScreen() {
  const [hide, setHide] = useState(false);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduceMotion ? SPLASH_REDUCED_MS : SPLASH_MS;
    splashFadeAt = performance.now() + hold;
    const hideTimer = setTimeout(() => setHide(true), hold);
    const unmountTimer = setTimeout(() => setMounted(false), hold + FADE_MS);
    return () => {
      clearTimeout(hideTimer);
      clearTimeout(unmountTimer);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-200 flex items-center justify-center bg-forest-950 transition-opacity duration-600 ${
        hide ? "opacity-0" : "opacity-100"
      }`}
    >
      <Photo src={logoOnDark} alt="El-Moore" width={480} quality={82} placeholder="empty" priority className="h-auto w-[min(240px,55vw)]" />
    </div>
  );
}
