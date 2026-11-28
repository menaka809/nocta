"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m, type Variants } from "framer-motion";
import { useCart, selectCount } from "@/lib/cart";
import { PRODUCTS, formatPrice } from "@/lib/products";
import { useLenis } from "./SmoothScroll";
import { useDialog } from "./useDialog";

const lux = [0.65, 0.05, 0.1, 1] as const;

const overlay: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.4, ease: lux, staggerChildren: 0.04, delayChildren: 0.1 },
  },
  exit: { opacity: 0, transition: { duration: 0.3, ease: lux } },
};
const item: Variants = {
  hidden: { y: 24, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.6, ease: lux } },
};

const LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Collection", href: "/#collection" },
  { label: "The House", href: "/#house" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { onSectionLink } = useLenis();
  const [scrolled, setScrolled] = useState(false);
  // The menu belongs to the route it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn === pathname;
  const closeMenu = () => setOpenOn(null);

  const openBag = useCart((s) => s.open);
  const hydrated = useCart((s) => s.hydrated);
  const count = useCart(selectCount);
  const shown = hydrated ? count : 0;

  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useDialog({ open: menuOpen, onClose: closeMenu, containers: [toggleRef, panelRef] });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Growing past the mobile breakpoint closes the menu.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && setOpenOn(null);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const linkProps = (href: string, after?: () => void) => ({
    href,
    onClick: href.includes("#") ? onSectionLink(href, after) : after,
    "aria-current": href === pathname ? ("page" as const) : undefined,
  });

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-700 ${
          scrolled && !menuOpen ? "bg-bg/75 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-350 items-center justify-between px-6 py-3 md:px-10 md:py-4">
          <Link
            href="/"
            onClick={closeMenu}
            className="-ml-1 flex min-h-11 items-center px-1 font-display text-xl font-medium tracking-[0.15em] text-offwhite"
            aria-label="Nocta, home"
          >
            NOCTA
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-10 md:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                {...linkProps(l.href)}
                className="relative flex min-h-11 items-center text-xs uppercase tracking-editorial text-muted transition-colors after:absolute after:bottom-2 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all after:duration-500 after:ease-lux hover:text-offwhite hover:after:w-full aria-[current=page]:text-offwhite aria-[current=page]:after:w-full"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="-mr-2 flex items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                closeMenu();
                openBag();
              }}
              className="group flex min-h-11 items-center gap-3 px-2 text-xs uppercase tracking-editorial text-offwhite"
              aria-haspopup="dialog"
              aria-label={`Bag, ${shown} ${shown === 1 ? "item" : "items"}`}
            >
              <span className="hidden transition-colors group-hover:text-accent sm:inline">
                Bag
              </span>
              <span
                className={`relative flex h-7 w-7 items-center justify-center rounded-full border text-[11px] tabular-nums transition-all duration-500 ${
                  shown > 0
                    ? "border-accent/60 text-accent"
                    : "border-line text-muted group-hover:border-muted"
                }`}
              >
                {shown}
                {shown > 0 && (
                  <m.span
                    key={shown}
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
              ref={toggleRef}
              type="button"
              onClick={() => setOpenOn(menuOpen ? null : pathname)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="relative flex h-11 w-11 items-center justify-center md:hidden"
            >
              <span
                className={`absolute h-px w-6 bg-offwhite transition-all duration-500 ease-lux ${
                  menuOpen ? "rotate-45" : "-translate-y-1.5"
                }`}
              />
              <span
                className={`absolute h-px w-6 bg-offwhite transition-all duration-500 ease-lux ${
                  menuOpen ? "-rotate-45" : "translate-y-1.5"
                }`}
              />
            </button>
          </div>
        </div>
        <div
          className={`mx-auto max-w-350 transition-opacity duration-700 ${
            scrolled && !menuOpen ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="rule-gold" />
        </div>
      </header>

      {/* Full-screen mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <m.div
            ref={panelRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            variants={overlay}
            initial="hidden"
            animate="show"
            exit="exit"
            data-lenis-prevent
            className="fixed inset-0 z-40 flex flex-col justify-between gap-10 overflow-y-auto bg-bg px-6 pb-10 pt-24 md:hidden"
          >
            <nav aria-label="Menu" className="flex flex-col">
              {LINKS.map((l) => (
                <m.div key={l.href} variants={item}>
                  <Link
                    {...linkProps(l.href, closeMenu)}
                    className="block py-2 font-display text-5xl font-medium tracking-tight text-offwhite transition-colors hover:text-accent aria-[current=page]:text-accent"
                  >
                    {l.label}
                  </Link>
                </m.div>
              ))}

              <m.div variants={item} className="rule-gold my-8" />

              <m.p
                variants={item}
                className="mb-2 text-xs uppercase tracking-editorial text-accent"
              >
                The Frames
              </m.p>
              <ul>
                {PRODUCTS.map((p) => (
                  <m.li key={p.slug} variants={item}>
                    <Link
                      href={`/products/${p.slug}`}
                      onClick={closeMenu}
                      className="flex min-h-12 items-center justify-between border-b border-border py-3"
                    >
                      <span className="font-display text-xl text-offwhite">{p.name}</span>
                      <span className="text-sm text-muted">{formatPrice(p.price)}</span>
                    </Link>
                  </m.li>
                ))}
              </ul>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
