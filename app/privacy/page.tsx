import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Nocta stores, why, and who handles it. Short and plain.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Client care"
      title="Privacy"
      intro="We keep as little as possible: your bag stays on your device, and payment details never touch our servers."
    >
      <h2>What we store</h2>
      <ul>
        <li>
          <strong>Your bag.</strong> The frames, colours, lenses and quantities you choose are
          saved in your browser&apos;s local storage so the bag survives a refresh. It never
          leaves your device until you check out, and clearing your browser data removes it.
        </li>
        <li>
          <strong>Nothing else.</strong> No accounts, no tracking cookies, no analytics and no
          advertising pixels.
        </li>
      </ul>

      <h2>Checkout</h2>
      <p>
        When you check out, the items in your bag are sent to{" "}
        <a href="https://stripe.com/privacy" rel="noopener noreferrer" target="_blank">
          Stripe
        </a>
        , which hosts the payment page. Your name, email, shipping address and card details are
        entered there and handled by Stripe under its own privacy policy; we only read them
        back to show your order confirmation. This store runs in Stripe&apos;s test mode, so no
        real payment is ever taken.
      </p>

      <h2>Hosting</h2>
      <p>
        The site is hosted on Vercel, which keeps standard server logs (such as IP address and
        browser type) for security and reliability. To stop abuse, the checkout briefly counts
        requests per IP address in memory; that count is never stored.
      </p>

      <h2>Changes</h2>
      <p>If this page changes, the date at the top changes with it.</p>
    </LegalPage>
  );
}
