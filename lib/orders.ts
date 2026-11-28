import "server-only";
import type Stripe from "stripe";
import { getStripe } from "./stripe";
import { findVariant, type ColorName, type LensId } from "./products";

export type OrderSummary = {
  order: string;
  email: string | null;
  name: string | null;
  shipTo: string | null;
  lines: {
    name: string;
    slug: string | null;
    color: ColorName | null;
    lens: LensId | null;
    lensName: string | null;
    qty: number;
    total: number;
  }[];
  subtotal: number;
  shipping: number;
  total: number;
  currency: string;
};

export type OrderResult =
  | { status: "paid"; summary: OrderSummary }
  | { status: "unpaid" }
  | { status: "not_found" }
  | { status: "not_configured" }
  | { status: "error" };

const SESSION_ID = /^cs_test_[A-Za-z0-9]{10,200}$/;

const regions =
  typeof Intl.DisplayNames === "function"
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

/** Look up a finished Checkout session for the confirmation page. */
export async function getOrder(sessionId: string | undefined): Promise<OrderResult> {
  if (!sessionId || !SESSION_ID.test(sessionId)) return { status: "not_found" };
  const stripe = getStripe();
  if (!stripe) return { status: "not_configured" };

  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items.data.price.product"],
    });
  } catch (err) {
    const code = (err as { statusCode?: number })?.statusCode;
    if (code === 404) return { status: "not_found" };
    console.error(`[order] session retrieve failed (${(err as { type?: string })?.type ?? "unknown"})`);
    return { status: "error" };
  }

  if (session.payment_status !== "paid") return { status: "unpaid" };

  const ship = session.collected_information?.shipping_details;
  const addr = ship?.address;
  const country = addr?.country ? (regions?.of(addr.country) ?? addr.country) : null;
  const shipTo = [addr?.city, country].filter(Boolean).join(", ") || null;

  const lines = (session.line_items?.data ?? []).map((li) => {
    const product = li.price?.product;
    const meta = product && typeof product === "object" && !("deleted" in product && product.deleted)
      ? (product as Stripe.Product).metadata
      : {};
    const variant = meta.slug ? findVariant(meta.slug, meta.color, meta.lens) : undefined;
    return {
      name: variant?.product.name ?? li.description ?? "Frame",
      slug: variant?.product.slug ?? null,
      color: variant?.color.name ?? null,
      lens: variant?.lens.id ?? null,
      lensName: variant?.lens.name ?? null,
      qty: li.quantity ?? 1,
      total: li.amount_total / 100,
    };
  });

  return {
    status: "paid",
    summary: {
      order: session.metadata?.order ?? session.client_reference_id ?? session.id.slice(-10),
      email: session.customer_details?.email ?? null,
      name: ship?.name ?? session.customer_details?.name ?? null,
      shipTo,
      lines,
      subtotal: (session.amount_subtotal ?? 0) / 100,
      shipping: (session.total_details?.amount_shipping ?? 0) / 100,
      total: (session.amount_total ?? 0) / 100,
      currency: session.currency?.toUpperCase() ?? "USD",
    },
  };
}
