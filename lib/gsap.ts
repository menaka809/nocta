"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Import this module lazily (`await import("@/lib/gsap")`, see useGsap) so
// GSAP stays off the critical path: only sections that animate with it pay
// for it, and only once they near the viewport.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
