"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import ProductRotator from "./ProductRotator";
import { useCart } from "@/lib/cart";
import { formatPrice, type Product } from "@/lib/products";

const lux = [0.65, 0.05, 0.1, 1] as const;

export default function ProductDetail({ product }: { product: Product }) {
  const [colorIndex, setColorIndex] = useState(0);
  const color = product.colors[colorIndex];
  const add = useCart((s) => s.add);

  const addToBag = () =>
    add({
      slug: product.slug,
      name: product.name,
      color: color.name,
      price: product.price,
    });

  return (
    <div
      className="transition-colors duration-1000 ease-[cubic-bezier(0.65,0.05,0.1,1)]"
      style={{ backgroundColor: color.scene }}
    >
      {/* ---- Intro ---- */}
      <section className="mx-auto flex min-h-screen max-w-[1400px] flex-col justify-center px-6 pt-28 pb-16 md:px-10">
        <motion.nav
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="mb-10 flex items-center gap-3 text-xs uppercase tracking-editorial text-muted"
        >
          <Link href="/#collection" className="transition-colors hover:text-offwhite">
            Collection
          </Link>
          <span className="text-accent">/</span>
          <span className="text-offwhite">{product.name}</span>
        </motion.nav>

        <div className="grid gap-12 md:grid-cols-2 md:items-end">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: lux }}
              className="mb-5 text-xs uppercase tracking-editorial text-accent"
            >
              {product.tagline}
            </motion.p>
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.1, ease: lux, delay: 0.1 }}
                className="font-display text-6xl font-medium leading-[0.9] tracking-tight text-offwhite sm:text-7xl md:text-9xl"
              >
                {product.name}
              </motion.h1>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: lux, delay: 0.35 }}
            className="md:pb-4"
          >
            <p className="max-w-md text-sm leading-relaxed text-muted">
              {product.description}
            </p>

            {/* Finish selector — shifts the whole scene */}
            <div className="mt-10">
              <div className="mb-4 flex items-center gap-3 text-xs uppercase tracking-editorial text-muted">
                <span>Finish</span>
                <span className="text-offwhite">{color.name}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                {product.colors.map((c, i) => (
                  <button
                    key={c.name}
                    onClick={() => setColorIndex(i)}
                    aria-label={c.name}
                    aria-pressed={i === colorIndex}
                    className={`relative h-9 w-9 rounded-full border transition-all duration-500 ${
                      i === colorIndex
                        ? "border-accent scale-110"
                        : "border-border hover:border-muted"
                    }`}
                  >
                    <span
                      className="absolute inset-1 rounded-full"
                      style={{
                        background: `linear-gradient(135deg, ${c.frame}, ${c.lens})`,
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-5 sm:gap-6">
              <span className="font-display text-3xl text-offwhite">
                {formatPrice(product.price)}
              </span>
              <button
                onClick={addToBag}
                className="group relative overflow-hidden border border-accent/50 px-8 py-4 text-xs uppercase tracking-editorial text-offwhite transition-colors hover:text-bg"
              >
                <span className="relative z-10">Add to bag</span>
                <span className="absolute inset-0 -z-0 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.65,0.05,0.1,1)] group-hover:scale-x-100" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---- Signature scroll-scrubbed rotation ---- */}
      <ProductRotator shape={product.shape} color={color} />

      {/* ---- Details ---- */}
      <section className="mx-auto max-w-[1400px] px-6 py-24 sm:py-32 md:px-10">
        <div className="rule-gold mb-12 sm:mb-16" />
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <p className="mb-6 text-xs uppercase tracking-editorial text-accent">
              The frame
            </p>
            <p className="font-display text-2xl font-medium leading-[1.5] tracking-tight text-offwhite md:text-3xl">
              {product.detail}
            </p>
          </div>
          <div>
            <dl className="divide-y divide-border">
              {product.spec.map((s) => (
                <div key={s.label} className="flex justify-between py-4">
                  <dt className="text-xs uppercase tracking-editorial text-muted">
                    {s.label}
                  </dt>
                  <dd className="text-sm text-offwhite">{s.value}</dd>
                </div>
              ))}
            </dl>
            <button
              onClick={addToBag}
              className="mt-10 w-full border border-accent/50 py-4 text-xs uppercase tracking-editorial text-offwhite transition-colors hover:bg-accent hover:text-bg"
            >
              Add to bag — {formatPrice(product.price)}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
