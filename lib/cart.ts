"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { lineId, MAX_QTY, resolveLine, type OrderItem, type OrderLine } from "./order";

export type CartItem = OrderItem & { id: string };

type Added = { id: string; at: number };

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  /** Set true once the persisted store has rehydrated on the client. */
  hydrated: boolean;
  /** The line most recently added, for the "Added to bag" confirmation. */
  lastAdded: Added | null;
  open: () => void;
  close: () => void;
  add: (item: Omit<OrderItem, "qty">) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  setHydrated: () => void;
};

const clampQty = (n: number) => Math.max(0, Math.min(MAX_QTY, Math.floor(n)));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      hydrated: false,
      lastAdded: null,
      setHydrated: () => set({ hydrated: true }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false, lastAdded: null }),
      add: (item) =>
        set((state) => {
          const id = lineId(item);
          const existing = state.items.find((i) => i.id === id);
          const items = existing
            ? state.items.map((i) =>
                i.id === id ? { ...i, qty: clampQty(i.qty + 1) } : i
              )
            : [...state.items, { ...item, id, qty: 1 }];
          return { items, isOpen: true, lastAdded: { id, at: Date.now() } };
        }),
      remove: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      setQty: (id, qty) =>
        set((state) => {
          const next = clampQty(qty);
          return {
            items:
              next <= 0
                ? state.items.filter((i) => i.id !== id)
                : state.items.map((i) => (i.id === id ? { ...i, qty: next } : i)),
          };
        }),
      clear: () => set({ items: [], lastAdded: null }),
    }),
    {
      name: "nocta-cart",
      version: 1,
      // Only persist the line items, not the drawer state.
      partialize: (state) => ({ items: state.items }),
      // v0 stored name/price and no lens: keep the frame, default to clear
      // lenses, and drop anything the catalogue no longer sells.
      migrate: (persisted) => {
        const old = (persisted as { items?: Partial<CartItem>[] })?.items ?? [];
        const items: CartItem[] = [];
        for (const o of old) {
          if (!o?.slug || !o.color) continue;
          const item = {
            slug: o.slug,
            color: o.color,
            lens: o.lens ?? "clear",
            qty: clampQty(o.qty ?? 1) || 1,
          } as OrderItem;
          if (resolveLine(item)) items.push({ ...item, id: lineId(item) });
        }
        return { items };
      },
      // Flip `hydrated` once the persisted items are read back on the client.
      // Components gate rendering on this to avoid an SSR/localStorage flash.
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);

/** Items priced from the catalogue; anything it no longer sells is skipped. */
export function priceLines(items: CartItem[]): OrderLine[] {
  return items.map(resolveLine).filter((l): l is OrderLine => l !== null);
}

export const selectCount = (s: CartState) =>
  s.items.reduce((n, i) => n + i.qty, 0);
