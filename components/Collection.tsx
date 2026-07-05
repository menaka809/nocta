import { PRODUCTS } from "@/lib/products";
import ProductMoment from "./ProductMoment";
import CollectionNav from "./CollectionNav";
import CollectionIndex from "./CollectionIndex";

export default function Collection() {
  return (
    <section id="collection">
      <CollectionNav />

      {/* Editorial masthead + clickable index */}
      <div className="mx-auto max-w-[1400px] px-6 pt-28 pb-12 sm:pt-36 md:px-10">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="mb-5 text-xs uppercase tracking-editorial text-accent sm:mb-6">
              The Collection
            </p>
            <h2 className="font-display text-4xl font-medium leading-[0.95] tracking-tight text-offwhite sm:text-5xl md:text-7xl">
              Four frames,
              <br />
              drawn for the dark.
            </h2>
          </div>
          <span className="hidden font-display text-sm text-muted md:block">
            {String(PRODUCTS.length).padStart(2, "0")} — MMXXVI
          </span>
        </div>

        <div className="rule-gold my-10 sm:my-12" />

        <CollectionIndex />
      </div>

      {/* Full editorial moments */}
      {PRODUCTS.map((product, i) => (
        <ProductMoment key={product.slug} product={product} index={i} />
      ))}
    </section>
  );
}
