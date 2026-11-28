import Link from "next/link";
import FrameOutline from "./FrameOutline";

/**
 * Server-rendered and animated with CSS only, so the wordmark and copy are on
 * screen in the first paint (before any JavaScript) and nothing shifts.
 */
export default function Hero() {
  return (
    <section className="scene-vignette relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 pt-24 pb-16">
      {/* Ambient drifting frame + spotlight */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[90vh] w-[90vh] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle,rgba(176,141,87,0.08),transparent_62%)]" />
        <div className="hero-ghost absolute left-1/2 top-[42%] w-[120vw] max-w-350 -translate-x-1/2 -translate-y-1/2 md:w-[80vw]">
          <div className="animate-drift">
            <FrameOutline shape="aviator" className="w-full" />
          </div>
        </div>
      </div>

      <div className="hero-rise mb-8 flex items-center gap-3 sm:gap-4" style={{ animationDelay: "0.15s" }}>
        <span className="h-px w-5 bg-accent/40 sm:w-8" />
        <p className="whitespace-nowrap text-[11px] uppercase tracking-editorial text-accent sm:text-xs">
          The Nocta Eyewear House
        </p>
        <span className="h-px w-5 bg-accent/40 sm:w-8" />
      </div>

      {/* Solid text paints at once (it is the LCP); the gold sweep is a
          separate decorative layer on top, desktop only. */}
      <h1 className="relative font-display text-[22vw] font-medium leading-[0.85] tracking-tight text-offwhite md:text-[16vw] lg:text-[13rem]">
        NOCTA
        <span aria-hidden className="hero-sheen absolute inset-0">
          NOCTA
        </span>
      </h1>

      <p
        className="hero-rise mt-8 max-w-md text-center font-display text-lg italic text-muted md:text-xl"
        style={{ animationDelay: "0.5s" }}
      >
        Frames for the after hours.
      </p>

      {/* One clear way in, with a quiet scroll hint below it */}
      <div
        className="hero-rise mt-10 flex flex-col items-center gap-8"
        style={{ animationDelay: "0.7s" }}
      >
        <Link
          href="/shop"
          className="inline-flex min-h-12 items-center bg-accent px-9 text-xs uppercase tracking-editorial text-bg transition-colors hover:bg-accent-soft"
        >
          Shop the collection
        </Link>
        <span aria-hidden className="h-12 w-px bg-gradient-to-b from-accent to-transparent" />
      </div>
    </section>
  );
}
