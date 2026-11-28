"use client";

import { useSyncExternalStore } from "react";

/**
 * Live media-query match. Renders `serverValue` on the server and during
 * hydration, then follows the query (including OS setting changes).
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue
  );
}

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** One-off check of the OS "reduce motion" setting (client only). */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION).matches;
}
