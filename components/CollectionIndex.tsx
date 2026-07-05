"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import Frames from "./Frames";
import { PRODUCTS, formatPrice } from "@/lib/products";

const lux = [0.65, 0.05, 0.1, 1] as const;

/**
 * Editorial index with a cursor-following preview. Hovering a frame name dims
 * the rest, slides the name and tints it gold, and floats a live render of the
 * frame beside the cursor — a signature luxury "spotlight" interaction.
 */
export default function CollectionIndex() {
  const [hover, setHover] = useState<number | null>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 160, damping: 22, mass: 0.5 });
  const y = useSpring(my, { stiffness: 160, damping: 22, mass: 0.5 });

  const onMove = (e: React.MouseEvent) => {
    mx.set(e.clientX);
    my.set(e.clientY);
  };

  const product = hover !== null ? PRODUCTS[hover] : null;
  const color = product?.colors[0];

  return (
    <div onMouseMove={onMove} className="relative">
      <ul className="border-t border-border">
        {PRODUCTS.map((p, i) => {
          const dim = hover !== null && hover !== i;
          return (
            <li
              key={p.slug}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <Link
                href={`/products/${p.slug}`}
                className="group flex items-center justify-between gap-4 border-b border-border py-6 transition-opacity duration-500 sm:gap-6 sm:py-7 md:py-9"
                style={{ opacity: dim ? 0.3 : 1 }}
              >
                <div className="flex items-baseline gap-3 sm:gap-4 md:gap-6">
                  <span className="font-display text-xs text-muted sm:text-sm">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-3xl font-medium tracking-tight text-offwhite transition-all duration-500 ease-[cubic-bezier(0.65,0.05,0.1,1)] group-hover:translate-x-2 group-hover:text-accent sm:text-5xl md:text-7xl md:group-hover:translate-x-3">
                    {p.name}
                  </span>
                  <span className="hidden font-display text-base italic text-muted md:block">
                    {p.tagline.replace(/^The /, "")}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-4 md:gap-8">
                  <span className="hidden text-[11px] uppercase tracking-editorial text-muted lg:block">
                    {p.shape}
                  </span>
                  <span className="font-display text-base text-offwhite sm:text-lg md:text-xl">
                    {formatPrice(p.price)}
                  </span>
                  <span className="text-accent transition-transform duration-500 group-hover:translate-x-1.5">
                    →
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Cursor-following preview (desktop only) */}
      <AnimatePresence>
        {product && color && (
          <motion.div
            className="pointer-events-none fixed left-0 top-0 z-40 hidden lg:block"
            style={{ x, y }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.div
              key={product.slug}
              initial={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.82, opacity: 0 }}
              transition={{ duration: 0.45, ease: lux }}
              className="w-[320px] -translate-y-1/2 translate-x-10 border border-border p-8 backdrop-blur-md"
              style={{ backgroundColor: `${color.scene}cc` }}
            >
              <Frames
                shape={product.shape}
                frame={color.frame}
                lens={color.lens}
                className="w-full"
                strokeWidth={6}
              />
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                <span className="text-[11px] uppercase tracking-editorial text-accent">
                  View frame
                </span>
                <span className="font-display text-sm text-offwhite">
                  {formatPrice(product.price)}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
