"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m, type Variants } from "framer-motion";
import { Check, CircleAlert, Copy, Lock, Minus, Plus, X } from "lucide-react";
import { priceLines, useCart } from "@/lib/cart";
import { MAX_QTY, type OrderLine } from "@/lib/order";
import { formatPrice, productHref } from "@/lib/products";
import { TEST_CARD } from "@/lib/checkout";
import Frames from "./Frames";
import { useDialog } from "./useDialog";
import { useCheckout } from "./useCheckout";

const lux = [0.65, 0.05, 0.1, 1] as const;

const list: Variants = {
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.12 } },
};
const row: Variants = {
  hidden: { opacity: 0, x: 24 },
  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: lux } },
};

const lineLabel = (l: OrderLine) =>
  `${l.product.name}, ${l.color}, ${l.lensInfo.name} lenses`;

export default function CartDrawer({ checkoutEnabled }: { checkoutEnabled: boolean }) {
  const isOpen = useCart((s) => s.isOpen);
  const close = useCart((s) => s.close);
  const items = useCart((s) => s.items);
  const lastAdded = useCart((s) => s.lastAdded);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);

  const lines = useMemo(() => priceLines(items), [items]);
  const total = lines.reduce((sum, l) => sum + l.total, 0);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const added = lastAdded ? lines.find((l) => l.id === lastAdded.id) : undefined;

  const { state, start } = useCheckout(items);

  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useDialog({ open: isOpen, onClose: close, containers: [panelRef], initialFocus: closeRef });

  // Screen-reader announcements live outside the drawer so they exist before
  // it opens. The newest of "added" (from the store) and a local change wins.
  const [local, setLocal] = useState<{ text: string; after: number } | null>(null);
  const addedAt = lastAdded?.at ?? 0;
  const message =
    local && local.after === addedAt
      ? local.text
      : added
        ? `Added ${lineLabel(added)} to your bag. ${added.qty} in bag.`
        : "";

  const changeQty = (l: OrderLine, qty: number) => {
    setQty(l.id, qty);
    setLocal({ text: `${l.product.name} quantity ${Math.min(qty, MAX_QTY)}.`, after: addedAt });
  };
  const removeLine = (l: OrderLine) => {
    remove(l.id);
    setLocal({ text: `Removed ${lineLabel(l)}.`, after: addedAt });
  };

  const offline = !checkoutEnabled || state.status === "not_configured";

  return (
    <>
      <p aria-live="polite" role="status" className="sr-only">
        {message}
      </p>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[60]">
            {/* Blur backdrop (pointer only; Esc and the close button cover keyboards) */}
            <m.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              onClick={close}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />

            <m.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="bag-title"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.6, ease: lux }}
              className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-border bg-bg"
            >
              <header className="flex items-center justify-between border-b border-border py-4 pl-6 pr-3">
                <h2 id="bag-title" className="font-display text-2xl font-medium text-offwhite">
                  Your bag
                  {count > 0 && (
                    <span className="ml-3 align-middle font-sans text-xs tracking-editorial text-muted">
                      {count} {count === 1 ? "ITEM" : "ITEMS"}
                    </span>
                  )}
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label="Close bag"
                  className="flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-offwhite"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </header>

              {added && (
                <div className="flex items-center gap-3 border-b border-border bg-accent/10 px-6 py-3 text-sm text-offwhite">
                  <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                  <span>
                    Added to bag: <span className="text-accent">{added.product.name}</span>
                    {" · "}
                    {added.color} · {added.lensInfo.name}
                  </span>
                </div>
              )}

              {lines.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                  <p className="font-display text-2xl text-offwhite">Your bag is empty.</p>
                  <p className="text-sm text-muted">Every frame begins in the spotlight.</p>
                  <Link
                    href="/shop"
                    onClick={close}
                    className="mt-4 inline-flex min-h-12 items-center border border-accent/50 px-8 text-xs uppercase tracking-editorial text-offwhite transition-colors hover:bg-accent hover:text-bg"
                  >
                    Browse the collection
                  </Link>
                </div>
              ) : (
                <m.ul
                  variants={list}
                  initial="hidden"
                  animate="show"
                  data-lenis-prevent
                  aria-label="Items in your bag"
                  className="flex-1 divide-y divide-border overflow-y-auto overscroll-contain px-6"
                >
                  {lines.map((l) => (
                    <m.li key={l.id} variants={row} layout className="flex gap-4 py-5">
                      <Link
                        href={productHref(l.product, l.color, l.lens)}
                        onClick={close}
                        tabIndex={-1}
                        aria-hidden
                        className="flex h-20 w-24 shrink-0 items-center justify-center border border-border bg-surface"
                        style={{ backgroundColor: l.swatch.scene }}
                      >
                        <Frames
                          shape={l.product.shape}
                          rim={l.product.rim}
                          frame={l.swatch.frame}
                          lens={l.swatch.lens}
                          look={l.lens}
                          className="w-20"
                          strokeWidth={8}
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={productHref(l.product, l.color, l.lens)}
                              onClick={close}
                              className="font-display text-lg text-offwhite transition-colors hover:text-accent"
                            >
                              {l.product.name}
                            </Link>
                            <p className="text-xs uppercase tracking-editorial text-muted">
                              {l.color} · {l.lensInfo.name}
                              {l.lensInfo.price > 0 && ` +${formatPrice(l.lensInfo.price)}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeLine(l)}
                            aria-label={`Remove ${lineLabel(l)}`}
                            className="-mr-3 -mt-2.5 flex h-11 w-11 shrink-0 items-center justify-center text-muted transition-colors hover:text-accent"
                          >
                            <X className="h-4 w-4" aria-hidden />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div
                            role="group"
                            aria-label={`Quantity, ${l.product.name}`}
                            className="flex items-center border border-line"
                          >
                            <button
                              type="button"
                              onClick={() => changeQty(l, l.qty - 1)}
                              disabled={l.qty <= 1}
                              aria-label="Decrease quantity"
                              className="flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-offwhite disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:text-muted"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden />
                            </button>
                            <span className="w-8 text-center text-sm tabular-nums text-offwhite">
                              {l.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => changeQty(l, l.qty + 1)}
                              disabled={l.qty >= MAX_QTY}
                              aria-label="Increase quantity"
                              title={l.qty >= MAX_QTY ? `Limit ${MAX_QTY} per frame` : undefined}
                              className="flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-offwhite disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:text-muted"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden />
                            </button>
                          </div>
                          <span className="text-sm tabular-nums text-offwhite">
                            {formatPrice(l.total)}
                          </span>
                        </div>
                      </div>
                    </m.li>
                  ))}
                </m.ul>
              )}

              {lines.length > 0 && (
                <footer className="border-t border-border px-6 pb-6 pt-5">
                  <dl className="mb-5 space-y-2 text-sm">
                    <div className="flex items-center justify-between text-muted">
                      <dt>Shipping</dt>
                      <dd>Complimentary</dd>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <dt className="text-xs uppercase tracking-editorial text-muted">Total</dt>
                      <dd className="font-display text-2xl tabular-nums text-offwhite">
                        {formatPrice(total)}
                      </dd>
                    </div>
                  </dl>

                  {offline ? (
                    <CheckoutOffline />
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={start}
                        disabled={state.status === "loading"}
                        aria-busy={state.status === "loading"}
                        className="flex min-h-14 w-full items-center justify-center gap-3 bg-accent px-6 text-xs uppercase tracking-editorial text-bg transition-[background-color,opacity] hover:bg-accent-soft disabled:cursor-wait disabled:opacity-80"
                      >
                        {state.status === "loading" ? (
                          <>
                            <span
                              aria-hidden
                              className="spinner h-4 w-4 animate-spin rounded-full border-2 border-bg/30 border-t-bg"
                            />
                            Opening secure checkout…
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" aria-hidden />
                            {state.status === "error" ? "Try checkout again" : "Proceed to checkout"}
                          </>
                        )}
                      </button>

                      {state.status === "error" && (
                        <p
                          role="alert"
                          className="mt-3 flex items-start gap-2 text-sm leading-snug text-danger"
                        >
                          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                          {state.message}
                        </p>
                      )}

                      <TestCardNote />
                    </>
                  )}

                  <p className="mt-4 text-center text-xs text-muted">
                    Complimentary{" "}
                    <Link
                      href="/shipping-returns"
                      onClick={close}
                      className="text-offwhite underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent"
                    >
                      shipping &amp; returns
                    </Link>{" "}
                    worldwide ·{" "}
                    <Link
                      href="/privacy"
                      onClick={close}
                      className="text-offwhite underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent"
                    >
                      Privacy
                    </Link>
                  </p>
                </footer>
              )}
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Shown instead of the checkout button when no Stripe test key is set. */
function CheckoutOffline() {
  return (
    <div className="border border-line bg-surface px-4 py-4" role="note">
      <p className="flex items-center gap-2 text-sm text-offwhite">
        <Lock className="h-3.5 w-3.5 text-accent" aria-hidden />
        Checkout is switched off in this build
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Payments run through Stripe in test mode, and this deployment has no test key yet.
        The rest of the bag works as normal.
      </p>
    </div>
  );
}

/** The demo's test-mode notice, with a one-tap copy of the test card. */
function TestCardNote() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(TEST_CARD.replace(/\s/g, ""));
      setCopied(true);
    } catch {
      // Clipboard blocked: the number is on screen to type instead.
    }
  };

  return (
    <div className="mt-4 border border-dashed border-line px-4 py-3 text-xs leading-relaxed text-muted">
      <p>
        <span className="uppercase tracking-editorial text-accent">Test mode</span>
        {" · "}No real payment is taken. Pay with this card, any future date and any CVC:
      </p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <span className="font-mono text-sm tracking-wider text-offwhite">{TEST_CARD}</span>
        <button
          type="button"
          onClick={copy}
          className="-mr-2 flex min-h-11 items-center gap-1.5 px-2 uppercase tracking-editorial text-offwhite transition-colors hover:text-accent"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-accent" aria-hidden />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden />
          )}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
}
