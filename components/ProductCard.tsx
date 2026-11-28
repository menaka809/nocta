import Link from "next/link";
import Frames from "./Frames";
import {
  formatPrice,
  productHref,
  shapeLabel,
  type Product,
  type ProductColor,
} from "@/lib/products";

/**
 * A product tile: the frame drawn in `color` (defaults to its first colour)
 * on that colour's scene, linking straight to that colour.
 */
export default function ProductCard({
  product,
  color = product.colors[0],
  headingLevel: Heading = "h3",
}: {
  product: Product;
  color?: ProductColor;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <article className="group relative flex flex-col">
      <div
        className="scene-vignette relative flex aspect-[4/3] items-center justify-center overflow-hidden border border-border transition-colors duration-500 group-hover:border-accent/50 group-has-[a:focus-visible]:border-accent/60"
        style={{ backgroundColor: color.scene }}
      >
        <Frames
          shape={product.shape}
          rim={product.rim}
          frame={color.frame}
          lens={color.lens}
          strokeWidth={7}
          className="w-[78%] transition-transform duration-700 ease-lux group-hover:-translate-y-1.5 group-hover:scale-[1.04] motion-reduce:group-hover:transform-none"
        />
        <span className="absolute left-4 top-4 text-[11px] uppercase tracking-editorial text-muted">
          {shapeLabel(product.shape)}
        </span>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Heading className="font-display text-2xl font-medium tracking-tight text-offwhite">
            {/* The stretched link makes the whole card clickable. */}
            <Link
              href={productHref(product, color.name)}
              className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:text-accent group-hover:text-accent"
            >
              {product.name}
              <span className="sr-only">, {color.name}</span>
            </Link>
          </Heading>
          <p className="mt-1 text-sm text-muted">{product.tagline}</p>
        </div>
        <p className="shrink-0 font-display text-lg text-offwhite">{formatPrice(product.price)}</p>
      </div>

      <ul className="mt-3 flex items-center gap-2" aria-label={`${product.colors.length} colours`}>
        {product.colors.map((c) => (
          <li
            key={c.name}
            title={c.name}
            className={`h-3.5 w-3.5 rounded-full border ${
              c.name === color.name ? "border-accent" : "border-line"
            }`}
            style={{ background: `linear-gradient(135deg, ${c.frame}, ${c.lens})` }}
          >
            <span className="sr-only">{c.name}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
