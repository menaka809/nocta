"use client";

import { Check } from "lucide-react";
import type { ReactNode } from "react";
import {
  COLOR_NAMES,
  PRICE_BANDS,
  SHAPES,
  colorSwatch,
} from "@/lib/products";
import { facetCount, toggle, type Facet, type Filters } from "@/lib/shop";

/** The three filter groups, shared by the desktop sidebar and the phone sheet. */
export default function FilterPanel({
  filters,
  onChange,
  idPrefix,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  idPrefix: string;
}) {
  const set = <K extends Facet>(facet: K, value: Filters[K][number]) =>
    onChange({
      ...filters,
      [facet]: toggle(filters[facet] as string[], value as string),
    });

  return (
    <div className="space-y-9">
      <Group legend="Shape">
        {SHAPES.map((s) => (
          <Option
            key={s.id}
            id={`${idPrefix}-shape-${s.id}`}
            label={s.label}
            checked={filters.shape.includes(s.id)}
            count={facetCount(filters, "shape", s.id)}
            onToggle={() => set("shape", s.id)}
          />
        ))}
      </Group>

      <Group legend="Colour">
        {COLOR_NAMES.map((name) => {
          const c = colorSwatch(name);
          return (
            <Option
              key={name}
              id={`${idPrefix}-color-${name}`}
              label={name}
              checked={filters.color.includes(name)}
              count={facetCount(filters, "color", name)}
              onToggle={() => set("color", name)}
              swatch={`linear-gradient(135deg, ${c.frame}, ${c.lens})`}
            />
          );
        })}
      </Group>

      <Group legend="Price">
        {PRICE_BANDS.map((b) => (
          <Option
            key={b.id}
            id={`${idPrefix}-price-${b.id}`}
            label={b.label}
            checked={filters.price.includes(b.id)}
            count={facetCount(filters, "price", b.id)}
            onToggle={() => set("price", b.id)}
          />
        ))}
      </Group>
    </div>
  );
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-xs uppercase tracking-editorial text-accent">{legend}</legend>
      <div className="flex flex-col">{children}</div>
    </fieldset>
  );
}

function Option({
  id,
  label,
  checked,
  count,
  onToggle,
  swatch,
}: {
  id: string;
  label: string;
  checked: boolean;
  count: number;
  onToggle: () => void;
  swatch?: string;
}) {
  const empty = count === 0 && !checked;
  return (
    <label
      htmlFor={id}
      className={`group flex min-h-11 cursor-pointer items-center gap-3 text-sm transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent ${
        empty ? "text-muted" : "text-offwhite hover:text-accent"
      }`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${
          checked ? "border-accent bg-accent text-bg" : "border-line group-hover:border-muted"
        }`}
      >
        {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
      </span>
      {swatch && (
        <span
          aria-hidden
          className="h-4 w-4 shrink-0 rounded-full border border-line"
          style={{ background: swatch }}
        />
      )}
      <span className="flex-1">{label}</span>
      <span className="text-xs tabular-nums text-muted">
        {count}
        <span className="sr-only"> {count === 1 ? "frame" : "frames"}</span>
      </span>
    </label>
  );
}
