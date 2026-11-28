"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};

/**
 * The page's query string. The server (and hydration) see "", then the real
 * value is applied in place: unlike useSearchParams on a static page, nothing
 * is thrown away and rendered a second time, so the first paint stays the
 * largest one.
 */
export function useLocationSearch(): string {
  return useSyncExternalStore(subscribe, () => window.location.search, () => "");
}
