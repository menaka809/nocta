"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { m, type Variants } from "framer-motion";
import Frames from "./Frames";
import { useGsap } from "./useGsap";
import { formatPrice, shapeLabel, type Product } from "@/lib/products";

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
  total,
  lead,
}: {
  product: Product;
  index: number;
  total: number;
  /** Content shown above the frame inside the same scene (the collection intro). */
  lead?: ReactNode;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const flip = index % 2 === 1;
  const color = product.colors[0];
  const href = `/products/${product.slug}`;

  // GSAP handles only the continuous parallax and never hides content. It
  // loads when this moment nears the viewport. The text reveal is framer
  // whileInView (a transform only, so reduced motion shows it in place).
  useGsap(rootRef, ({ gsap }, root) => {
    const frames = root.querySelector("[data-frames]");
    if (!frames) return;
    const tween = gsap.fromTo(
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
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  });

  return (
    <article
      ref={rootRef}
      aria-labelledby={`${product.slug}-name`}
      className={`scene-vignette relative flex min-h-svh flex-col justify-center px-6 md:px-10 ${
        lead ? "pt-28 pb-20 sm:pt-36 sm:pb-24" : "py-20 sm:py-24"
      }`}
      style={{ backgroundColor: color.scene }}
    >
      {lead && <div className="mx-auto mb-20 w-full max-w-350 sm:mb-28 md:mb-32">{lead}</div>}
      {/* The anchor sits on the frame itself (centred when jumped to), so the
          first moment lands past the collection intro above it. */}
      <div
        id={product.slug}
        data-scroll-align="center"
        className={`mx-auto grid w-full max-w-350 items-center gap-10 md:grid-cols-2 md:gap-20 ${
          flip ? "md:[direction:rtl]" : ""
        }`}
      >
        {/* Visual: the whole frame links to the product (pointer shortcut) */}
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className="group relative block [direction:ltr]"
        >
          <span className="pointer-events-none absolute -top-12 left-0 font-display text-[7rem] leading-none text-offwhite/[0.04] sm:-top-16 sm:text-[9rem] md:-top-24 md:text-[15rem]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="transition-transform duration-700 ease-lux group-hover:scale-[1.03]">
            <div data-frames className="relative will-change-transform">
              <Frames
                shape={product.shape}
                rim={product.rim}
                frame={color.frame}
                lens={color.lens}
                className="w-full"
                strokeWidth={6}
              />
            </div>
          </div>
          <span className="pointer-events-none absolute inset-x-0 -bottom-4 flex items-center justify-center gap-2 text-[11px] uppercase tracking-editorial text-accent opacity-0 transition-opacity duration-500 group-hover:opacity-100">
            View frame
            <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
          </span>
        </Link>

        {/* Editorial text: framer reveal */}
        <m.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-12% 0px -12% 0px" }}
          className="[direction:ltr]"
        >
          <div className="mb-8 flex items-center gap-5">
            <span className="overflow-hidden">
              <m.span variants={line} className="block font-display text-sm text-muted">
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </m.span>
            </span>
            <span className="h-px flex-1 bg-border" />
            <span className="overflow-hidden">
              <m.span
                variants={line}
                className="block text-[11px] uppercase tracking-editorial text-muted"
              >
                {shapeLabel(product.shape)}
              </m.span>
            </span>
          </div>

          <span className="block overflow-hidden">
            <m.span
              variants={line}
              className="mb-5 block text-xs uppercase tracking-editorial text-accent"
            >
              {product.tagline}
            </m.span>
          </span>

          <h3 className="block overflow-hidden pb-1">
            <m.span variants={line} className="block">
              <Link
                id={`${product.slug}-name`}
                href={href}
                className="font-display text-5xl font-medium leading-none tracking-tight text-offwhite transition-colors hover:text-accent sm:text-6xl md:text-8xl"
              >
                {product.name}
              </Link>
            </m.span>
          </h3>

          <span className="mt-8 block max-w-md overflow-hidden">
            <m.span variants={line} className="block text-sm leading-relaxed text-muted">
              {product.description}
            </m.span>
          </span>

          <span className="mt-8 block overflow-hidden">
            <m.span
              variants={line}
              className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] uppercase tracking-editorial text-muted"
            >
              <span>{product.material}</span>
              <span aria-hidden className="text-accent/60">
                ·
              </span>
              <span>
                {product.fit.size} fit, {product.fit.lens}-{product.fit.bridge}-{product.fit.temple}
              </span>
            </m.span>
          </span>

          <span className="mt-12 block overflow-hidden">
            <m.span variants={line} className="flex items-center gap-10">
              <span className="font-display text-3xl text-offwhite">
                {formatPrice(product.price)}
              </span>
              <Link
                href={href}
                className="group/cta flex min-h-11 items-center gap-3 text-xs uppercase tracking-editorial text-offwhite"
              >
                <span className="border-b border-accent/40 pb-1 transition-colors group-hover/cta:border-accent">
                  Open the frame
                </span>
                <span
                  aria-hidden
                  className="text-accent transition-transform duration-500 group-hover/cta:translate-x-1"
                >
                  →
                </span>
              </Link>
            </m.span>
          </span>
        </m.div>
      </div>
    </article>
  );
}
