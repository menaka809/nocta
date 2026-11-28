import type { Metadata } from "next";
import Link from "next/link";
import StatusPage, { primaryButton, secondaryButton } from "@/components/checkout/StatusPage";
import { OpenBagButton, OpenBagOnArrival } from "@/components/checkout/OpenBag";

export const metadata: Metadata = {
  title: "Checkout cancelled",
  description: "Your bag is saved, just as you left it.",
  robots: { index: false, follow: true },
};

export default function CancelledPage() {
  return (
    <>
      <OpenBagOnArrival />
      <StatusPage
        eyebrow="Checkout cancelled"
        title="Your bag is just as you left it."
        actions={
          <>
            <OpenBagButton className={primaryButton}>Review your bag</OpenBagButton>
            <Link href="/shop" className={secondaryButton}>
              Keep browsing
            </Link>
          </>
        }
      >
        <p>No payment was taken. Pick up where you left off whenever you&apos;re ready.</p>
      </StatusPage>
    </>
  );
}
