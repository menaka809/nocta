import Link from "next/link";
import { PRODUCTS } from "@/lib/products";

const linkClass =
  "inline-flex min-h-11 items-center text-sm text-offwhite/80 transition-colors hover:text-accent md:min-h-9";

const CARE = [
  { label: "Shop all frames", href: "/shop" },
  { label: "Shipping & returns", href: "/shipping-returns" },
  { label: "Privacy", href: "/privacy" },
];

export default function Footer() {
  return (
    <footer className="border-t border-border px-6 pt-16 pb-10 sm:pt-20 md:px-10">
      <div className="mx-auto max-w-350">
        <div className="grid gap-10 sm:grid-cols-2 sm:gap-12 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <p className="font-display text-4xl font-medium tracking-tight text-offwhite md:text-5xl">
              Nocta
            </p>
            <p className="mt-4 max-w-xs font-display text-lg italic text-muted">
              Frames for the after hours.
            </p>
          </div>

          <nav aria-labelledby="footer-frames">
            <h2 id="footer-frames" className="mb-4 text-xs uppercase tracking-editorial text-muted">
              The Frames
            </h2>
            <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-1">
              {PRODUCTS.map((p) => (
                <li key={p.slug}>
                  <Link href={`/products/${p.slug}`} className={linkClass}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-care">
            <h2 id="footer-care" className="mb-4 text-xs uppercase tracking-editorial text-muted">
              Client care
            </h2>
            <ul>
              {CARE.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="mt-16 border-t border-border pt-8 text-xs text-muted">
          © 2026 Nocta Eyewear House. A concept store; orders run in test mode.
        </p>
      </div>
    </footer>
  );
}
