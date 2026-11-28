"use client";

import { useEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/useMediaQuery";

type Gsap = typeof import("@/lib/gsap");

/**
 * Runs `setup` with GSAP once the visitor has scrolled and `ref` comes within
 * 400px of the viewport.
 * GSAP is fetched on demand, so pages without these sections never load it.
 * Skipped entirely with reduced motion (content is styled to read as final).
 * `setup` may return a cleanup; it re-runs when `deps` change.
 */
export function useGsap(
  ref: RefObject<HTMLElement | null>,
  setup: (lib: Gsap, el: HTMLElement) => (() => void) | void,
  deps: unknown[] = []
) {
  const latest = useRef(setup);
  useEffect(() => {
    latest.current = setup;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    let cleanup: (() => void) | void;
    let cancelled = false;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        import("@/lib/gsap").then((lib) => {
          if (cancelled) return;
          cleanup = latest.current(lib, el);
        });
      },
      { rootMargin: "400px 0px" }
    );

    // These are scroll effects, so nothing loads until the visitor scrolls:
    // a section sitting just below the first screen no longer pulls GSAP
    // into the initial page load. (A restored scroll position counts.)
    const onFirstScroll = () => io.observe(el);
    if (window.scrollY > 0) io.observe(el);
    else window.addEventListener("scroll", onFirstScroll, { once: true, passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onFirstScroll);
      io.disconnect();
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, ...deps]);
}
