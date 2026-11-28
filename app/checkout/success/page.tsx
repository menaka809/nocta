import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import Frames from "@/components/Frames";
import ClearCart from "@/components/checkout/ClearCart";
import StatusPage, { primaryButton, secondaryButton } from "@/components/checkout/StatusPage";
import { getOrder } from "@/lib/orders";
import { formatPrice, getProduct, productHref } from "@/lib/products";

export const metadata: Metadata = {
  title: "Order confirmed",
  description: "Your Nocta order summary.",
  // A private order page: keep it out of search results.
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ session_id?: string | string[] }> };

export default async function SuccessPage({ searchParams }: Props) {
  const raw = (await searchParams).session_id;
  const result = await getOrder(Array.isArray(raw) ? raw[0] : raw);

  if (result.status === "not_found") {
    return (
      <StatusPage eyebrow="Order" title="We couldn't find that order.">
        <p>
          The confirmation link may be incomplete or out of date. Your bag is saved on this
          device if you&apos;d like to check out again.
        </p>
      </StatusPage>
    );
  }
  if (result.status === "unpaid") {
    return (
      <StatusPage eyebrow="Order" title="Payment still processing.">
        <p>Your payment hasn&apos;t completed yet. Refresh this page in a moment to see your order.</p>
      </StatusPage>
    );
  }
  if (result.status === "not_configured") {
    return (
      <StatusPage eyebrow="Order" title="Checkout is switched off.">
        <p>This build has no Stripe test key, so there are no orders to show.</p>
      </StatusPage>
    );
  }
  if (result.status === "error") {
    return (
      <StatusPage
        eyebrow="Order"
        title="We couldn't load your order."
        actions={
          <>
            <a href="" className={primaryButton}>
              Try again
            </a>
            <Link href="/shop" className={secondaryButton}>
              Browse the collection
            </Link>
          </>
        }
      >
        <p>Your payment went through; we just couldn&apos;t reach the order details. Please try again.</p>
      </StatusPage>
    );
  }

  const o = result.summary;
  const firstName = o.name?.split(" ")[0];

  return (
    <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <ClearCart />
      <div className="mx-auto max-w-3xl">
        <p className="mb-6 flex items-center gap-3 text-xs uppercase tracking-editorial text-accent">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-accent">
            <Check className="h-3.5 w-3.5" aria-hidden />
          </span>
          Order confirmed
        </p>
        <h1 className="font-display text-5xl font-medium leading-[0.95] tracking-tight text-offwhite md:text-7xl">
          Thank you{firstName ? `, ${firstName}` : ""}.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
          Your frames are being prepared in the atelier.
          {o.email && (
            <>
              {" "}In a live store your receipt would go to{" "}
              <span className="text-offwhite">{o.email}</span>.
            </>
          )}
        </p>

        <div className="mt-12 border border-border">
          <dl className="grid gap-px bg-border sm:grid-cols-3">
            {[
              { label: "Order number", value: o.order },
              { label: "Ships to", value: o.shipTo ?? "On file" },
              { label: "Delivery", value: "2 to 5 business days" },
            ].map((f) => (
              <div key={f.label} className="bg-bg px-5 py-4">
                <dt className="text-[11px] uppercase tracking-editorial text-muted">{f.label}</dt>
                <dd className="mt-1 text-sm tracking-wide text-offwhite">{f.value}</dd>
              </div>
            ))}
          </dl>

          <h2 className="sr-only">Items</h2>
          <ul className="divide-y divide-border border-t border-border px-5">
            {o.lines.map((l, i) => {
              const product = l.slug ? getProduct(l.slug) : undefined;
              const swatch = product?.colors.find((c) => c.name === l.color);
              return (
                <li key={i} className="flex items-center gap-4 py-5">
                  <div
                    className="flex h-16 w-20 shrink-0 items-center justify-center border border-border"
                    style={{ backgroundColor: swatch?.scene }}
                  >
                    {product && swatch && (
                      <Frames
                        shape={product.shape}
                        rim={product.rim}
                        frame={swatch.frame}
                        lens={swatch.lens}
                        look={l.lens ?? "tint"}
                        className="w-16"
                        strokeWidth={8}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {product ? (
                      <Link
                        href={productHref(product, l.color ?? undefined, l.lens ?? undefined)}
                        className="font-display text-lg text-offwhite transition-colors hover:text-accent"
                      >
                        {l.name}
                      </Link>
                    ) : (
                      <p className="font-display text-lg text-offwhite">{l.name}</p>
                    )}
                    <p className="text-xs uppercase tracking-editorial text-muted">
                      {[l.color, l.lensName && `${l.lensName} lenses`, `Qty ${l.qty}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <p className="text-sm tabular-nums text-offwhite">{formatPrice(l.total)}</p>
                </li>
              );
            })}
          </ul>

          <dl className="space-y-2 border-t border-border px-5 py-5 text-sm">
            <div className="flex justify-between text-muted">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(o.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-muted">
              <dt>Shipping</dt>
              <dd>{o.shipping ? formatPrice(o.shipping) : "Complimentary"}</dd>
            </div>
            <div className="flex items-baseline justify-between pt-2">
              <dt className="text-xs uppercase tracking-editorial text-muted">Total paid</dt>
              <dd className="font-display text-3xl tabular-nums text-offwhite">
                {formatPrice(o.total)}
                <span className="ml-2 font-sans text-xs text-muted">{o.currency}</span>
              </dd>
            </div>
          </dl>
        </div>

        <p className="mt-6 border border-dashed border-line px-4 py-3 text-xs leading-relaxed text-muted">
          <span className="uppercase tracking-editorial text-accent">Test order</span> · This
          payment ran in Stripe test mode, so no money moved and nothing will ship.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/shop" className={primaryButton}>
            Continue shopping
          </Link>
          <Link href="/shipping-returns" className={secondaryButton}>
            Shipping &amp; returns
          </Link>
        </div>
      </div>
    </section>
  );
}
