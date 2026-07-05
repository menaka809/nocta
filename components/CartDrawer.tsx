"use client";

import { AnimatePresence, motion, type Variants } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { useCart, selectTotal } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import Frames from "./Frames";
import { getProduct } from "@/lib/products";

const lux = [0.65, 0.05, 0.1, 1] as const;

const list: Variants = {
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
};
const row: Variants = {
  hidden: { opacity: 0, x: 30 },
  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: lux } },
};

export default function CartDrawer() {
  const isOpen = useCart((s) => s.isOpen);
  const close = useCart((s) => s.close);
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const total = useCart(selectTotal);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60]">
          {/* Blur backdrop */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            onClick={close}
            aria-label="Close cart"
            className="absolute inset-0 bg-black/50 backdrop-blur-md"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: lux }}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-border bg-bg"
          >
            <header className="flex items-center justify-between border-b border-border px-6 py-6">
              <h2 className="font-display text-2xl font-medium text-offwhite">
                Your bag
              </h2>
              <button
                onClick={close}
                aria-label="Close"
                className="text-muted transition-colors hover:text-offwhite"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="font-display text-xl text-offwhite">
                  Your bag is empty.
                </p>
                <p className="text-sm text-muted">
                  Every frame begins in the spotlight.
                </p>
              </div>
            ) : (
              <motion.ul
                variants={list}
                initial="hidden"
                animate="show"
                className="flex-1 divide-y divide-border overflow-y-auto px-6"
              >
                {items.map((item) => {
                  const product = getProduct(item.slug);
                  const swatch = product?.colors.find((c) => c.name === item.color);
                  return (
                    <motion.li
                      key={item.id}
                      variants={row}
                      layout
                      className="flex gap-4 py-6"
                    >
                      <div className="flex h-20 w-24 shrink-0 items-center justify-center border border-border bg-surface">
                        {product && swatch && (
                          <Frames
                            shape={product.shape}
                            frame={swatch.frame}
                            lens={swatch.lens}
                            className="w-20"
                            strokeWidth={8}
                          />
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-display text-lg text-offwhite">
                              {item.name}
                            </p>
                            <p className="text-xs uppercase tracking-editorial text-muted">
                              {item.color}
                            </p>
                          </div>
                          <button
                            onClick={() => remove(item.id)}
                            aria-label="Remove"
                            className="text-muted transition-colors hover:text-accent"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center border border-border">
                            <button
                              onClick={() => setQty(item.id, item.qty - 1)}
                              aria-label="Decrease quantity"
                              className="flex h-8 w-8 items-center justify-center text-muted transition-colors hover:text-offwhite"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-sm tabular-nums text-offwhite">
                              {item.qty}
                            </span>
                            <button
                              onClick={() => setQty(item.id, item.qty + 1)}
                              aria-label="Increase quantity"
                              className="flex h-8 w-8 items-center justify-center text-muted transition-colors hover:text-offwhite"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm text-offwhite">
                            {formatPrice(item.price * item.qty)}
                          </span>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </motion.ul>
            )}

            <footer className="border-t border-border px-6 py-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-xs uppercase tracking-editorial text-muted">
                  Subtotal
                </span>
                <span className="font-display text-2xl text-offwhite">
                  {formatPrice(total)}
                </span>
              </div>
              <button
                disabled={items.length === 0}
                className="w-full bg-accent py-4 text-xs uppercase tracking-editorial text-bg transition-opacity hover:opacity-90 disabled:opacity-30"
              >
                Proceed to checkout
              </button>
              <p className="mt-3 text-center text-[11px] text-muted">
                Complimentary shipping &amp; returns worldwide
              </p>
            </footer>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
