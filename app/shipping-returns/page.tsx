import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Shipping & returns",
  description:
    "Complimentary express shipping and 30-day returns on every Nocta frame, worldwide.",
  alternates: { canonical: "/shipping-returns" },
};

export default function ShippingReturnsPage() {
  return (
    <LegalPage
      eyebrow="Client care"
      title="Shipping & returns"
      intro="Every frame ships free, insured and tracked, and every frame can come back within 30 days."
    >
      <h2>Shipping</h2>
      <ul>
        <li>
          <strong>Complimentary express shipping</strong> to every country we deliver to, with
          no minimum order.
        </li>
        <li>Orders leave the atelier within one business day and arrive in 2 to 5 business days.</li>
        <li>Each frame travels in its case, fully insured, with tracking sent by email.</li>
        <li>Duties and import taxes are included in the price at checkout, so nothing is due on delivery.</li>
      </ul>

      <h2>Returns</h2>
      <ul>
        <li>
          Return any frame within <strong>30 days</strong> of delivery for a full refund to your
          original payment method.
        </li>
        <li>Frames should be unworn beyond trying on, in their case, with all packaging.</li>
        <li>Returns are free: we email a prepaid label, and refunds land within 5 business days of arrival.</li>
      </ul>

      <h2>Exchanges &amp; repairs</h2>
      <p>
        Prefer another colour or lens? Exchanges are free within the same 30 days. Every frame
        also carries a two-year guarantee against manufacturing faults.
      </p>

      <h2>About this store</h2>
      <p>
        Nocta is a concept storefront. Checkout runs in Stripe test mode, so no real payment is
        taken and no order ships. Browse, build a bag and try the full checkout with the test
        card from <Link href="/shop">the shop</Link>.
      </p>
    </LegalPage>
  );
}
