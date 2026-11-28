import Link from "next/link";
import { PRODUCTS } from "@/lib/products";
import ProductMoment from "./ProductMoment";
import CollectionNav from "./CollectionNav";

const FEATURED = PRODUCTS.filter((p) => p.featured);

/**
 * The home collection reads as one story: the intro opens inside the first
 * frame's scene, the four signature frames follow as full moments, and the
 * section closes with one clear way into the rest of the collection.
 */
export default function Collection() {
  const intro = (
    <>
      <p className="mb-5 text-xs uppercase tracking-editorial text-accent sm:mb-6">
        The Collection
      </p>
      <h2
        id="collection-title"
        className="font-display text-4xl font-medium leading-[0.95] tracking-tight text-offwhite sm:text-5xl md:text-7xl"
      >
        Four signatures,
        <br />
        drawn for the dark.
      </h2>
    </>
  );

  return (
    <section id="collection" aria-labelledby="collection-title">
      <CollectionNav products={FEATURED} />

      {FEATURED.map((product, i) => (
        <ProductMoment
          key={product.slug}
          product={product}
          index={i}
          total={FEATURED.length}
          lead={i === 0 ? intro : undefined}
        />
      ))}

      {/* After the signatures: one clear way into the rest of the collection */}
      <div className="mx-auto max-w-2xl px-6 pt-28 pb-4 text-center sm:pt-36">
        <p className="mb-5 text-xs uppercase tracking-editorial text-accent">Keep exploring</p>
        <h3 className="font-display text-4xl font-medium leading-[1] tracking-tight text-offwhite sm:text-5xl">
          More frames in the shop.
        </h3>
        <p className="mx-auto mt-5 max-w-sm text-sm leading-relaxed text-muted">
          Finer titanium, slimmer acetate and bolder lines, each with your choice of lenses.
        </p>
        <Link
          href="/shop"
          className="mt-9 inline-flex min-h-12 items-center bg-accent px-9 text-xs uppercase tracking-editorial text-bg transition-colors hover:bg-accent-soft"
        >
          Shop all frames
        </Link>
      </div>
    </section>
  );
}
