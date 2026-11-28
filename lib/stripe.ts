import "server-only";
import Stripe from "stripe";

// This store is a demo: it only ever talks to Stripe in test mode. A live key
// is treated as missing, so a misconfigured deploy can never take real money.
function testKey(): string | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  if (!key.startsWith("sk_test_") && !key.startsWith("rk_test_")) {
    console.warn("[stripe] STRIPE_SECRET_KEY is not a test key; checkout stays off");
    return null;
  }
  return key;
}

/** Whether checkout can run (a Stripe test key is configured). */
export function checkoutEnabled(): boolean {
  return testKey() !== null;
}

let client: Stripe | null = null;

/** Lazily created client, or null when checkout is switched off. */
export function getStripe(): Stripe | null {
  const key = testKey();
  if (!key) return null;
  client ??= new Stripe(key, { maxNetworkRetries: 1, timeout: 15_000 });
  return client;
}
