import { NextResponse } from "next/server";
import { z } from "zod";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { CURRENCY } from "@/lib/products";
import { MAX_LINES, MAX_QTY, lineId, resolveLine, type OrderItem, type OrderLine } from "@/lib/order";
import type { CheckoutErrorCode, CheckoutResponse } from "@/lib/checkout";

export const runtime = "nodejs";

// The client sends only what was chosen (slug, colour, lens, quantity).
// Names and prices are rebuilt from the catalogue here; nothing the browser
// says about money is trusted.
const schema = z.object({
  items: z
    .array(
      z.object({
        slug: z.string().min(1).max(40),
        color: z.string().min(1).max(20),
        lens: z.string().min(1).max(20),
        qty: z.number().int().min(1).max(MAX_QTY),
      })
    )
    .min(1)
    .max(MAX_LINES),
});

const MAX_BODY_BYTES = 4096;
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 6;
const hits = new Map<string, { count: number; start: number }>();

/** Best-effort, per-instance rate limit. Returns seconds to wait, or null. */
function rateLimit(key: string): number | null {
  const now = Date.now();
  // Prune expired windows so the map can't grow without bound.
  if (hits.size > 500) {
    for (const [k, v] of hits) if (now - v.start > WINDOW_MS) hits.delete(k);
  }
  const rec = hits.get(key);
  if (!rec || now - rec.start > WINDOW_MS) {
    hits.set(key, { count: 1, start: now });
    return null;
  }
  rec.count += 1;
  if (rec.count <= MAX_PER_WINDOW) return null;
  return Math.ceil((rec.start + WINDOW_MS - now) / 1000);
}

function fail(code: CheckoutErrorCode, error: string, status: number, retryAfter?: number) {
  const body: CheckoutResponse = { ok: false, code, error, ...(retryAfter ? { retryAfter } : {}) };
  return NextResponse.json(body, {
    status,
    headers: retryAfter ? { "Retry-After": String(retryAfter) } : undefined,
  });
}

/** NOC-YYMMDD-XXXX, readable over the phone (no 0/O or 1/I). */
function orderNumber(): string {
  const d = new Date();
  const date = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const tail = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `NOC-${date}-${tail}`;
}

export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) {
    return fail("not_configured", "Checkout is switched off in this build.", 503);
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const wait = rateLimit(ip);
  if (wait) {
    return fail(
      "rate_limited",
      `Too many checkout attempts. Please try again in ${wait} seconds.`,
      429,
      wait
    );
  }

  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return fail("too_large", "That request is too large.", 413);
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return fail("too_large", "That request is too large.", 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail("invalid", "That request couldn't be read. Please try again.", 400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return fail("invalid", "Something in your bag isn't valid. Please review it and try again.", 422);
  }

  // Merge repeats of the same variant, then price every line from the catalogue.
  const merged = new Map<string, OrderItem>();
  for (const item of parsed.data.items) {
    const key = lineId(item as OrderItem);
    const prev = merged.get(key);
    merged.set(key, { ...(item as OrderItem), qty: (prev?.qty ?? 0) + item.qty });
  }
  const lines: OrderLine[] = [];
  for (const item of merged.values()) {
    if (item.qty > MAX_QTY) {
      return fail("invalid", `You can order up to ${MAX_QTY} of each frame.`, 422);
    }
    const line = resolveLine(item);
    if (!line) {
      return fail(
        "unavailable",
        "One of the frames in your bag is no longer available in that colour or lens. Please remove it and try again.",
        422
      );
    }
    lines.push(line);
  }

  const origin = new URL(req.url).origin;
  const order = orderNumber();
  const idempotencyKey = req.headers.get("idempotency-key")?.slice(0, 64) || undefined;

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    // Charge in the store's own currency so Stripe's total matches the bag and
    // the receipt exactly (no automatic conversion to the visitor's currency).
    adaptive_pricing: { enabled: false },
    // Cards only (wallets like Apple Pay and Link ride on top), so the
    // card form opens straight away for the 4242 test card.
    allowed_payment_method_types: ["card"],
    client_reference_id: order,
    metadata: { order },
    payment_intent_data: { metadata: { order } },
    line_items: lines.map((l) => ({
      quantity: l.qty,
      price_data: {
        currency: CURRENCY.toLowerCase(),
        unit_amount: l.unit * 100,
        product_data: {
          name: `${l.product.name} · ${l.color}`,
          description: `${l.lensInfo.name} lenses${l.lensInfo.price ? ` (+$${l.lensInfo.price})` : ""}. ${l.product.material}.`,
          metadata: { slug: l.slug, color: l.color, lens: l.lens },
        },
      },
    })),
    shipping_address_collection: { allowed_countries: SHIP_TO },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: "Complimentary express shipping",
          fixed_amount: { amount: 0, currency: CURRENCY.toLowerCase() },
          delivery_estimate: {
            minimum: { unit: "business_day", value: 2 },
            maximum: { unit: "business_day", value: 5 },
          },
        },
      },
    ],
    custom_text: {
      submit: { message: "Test mode: no real payment is taken. Use card 4242 4242 4242 4242." },
    },
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/checkout/cancelled`,
  };

  try {
    const session = await stripe.checkout.sessions.create(
      params,
      idempotencyKey ? { idempotencyKey } : undefined
    );
    if (!session.url) throw new Error("Stripe returned no checkout URL");
    const ok: CheckoutResponse = { ok: true, url: session.url };
    return NextResponse.json(ok);
  } catch (err) {
    // Log the Stripe error type only; never the request or customer details.
    const type = (err as { type?: string })?.type ?? "unknown";
    console.error(`[checkout] session create failed (${type})`);
    return fail("server", "Checkout couldn't start just now. Please try again in a moment.", 502);
  }
}

// "Complimentary shipping worldwide": Stripe needs an explicit list.
const SHIP_TO: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[] = [
  "AE", "AR", "AT", "AU", "BE", "BG", "BR", "CA", "CH", "CL", "CN", "CO", "CY", "CZ",
  "DE", "DK", "EE", "EG", "ES", "FI", "FR", "GB", "GR", "HK", "HR", "HU", "ID", "IE",
  "IL", "IN", "IS", "IT", "JP", "KE", "KR", "LK", "LT", "LU", "LV", "MA", "MT", "MX",
  "MY", "NG", "NL", "NO", "NZ", "PE", "PH", "PK", "PL", "PT", "QA", "RO", "SA", "SE",
  "SG", "SI", "SK", "TH", "TR", "TW", "UA", "US", "UY", "VN", "ZA",
];
