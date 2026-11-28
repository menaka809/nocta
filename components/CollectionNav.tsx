"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import type { Product } from "@/lib/products";
import { useLenis } from "./SmoothScroll";

/**
 * A fixed editorial index down the right edge, visible only while the
 * collection is on screen. Highlights the frame currently in view and lets the
 * visitor jump straight to any frame instead of scrolling the whole reel.
 */
export default function CollectionNav({ products }: { products: Product[] }) {
  const { scrollTo } = useLenis();
  const [active, setActive] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const moments = products.map((p) =>
      document.getElementById(p.slug)
    ).filter(Boolean) as HTMLElement[];
    if (!moments.length) return;

    // Which moment owns the centre of the viewport → active.
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    moments.forEach((m) => io.observe(m));

    // Show the index once the first frame drawing reaches mid-screen (not
    // while the collection intro above it is being read), until the last
    // moment scrolls away.
    const firstFrame =
      moments[0].querySelector<HTMLElement>("[data-frames]") ?? moments[0];
    const last = moments[moments.length - 1];
    const visIo = new IntersectionObserver(
      () => {
        const r1 = firstFrame.getBoundingClientRect();
        const r2 = last.getBoundingClientRect();
        setVisible(r1.top < window.innerHeight * 0.5 && r2.bottom > window.innerHeight * 0.4);
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }
    );
    moments.forEach((m) => visIo.observe(m));

    return () => {
      io.disconnect();
      visIo.disconnect();
    };
  }, [products]);

  return (
    <AnimatePresence>
      {visible && (
        <m.nav
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.6, ease: [0.65, 0.05, 0.1, 1] }}
          className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 lg:block"
          aria-label="Collection index"
        >
          <ul className="flex flex-col gap-5">
            {products.map((p, i) => {
              const isActive = active === p.slug;
              return (
                <li key={p.slug}>
                  <button
                    type="button"
                    aria-label={`${p.name}, frame ${i + 1} of ${products.length}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => scrollTo(`#${p.slug}`, { offset: 0 })}
                    className="group flex min-h-8 items-center justify-end gap-3"
                  >
                    <span
                      aria-hidden
                      className={`whitespace-nowrap text-[11px] uppercase tracking-editorial transition-all duration-500 ${
                        isActive
                          ? "text-offwhite opacity-100"
                          : "text-muted opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")} · {p.name}
                    </span>
                    <span className="relative flex h-3 w-3 items-center justify-center">
                      <span
                        className={`rounded-full transition-all duration-500 ${
                          isActive
                            ? "h-3 w-3 border border-accent"
                            : "h-1.5 w-1.5 bg-muted/50 group-hover:bg-muted"
                        }`}
                      />
                      {isActive && (
                        <span className="absolute h-1 w-1 rounded-full bg-accent" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </m.nav>
      )}
    </AnimatePresence>
  );
}
