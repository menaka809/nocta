"use client";

import { useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "../ProductCard";
import FilterPanel from "./FilterPanel";
import { useDialog } from "../useDialog";
import { PRICE_BANDS, SHAPES } from "@/lib/products";
import {
  NO_FILTERS,
  SORTS,
  activeCount,
  applyFilters,
  type Filters,
  type SortId,
} from "@/lib/shop";

const lux = [0.65, 0.05, 0.1, 1] as const;

const plural = (n: number) => `${n} ${n === 1 ? "frame" : "frames"}`;

/**
 * The shop grid with filters and sort. Pure view: the parent owns the filters
 * (and keeps them in the URL). Desktop gets a sidebar; phones get a sheet.
 */
export default function ShopView({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
}) {
  const results = applyFilters(filters);
  const active = activeCount(filters);
  const clear = () => onChange({ ...NO_FILTERS, sort: filters.sort });

  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  useDialog({ open: sheetOpen, onClose: () => setSheetOpen(false), containers: [sheetRef] });

  const chips = [
    ...filters.shape.map((v) => ({
      key: `shape-${v}`,
      label: SHAPES.find((s) => s.id === v)!.label,
      remove: () => onChange({ ...filters, shape: filters.shape.filter((x) => x !== v) }),
    })),
    ...filters.color.map((v) => ({
      key: `color-${v}`,
      label: v,
      remove: () => onChange({ ...filters, color: filters.color.filter((x) => x !== v) }),
    })),
    ...filters.price.map((v) => ({
      key: `price-${v}`,
      label: PRICE_BANDS.find((b) => b.id === v)!.label,
      remove: () => onChange({ ...filters, price: filters.price.filter((x) => x !== v) }),
    })),
  ];

  return (
    <div className="mx-auto grid max-w-350 grid-cols-1 gap-10 px-6 pb-28 md:px-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
      {/* Desktop sidebar */}
      <aside aria-label="Filters" className="hidden lg:block">
        <div className="sticky top-28">
          <div className="mb-6 flex min-h-11 items-center justify-between border-b border-border pb-3">
            <h2 className="text-xs uppercase tracking-editorial text-offwhite">Filter</h2>
            {active > 0 && (
              <button
                type="button"
                onClick={clear}
                className="min-h-11 text-xs uppercase tracking-editorial text-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
          <FilterPanel filters={filters} onChange={onChange} idPrefix="side" />
        </div>
      </aside>

      <div className="min-w-0">
        {/* Toolbar: count, filters (phones), sort */}
        <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <p
            className="font-display text-xl text-offwhite"
            aria-live="polite"
            aria-atomic="true"
          >
            {plural(results.length)}
            {active > 0 && <span className="sr-only"> match your filters</span>}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-haspopup="dialog"
              className="flex min-h-11 shrink-0 items-center gap-2 border border-line px-3 text-xs uppercase tracking-editorial text-offwhite transition-colors hover:border-accent sm:px-4 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden />
              Filters
              {active > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] tracking-normal text-bg">
                  {active}
                </span>
              )}
            </button>

            <label className="relative flex min-w-0 flex-1 items-center sm:flex-none">
              <span className="sr-only">Sort by</span>
              <select
                value={filters.sort}
                onChange={(e) => onChange({ ...filters, sort: e.target.value as SortId })}
                className="min-h-11 w-full min-w-0 cursor-pointer appearance-none truncate border border-line bg-bg py-2 pl-3 pr-9 text-sm text-offwhite transition-colors hover:border-accent sm:w-auto sm:pl-4 sm:pr-10 sm:text-xs sm:uppercase sm:tracking-editorial"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden
                className="pointer-events-none absolute right-3 h-4 w-4 text-muted"
              />
            </label>
          </div>
        </div>

        {/* Active filters */}
        {chips.length > 0 && (
          <ul aria-label="Active filters" className="mt-4 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <li key={c.key}>
                <button
                  type="button"
                  onClick={c.remove}
                  aria-label={`Remove filter: ${c.label}`}
                  className="flex min-h-9 items-center gap-2 border border-accent/40 bg-accent/10 pl-3 pr-2 text-xs text-offwhite transition-colors hover:border-accent"
                >
                  {c.label}
                  <X className="h-3.5 w-3.5 text-accent" aria-hidden />
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={clear}
                className="min-h-9 px-2 text-xs uppercase tracking-editorial text-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
              >
                Clear filters
              </button>
            </li>
          </ul>
        )}

        {/* Results */}
        {results.length > 0 ? (
          <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((p) => {
              const shown =
                p.colors.find((c) => filters.color.includes(c.name)) ?? p.colors[0];
              return (
                <li key={p.slug}>
                  <ProductCard product={p} color={shown} headingLevel="h2" />
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-10 flex flex-col items-center border border-dashed border-line px-6 py-20 text-center">
            <p className="font-display text-3xl text-offwhite">No frames match those filters.</p>
            <p className="mt-3 max-w-sm text-sm text-muted">
              Try removing a filter, or clear them all to see the whole collection.
            </p>
            <button
              type="button"
              onClick={clear}
              className="mt-8 min-h-12 border border-accent/50 px-8 text-xs uppercase tracking-editorial text-offwhite transition-colors hover:bg-accent hover:text-bg"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Phone filter sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <m.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSheetOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <m.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="filter-sheet-title"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.5, ease: lux }}
              className="absolute inset-x-0 bottom-0 flex max-h-[88svh] flex-col border-t border-border bg-bg"
            >
              <div className="flex items-center justify-between border-b border-border py-2 pl-6 pr-3">
                <h2 id="filter-sheet-title" className="text-xs uppercase tracking-editorial text-offwhite">
                  Filter frames
                </h2>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Close filters"
                  className="flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-offwhite"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
              <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-6 py-6">
                <FilterPanel filters={filters} onChange={onChange} idPrefix="sheet" />
              </div>
              <div className="flex gap-3 border-t border-border px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={clear}
                  disabled={active === 0}
                  className="min-h-12 flex-1 border border-line text-xs uppercase tracking-editorial text-offwhite transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="min-h-12 flex-[2] bg-accent text-xs uppercase tracking-editorial text-bg transition-colors hover:bg-accent-soft"
                >
                  {results.length > 0 ? `Show ${plural(results.length)}` : "No matches"}
                </button>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
