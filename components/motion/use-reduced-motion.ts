"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

/**
 * Hydration-safe reduced-motion flag. framer-motion's own hook returns null
 * on the server and the real value on the client's first render, so any
 * style derived from it mismatches the server HTML. This reports `false`
 * while hydrating (matching the server), then the real preference — and
 * keeps tracking it if the user changes the setting.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
