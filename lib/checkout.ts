// The checkout endpoint's contract, shared by the bag and the API route.

export type CheckoutRequest = {
  items: { slug: string; color: string; lens: string; qty: number }[];
};

export type CheckoutErrorCode =
  | "not_configured"
  | "rate_limited"
  | "invalid"
  | "unavailable"
  | "too_large"
  | "server";

export type CheckoutResponse =
  | { ok: true; url: string }
  | { ok: false; code: CheckoutErrorCode; error: string; retryAfter?: number };

export const TEST_CARD = "4242 4242 4242 4242";
