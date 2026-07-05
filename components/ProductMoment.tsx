"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import Frames from "./Frames";
import { formatPrice, PRODUCTS, type Product } from "@/lib/products";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const line: Variants = {
  hidden: { y: "120%" },
  show: {
    y: "0%",
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function ProductMoment({
  product,
  index,
}: {
  product: Product;
  index: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const flip = index % 2 === 1;
  const color = product.colors[0];
  const material = product.spec.find((s) => s.label === "Material")?.value ?? "";
  const fit = product.spec.find((s) => s.label === "Fit")?.value ?? "";
  const href = `/products/${product.slug}`;

  // GSAP handles only the continuous parallax (never hides content, so it can't
  // leave anything stuck). The text reveal is framer whileInView — robust across
  // route changes because it fires per-element when in view, even on re-mount.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const frames = root.querySelector("[data-frames]");
      if (frames) {
        gsap.fromTo(
          frames,
          { yPercent: 12 },
          {
            yPercent: -12,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <article
      ref={rootRef}
      id={product.slug}
      data-moment={product.slug}
      className="relative flex min-h-screen items-center px-6 py-20 sm:py-24 md:px-10"
      style={{ backgroundColor: color.scene }}
    >
      <div
        className={`mx-auto grid w-full max-w-[1400px] items-center gap-10 md:grid-cols-2 md:gap-20 ${
          flip ? "md:[direction:rtl]" : ""
        }`}
      >
        {/* Visual — the whole frame links to the product */}
        <Link href={href} className="group relative block [direction:ltr]">
          <span className="pointer-events-none absolute -top-12 left-0 font-display text-[7rem] leading-none text-offwhite/[0.04] sm:-top-16 sm:text-[9rem] md:-top-24 md:text-[15rem]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="transition-transform duration-700 ease-[cubic-bezier(0.65,0.05,0.1,1)] group-hover:scale-[1.03]">
            <div data-frames className="relative will-change-transform">
              <Frames
                shape={product.shape}
                frame={color.frame}
                lens={color.lens}
                className="w-full drop-shadow-[0_40px_80px_rgba(0,0,0,0.55)]"
                strokeWidth={6}
              />
            </div>
          </div>
          <span className="pointer-events-none absolute inset-x-0 -bottom-4 flex items-center justify-center gap-2 text-[11px] uppercase tracking-editorial text-accent opacity-0 transition-opacity duration-500 group-hover:opacity-100">
            View frame
            <span className="transition-transform duration-500 group-hover:translate-x-1">
              →
            </span>
          </span>
        </Link>

        {/* Editorial text — framer reveal */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-12% 0px -12% 0px" }}
          className="[direction:ltr]"
        >
          <div className="mb-8 flex items-center gap-5">
            <span className="overflow-hidden">
              <motion.span
                variants={line}
                className="block font-display text-sm text-muted"
              >
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(PRODUCTS.length).padStart(2, "0")}
              </motion.span>
            </span>
            <span className="h-px flex-1 bg-border" />
            <span className="overflow-hidden">
              <motion.span
                variants={line}
                className="block text-[11px] uppercase tracking-editorial text-muted"
              >
                {product.shape}
              </motion.span>
            </span>
          </div>

          <span className="block overflow-hidden">
            <motion.span
              variants={line}
              className="mb-5 block text-xs uppercase tracking-editorial text-accent"
            >
              {product.tagline}
            </motion.span>
          </span>

          <span className="block overflow-hidden pb-1">
            <motion.span variants={line} className="block">
              <Link
                href={href}
                className="font-display text-5xl font-medium leading-none tracking-tight text-offwhite transition-colors hover:text-accent sm:text-6xl md:text-8xl"
              >
                {product.name}
              </Link>
            </motion.span>
          </span>

          <span className="mt-8 block max-w-md overflow-hidden">
            <motion.span
              variants={line}
              className="block text-sm leading-relaxed text-muted"
            >
              {product.description}
            </motion.span>
          </span>

          <span className="mt-8 block overflow-hidden">
            <motion.span
              variants={line}
              className="flex flex-wrap gap-x-8 gap-y-2 text-[11px] uppercase tracking-editorial text-muted"
            >
              <span>{material}</span>
              <span className="text-border">·</span>
              <span>{fit}</span>
            </motion.span>
          </span>

          <span className="mt-12 block overflow-hidden">
            <motion.span variants={line} className="flex items-center gap-10">
              <span className="font-display text-3xl text-offwhite">
                {formatPrice(product.price)}
              </span>
              <Link
                href={href}
                className="group/cta flex items-center gap-3 text-xs uppercase tracking-editorial text-offwhite"
              >
                <span className="border-b border-accent/40 pb-1 transition-colors group-hover/cta:border-accent">
                  Open the frame
                </span>
                <span className="text-accent transition-transform duration-500 group-hover/cta:translate-x-1">
                  →
                </span>
              </Link>
            </motion.span>
          </span>
        </motion.div>
      </div>
    </article>
  );
}
