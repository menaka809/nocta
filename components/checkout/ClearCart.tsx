"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";

/** Empties the bag once the order is confirmed (after the saved bag loads). */
export default function ClearCart() {
  const hydrated = useCart((s) => s.hydrated);
  useEffect(() => {
    if (!hydrated) return;
    const { clear, close } = useCart.getState();
    clear();
    close();
  }, [hydrated]);
  return null;
}
