"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ColorName } from "./products";

export type CartItem = {
  /** Unique per product+colour combination. */
  id: string;
  slug: string;
  name: string;
  color: ColorName;
  price: number;
  qty: number;
};

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  /** Set true once the persisted store has rehydrated on the client. */
  hydrated: boolean;
  open: () => void;
  close: () => void;
  add: (item: Omit<CartItem, "id" | "qty">) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  setHydrated: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      add: (item) =>
        set((state) => {
          const id = `${item.slug}--${item.color}`;
          const existing = state.items.find((i) => i.id === id);
          const items = existing
            ? state.items.map((i) =>
                i.id === id ? { ...i, qty: i.qty + 1 } : i
              )
            : [...state.items, { ...item, id, qty: 1 }];
          return { items, isOpen: true };
        }),
      remove: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      setQty: (id, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.id !== id)
              : state.items.map((i) => (i.id === id ? { ...i, qty } : i)),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "nocta-cart",
      // Only persist the line items — not the drawer open state.
      partialize: (state) => ({ items: state.items }),
      // Flip `hydrated` once the persisted items are read back on the client.
      // Components gate rendering on this to avoid an SSR/localStorage flash.
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);

/** Derived selectors. */
export const selectCount = (s: CartState) =>
  s.items.reduce((n, i) => n + i.qty, 0);
export const selectTotal = (s: CartState) =>
  s.items.reduce((sum, i) => sum + i.price * i.qty, 0);
