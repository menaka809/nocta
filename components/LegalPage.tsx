import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL_UPDATED, LEGAL_UPDATED_ISO } from "@/lib/site";

/** Reading layout for the short client-care pages (shipping, privacy). */
export default function LegalPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <article className="px-6 pb-24 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-2xl">
        <p className="text-xs uppercase tracking-editorial text-accent">{eyebrow}</p>
        <h1 className="mt-6 font-display text-5xl font-medium leading-[0.95] tracking-tight text-offwhite md:text-7xl">
          {title}
        </h1>
        <p className="mt-6 text-sm text-muted">
          Last updated <time dateTime={LEGAL_UPDATED_ISO}>{LEGAL_UPDATED}</time>
        </p>
        <p className="mt-10 font-display text-xl font-medium leading-snug tracking-tight text-offwhite md:text-2xl">
          {intro}
        </p>
        <div className="legal mt-4">{children}</div>
        <div className="mt-16 flex flex-wrap gap-x-8 border-t border-border pt-6 text-sm">
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center text-offwhite underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent"
          >
            Shop all frames
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-offwhite"
          >
            Back to Nocta
          </Link>
        </div>
      </div>
    </article>
  );
}
