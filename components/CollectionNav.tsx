"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PRODUCTS } from "@/lib/products";
import { useLenis } from "./SmoothScroll";

/**
 * A fixed editorial index down the right edge, visible only while the
 * collection is on screen. Highlights the frame currently in view and lets the
 * visitor jump straight to any frame instead of scrolling the whole reel.
 */
export default function CollectionNav() {
  const { scrollTo } = useLenis();
  const [active, setActive] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const moments = PRODUCTS.map((p) =>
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

    // Show the index only while any moment is on screen.
    const first = moments[0];
    const last = moments[moments.length - 1];
    const visIo = new IntersectionObserver(
      () => {
        const r1 = first.getBoundingClientRect();
        const r2 = last.getBoundingClientRect();
        setVisible(r1.top < window.innerHeight * 0.6 && r2.bottom > window.innerHeight * 0.4);
      },
      { threshold: [0, 0.1, 1] }
    );
    moments.forEach((m) => visIo.observe(m));

    return () => {
      io.disconnect();
      visIo.disconnect();
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.6, ease: [0.65, 0.05, 0.1, 1] }}
          className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 lg:block"
          aria-label="Collection index"
        >
          <ul className="flex flex-col gap-5">
            {PRODUCTS.map((p, i) => {
              const isActive = active === p.slug;
              return (
                <li key={p.slug}>
                  <button
                    onClick={() => scrollTo(`#${p.slug}`, { offset: 0 })}
                    className="group flex items-center justify-end gap-3"
                  >
                    <span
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
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
