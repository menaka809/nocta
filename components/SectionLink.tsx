"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useLenis } from "./SmoothScroll";

/**
 * A link to a "/#section" anchor. On the home page it glides there (Lenis)
 * and moves keyboard focus to the section; elsewhere it navigates normally.
 * Without JavaScript it's a plain anchor.
 */
export default function SectionLink({
  href,
  onClick,
  ...rest
}: ComponentProps<typeof Link> & { href: string }) {
  const { onSectionLink } = useLenis();
  const handle = onSectionLink(href);
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        handle(e);
      }}
      {...rest}
    />
  );
}
