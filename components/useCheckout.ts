"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CartItem } from "@/lib/cart";
import type { CheckoutResponse } from "@/lib/checkout";

export type CheckoutState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string; for?: CartItem[] }
  | { status: "not_configured" };

const NETWORK_ERROR =
  "We couldn't reach checkout. Check your connection and try again.";

/**
 * Starts a Stripe Checkout session for the bag and sends the visitor to it.
 * A synchronous guard ignores double clicks, and the loading state holds until
 * the browser leaves for Stripe (reset if they come back with Back).
 */
export function useCheckout(items: CartItem[]) {
  const [state, setState] = useState<CheckoutState>({ status: "idle" });
  const busy = useRef(false);

  // Coming back from Stripe with the Back button restores this page from the
  // back/forward cache with the spinner still showing; reset it.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        busy.current = false;
        setState({ status: "idle" });
      }
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const start = useCallback(async () => {
    if (busy.current || items.length === 0) return;
    busy.current = true;
    setState({ status: "loading" });

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20_000);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
        },
        body: JSON.stringify({
          items: items.map(({ slug, color, lens, qty }) => ({ slug, color, lens, qty })),
        }),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => null)) as CheckoutResponse | null;

      if (data?.ok) {
        window.location.assign(data.url);
        return; // keep the loading state until the page unloads
      }
      busy.current = false;
      if (data?.code === "not_configured") {
        setState({ status: "not_configured" });
      } else {
        setState({ status: "error", message: data?.error ?? NETWORK_ERROR, for: items });
      }
    } catch {
      busy.current = false;
      setState({ status: "error", message: NETWORK_ERROR, for: items });
    } finally {
      window.clearTimeout(timer);
    }
  }, [items]);

  // An error belongs to the bag it happened with; changing the bag clears it.
  const current: CheckoutState =
    state.status === "error" && state.for !== items ? { status: "idle" } : state;

  return { state: current, start };
}
