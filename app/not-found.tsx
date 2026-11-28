import type { Metadata } from "next";
import Link from "next/link";
import Frames from "@/components/Frames";
import { PRODUCTS, formatPrice } from "@/lib/products";
import { primaryButton, secondaryButton } from "@/components/checkout/StatusPage";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="scene-vignette relative overflow-hidden px-6 pb-24 pt-32 md:px-10 md:pt-40">
      {/* A faint round frame behind the message */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-24 w-[110vw] max-w-[1100px] -translate-x-1/2 opacity-[0.08]">
        <Frames shape="round" frame="#8A8A85" lens="#0E0E0E" className="w-full" />
      </div>

      <div className="relative mx-auto max-w-3xl text-center">
        <p className="mb-6 text-xs uppercase tracking-editorial text-accent">Error 404</p>
        <h1 className="font-display text-5xl font-medium leading-[0.95] tracking-tight text-offwhite md:text-7xl">
          This frame isn&apos;t in the collection.
        </h1>
        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-muted">
          The page may have moved, or the link may be mistyped. The rest of the house is just
          where you left it.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/shop" className={primaryButton}>
            Shop all frames
          </Link>
          <Link href="/" className={secondaryButton}>
            Back to Nocta
          </Link>
        </div>

        <nav aria-label="The frames" className="mx-auto mt-20 max-w-xl text-left">
          <h2 className="mb-2 text-xs uppercase tracking-editorial text-muted">The frames</h2>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {PRODUCTS.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/products/${p.slug}`}
                  className="flex min-h-12 items-center justify-between border-b border-border transition-colors hover:text-accent"
                >
                  <span className="font-display text-lg text-offwhite">{p.name}</span>
                  <span className="text-sm text-muted">{formatPrice(p.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
