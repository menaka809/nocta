"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";

/** Re-opens the bag on arrival (back from a cancelled checkout). */
export function OpenBagOnArrival() {
  const hydrated = useCart((s) => s.hydrated);
  useEffect(() => {
    if (hydrated && useCart.getState().items.length > 0) useCart.getState().open();
  }, [hydrated]);
  return null;
}

export function OpenBagButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const open = useCart((s) => s.open);
  return (
    <button type="button" onClick={open} aria-haspopup="dialog" className={className}>
      {children}
    </button>
  );
}
