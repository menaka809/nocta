import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz", "SOFT", "WONK"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nocta — Frames for the after hours",
  description:
    "Nocta is a luxury eyewear house. Sculptural frames presented like gallery objects — turn each one over in the light.",
  metadataBase: new URL("https://nocta.house"),
  openGraph: {
    title: "Nocta — Frames for the after hours",
    description: "A luxury eyewear house. Frames presented like gallery objects.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="antialiased">
        <SmoothScroll>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
        </SmoothScroll>
        {/* Cinematic overlays — above content, below nav/cart, non-interactive */}
        <div
          aria-hidden
          className="cinematic-vignette pointer-events-none fixed inset-0 z-30"
        />
        <div aria-hidden className="grain pointer-events-none fixed inset-0 z-30" />
      </body>
    </html>
  );
}
