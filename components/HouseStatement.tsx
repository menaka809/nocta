"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const TEXT =
  "Every Nocta frame begins as a single block of Italian acetate and ends in a spotlight. We make eyewear the way a house makes couture — slowly, and only when it is right.";

export default function HouseStatement() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const words = root.querySelectorAll("[data-word]");
      gsap.set(words, { opacity: 0.12 });
      gsap.to(words, {
        opacity: 1,
        ease: "none",
        stagger: 0.4,
        scrollTrigger: {
          trigger: root,
          start: "top 70%",
          end: "bottom 70%",
          scrub: 0.8,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section id="house" className="px-6 py-28 sm:py-40 md:px-10 md:py-56">
      <div ref={rootRef} className="mx-auto max-w-4xl text-center">
        <p className="mb-8 text-xs uppercase tracking-editorial text-accent sm:mb-10">
          The House
        </p>
        <p className="font-display text-2xl font-medium leading-[1.45] tracking-tight text-offwhite sm:text-3xl md:text-[2.6rem] md:leading-[1.4]">
          {TEXT.split(" ").map((w, i) => (
            <span key={i} data-word className="inline-block">
              {w}
              {" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
