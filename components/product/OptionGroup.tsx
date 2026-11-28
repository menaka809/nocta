"use client";

import type { ReactNode } from "react";

/**
 * A radio group built on native radio inputs: arrow keys, Tab order and
 * screen-reader semantics come from the browser. Each option renders its own
 * look; the input itself is visually hidden but drives focus and checked state.
 */
export default function OptionGroup<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
  className,
  optionClassName,
  render,
}: {
  name: string;
  legend: ReactNode;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
  optionClassName?: string;
  render: (value: T, checked: boolean) => ReactNode;
}) {
  return (
    <fieldset>
      <legend className="mb-4 flex w-full items-center gap-3 text-xs uppercase tracking-editorial text-muted">
        {legend}
      </legend>
      <div className={className}>
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={o.value}
              className={`relative cursor-pointer has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent ${optionClassName ?? ""}`}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                aria-label={o.label}
                className="sr-only"
              />
              {render(o.value, checked)}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
