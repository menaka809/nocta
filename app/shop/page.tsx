import type { Metadata } from "next";
import ShopFromUrl from "@/components/shop/ShopFromUrl";
import { PRODUCTS } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop all frames",
  description:
    "Browse all eight Nocta frames. Filter by shape, colour and price, choose your lenses, and get complimentary shipping and returns worldwide.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <>
      <header className="mx-auto max-w-350 px-6 pb-10 pt-32 md:px-10 md:pb-14 md:pt-40">
        <p className="mb-5 text-xs uppercase tracking-editorial text-accent">The Collection</p>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h1 className="font-display text-5xl font-medium leading-[0.95] tracking-tight text-offwhite sm:text-6xl md:text-8xl">
            Shop all frames
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            {PRODUCTS.length} frames in acetate and titanium. Every one comes with your choice of
            clear, sun or blue-light lenses.
          </p>
        </div>
      </header>
      <ShopFromUrl />
    </>
  );
}
