"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig } from "framer-motion";
import SmoothScroll from "./SmoothScroll";
import { onFirstInteraction } from "@/lib/firstInteraction";

// framer-motion animation features arrive in their own chunk on the
// visitor first tap, key press, wheel or scroll (or after a few seconds),
// so they stay out of the initial load. Components use the lightweight m.*
// elements; nothing above the fold animates with them (the hero is CSS),
// and everything they reveal sits below it, behind a scroll.
const loadFeatures = () =>
  new Promise<void>((resolve) => onFirstInteraction(resolve, 6000))
    .then(() => import("./motionFeatures"))
    .then((mod) => mod.default);

/**
 * Client-side providers. MotionConfig makes every framer-motion animation
 * honour the OS "reduce motion" setting: transforms are skipped and only
 * opacity and colour changes remain.
 */
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <SmoothScroll>{children}</SmoothScroll>
      </MotionConfig>
    </LazyMotion>
  );
}
