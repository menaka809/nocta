"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { prefersReducedMotion } from "@/lib/useMediaQuery";
import { onFirstInteraction } from "@/lib/firstInteraction";

type ScrollOptions = { offset?: number; immediate?: boolean };

type LenisCtx = {
  /** Smoothly scroll to a selector or a page offset. Falls back to native. */
  scrollTo: (target: string | number, options?: ScrollOptions) => void;
  /**
   * Click handler for "/#section" links. On the home page it scrolls there
   * smoothly and moves keyboard focus to the section; elsewhere it lets the
   * link navigate normally (and the hash is picked up on arrival).
   */
  onSectionLink: (href: string, after?: () => void) => (e: MouseEvent) => void;
  /** Freeze page scrolling while a dialog or menu is open. */
  lock: (locked: boolean) => void;
};

const Ctx = createContext<LenisCtx>({
  scrollTo: () => {},
  onSectionLink: () => () => {},
  lock: () => {},
});
export const useLenis = () => useContext(Ctx);

/** Move keyboard focus to a section without a native scroll jump. */
function focusSection(el: HTMLElement) {
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/**
 * Lenis smooth scrolling, on its own RAF loop. It scrolls the window, so
 * native scroll events (and GSAP's ScrollTrigger in the sections that load it) keep
 * working. Off entirely with reduced motion (native scrolling instead).
 * GSAP isn't imported here, which keeps it out of every page's first load.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const ref = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;

    // Lenis (and its animation-frame loop) starts on the first interaction,
    // not at page load; until then the page scrolls natively.
    let lenis: Lenis | null = null;
    const cancel = onFirstInteraction(() => {
      lenis = new Lenis({
        duration: 1.3, // slower, weightier than a default site
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
        autoRaf: true,
      });
      ref.current = lenis;
    });

    return () => {
      cancel();
      lenis?.destroy();
      ref.current = null;
    };
  }, []);

  const scrollTo = useCallback<LenisCtx["scrollTo"]>((target, options) => {
    // Resolve selectors from the live layout; Lenis' cached position is stale
    // right after a route change or a native hash jump.
    let top: number;
    if (typeof target === "number") {
      top = target;
    } else {
      const el = document.querySelector<HTMLElement>(target);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // data-scroll-align="center" lands the element in the middle of the screen.
      const centre =
        el.dataset.scrollAlign === "center"
          ? Math.max(0, (window.innerHeight - rect.height) / 2)
          : 0;
      top = rect.top + window.scrollY - centre + (options?.offset ?? 0);
    }
    top = Math.max(0, top);

    const lenis = ref.current;
    if (lenis && !options?.immediate) {
      lenis.scrollTo(top, { duration: 1.4 });
      return;
    }
    window.scrollTo({ top, behavior: "instant" });
    lenis?.resize();
  }, []);

  const onSectionLink = useCallback<LenisCtx["onSectionLink"]>(
    (href, after) => (e) => {
      after?.();
      const hash = href.slice(href.indexOf("#"));
      if (pathname !== "/" || !hash.startsWith("#")) return; // normal navigation
      const el = document.querySelector<HTMLElement>(hash);
      if (!el) return;
      e.preventDefault();
      scrollTo(hash);
      focusSection(el);
      history.replaceState(null, "", hash);
    },
    [pathname, scrollTo]
  );

  const lock = useCallback<LenisCtx["lock"]>((locked) => {
    const lenis = ref.current;
    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    } else {
      document.documentElement.style.overflow = locked ? "hidden" : "";
    }
  }, []);

  // After every route change: sync Lenis to wherever the router left the page
  // (top for a new page, the old spot on Back), or land on "/#section".
  useEffect(() => {
    const id = window.setTimeout(() => {
      const lenis = ref.current;
      lenis?.resize();
      const hash = window.location.hash;
      const el = hash.length > 1 ? document.querySelector<HTMLElement>(hash) : null;
      if (el) {
        scrollTo(hash, { immediate: true });
        focusSection(el);
      } else {
        lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
      }
    }, 60);
    return () => window.clearTimeout(id);
  }, [pathname, scrollTo]);

  const value = useMemo(
    () => ({ scrollTo, onSectionLink, lock }),
    [scrollTo, onSectionLink, lock]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
