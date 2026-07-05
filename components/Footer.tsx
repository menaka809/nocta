import Link from "next/link";
import { PRODUCTS } from "@/lib/products";

export default function Footer() {
  return (
    <footer className="border-t border-border px-6 pt-16 pb-10 sm:pt-20 md:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-10 sm:grid-cols-2 sm:gap-12 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <p className="font-display text-4xl font-medium tracking-tight text-offwhite md:text-5xl">
              Nocta
            </p>
            <p className="mt-4 max-w-xs font-display text-lg italic text-muted">
              Frames for the after hours.
            </p>
          </div>

          <div>
            <h4 className="mb-5 text-xs uppercase tracking-editorial text-muted">
              The Frames
            </h4>
            <ul className="space-y-3">
              {PRODUCTS.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/products/${p.slug}`}
                    className="text-sm text-offwhite/80 transition-colors hover:text-accent"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5 text-xs uppercase tracking-editorial text-muted">
              The House
            </h4>
            <ul className="space-y-3 text-sm text-offwhite/80">
              <li>Ateliers, Milan</li>
              <li>Stockists</li>
              <li>Care &amp; repair</li>
              <li>Contact</li>
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-border pt-8 text-xs text-muted sm:flex-row sm:items-center">
          <span>© {2026} Nocta Eyewear House. All rights reserved.</span>
          <span className="uppercase tracking-editorial">Milan · New York · Tokyo</span>
        </div>
      </div>
    </footer>
  );
}
