import Link from "next/link";
import type { ReactNode } from "react";

/** A centred message page for checkout outcomes (cancelled, not found…). */
export default function StatusPage({
  eyebrow,
  title,
  children,
  actions,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="scene-vignette flex min-h-[80svh] items-center px-6 pb-24 pt-32 md:px-10">
      <div className="mx-auto w-full max-w-2xl text-center">
        <p className="mb-6 text-xs uppercase tracking-editorial text-accent">{eyebrow}</p>
        <h1 className="font-display text-5xl font-medium leading-[0.95] tracking-tight text-offwhite md:text-7xl">
          {title}
        </h1>
        <div className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-muted">{children}</div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {actions ?? (
            <Link href="/shop" className={primaryButton}>
              Browse the collection
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export const primaryButton =
  "inline-flex min-h-12 items-center justify-center bg-accent px-8 text-xs uppercase tracking-editorial text-bg transition-colors hover:bg-accent-soft";
export const secondaryButton =
  "inline-flex min-h-12 items-center justify-center border border-line px-8 text-xs uppercase tracking-editorial text-offwhite transition-colors hover:border-accent";
