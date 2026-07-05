"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { useCart, selectCount } from "@/lib/cart";
import { PRODUCTS, formatPrice } from "@/lib/products";

const lux = [0.65, 0.05, 0.1, 1] as const;

const overlay: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.4, ease: lux, staggerChildren: 0.06, delayChildren: 0.15 },
  },
  exit: { opacity: 0, transition: { duration: 0.3, ease: lux } },
};
const item: Variants = {
  hidden: { y: 24, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.6, ease: lux } },
};

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const open = useCart((s) => s.open);
  const hydrated = useCart((s) => s.hydrated);
  const count = useCart(selectCount);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu once we reach the desktop layout.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && setMenuOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: lux, delay: 0.2 }}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-700 ${
          scrolled && !menuOpen ? "bg-bg/70 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-5 md:px-10">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="font-display text-xl font-medium tracking-[0.15em] text-offwhite"
          >
            NOCTA
          </Link>

          <nav className="hidden items-center gap-10 md:flex">
            {[
              { label: "Collection", href: "/#collection" },
              { label: "The House", href: "/#house" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="relative text-xs uppercase tracking-editorial text-muted transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all after:duration-500 after:ease-[cubic-bezier(0.65,0.05,0.1,1)] hover:text-offwhite hover:after:w-full"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-5">
            <button
              onClick={open}
              className="group flex items-center gap-3 text-xs uppercase tracking-editorial text-offwhite"
              aria-label="Open bag"
            >
              <span className="hidden transition-colors group-hover:text-accent sm:inline">
                Bag
              </span>
              <span
                className={`relative flex h-7 w-7 items-center justify-center rounded-full border text-[11px] tabular-nums transition-all duration-500 ${
                  hydrated && count > 0
                    ? "border-accent/60 text-accent"
                    : "border-border text-muted group-hover:border-muted"
                }`}
              >
                {hydrated ? count : 0}
                {hydrated && count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                    className="pointer-events-none absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent"
                  />
                )}
              </span>
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="relative flex h-6 w-6 items-center justify-center md:hidden"
            >
              <span
                className={`absolute h-px w-6 bg-offwhite transition-all duration-500 ease-[cubic-bezier(0.65,0.05,0.1,1)] ${
                  menuOpen ? "rotate-45" : "-translate-y-1.5"
                }`}
              />
              <span
                className={`absolute h-px w-6 bg-offwhite transition-all duration-500 ease-[cubic-bezier(0.65,0.05,0.1,1)] ${
                  menuOpen ? "-rotate-45" : "translate-y-1.5"
                }`}
              />
            </button>
          </div>
        </div>
        <div
          className={`mx-auto max-w-[1400px] transition-opacity duration-700 ${
            scrolled && !menuOpen ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="rule-gold" />
        </div>
      </motion.header>

      {/* Full-screen mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            variants={overlay}
            initial="hidden"
            animate="show"
            exit="exit"
            data-lenis-prevent
            className="fixed inset-0 z-40 flex flex-col justify-between bg-bg px-6 pb-10 pt-28 md:hidden"
          >
            <nav className="flex flex-col">
              {[
                { label: "Collection", href: "/#collection" },
                { label: "The House", href: "/#house" },
              ].map((l) => (
                <motion.div key={l.href} variants={item}>
                  <Link
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-2 font-display text-5xl font-medium tracking-tight text-offwhite transition-colors hover:text-accent"
                  >
                    {l.label}
                  </Link>
                </motion.div>
              ))}

              <motion.div variants={item} className="rule-gold my-8" />

              <motion.p
                variants={item}
                className="mb-4 text-xs uppercase tracking-editorial text-accent"
              >
                The Frames
              </motion.p>
              {PRODUCTS.map((p) => (
                <motion.div key={p.slug} variants={item}>
                  <Link
                    href={`/products/${p.slug}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between border-b border-border py-4"
                  >
                    <span className="font-display text-xl text-offwhite">
                      {p.name}
                    </span>
                    <span className="text-sm text-muted">
                      {formatPrice(p.price)}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <motion.p
              variants={item}
              className="text-xs uppercase tracking-editorial text-muted"
            >
              Milan · New York · Tokyo
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
