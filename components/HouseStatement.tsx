"use client";

import { Fragment, useRef } from "react";
import { useGsap } from "./useGsap";

const TEXT =
  "Every Nocta frame begins as a single block of Italian acetate or a bar of Japanese titanium, and ends in a spotlight. We make eyewear the way a house makes couture: slowly, and only when it is right.";

export default function HouseStatement() {
  const rootRef = useRef<HTMLDivElement>(null);

  // Words brighten as the statement scrolls through. Without GSAP (reduced
  // motion, or before it loads) every word is simply fully visible.
  useGsap(rootRef, ({ gsap }, root) => {
    const words = root.querySelectorAll("[data-word]");
    const tween = gsap.fromTo(
      words,
      { opacity: 0.12 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.4,
        scrollTrigger: {
          trigger: root,
          start: "top 70%",
          end: "bottom 70%",
          scrub: 0.8,
        },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.revert();
    };
  });

  return (
    <section
      id="house"
      aria-labelledby="house-title"
      className="px-6 py-28 sm:py-40 md:px-10 md:py-56"
    >
      <div ref={rootRef} className="mx-auto max-w-4xl text-center">
        <h2
          id="house-title"
          className="mb-8 text-xs uppercase tracking-editorial text-accent sm:mb-10"
        >
          The House
        </h2>
        <p className="font-display text-2xl font-medium leading-[1.45] tracking-tight text-offwhite sm:text-3xl md:text-[2.6rem] md:leading-[1.4]">
          {/* The space sits between the word spans: inside an inline-block a
              trailing space collapses and the words run together. */}
          {TEXT.split(" ").map((w, i) => (
            <Fragment key={i}>
              <span data-word className="inline-block">
                {w}
              </span>{" "}
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
