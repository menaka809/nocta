import {
  COLOR_NAMES,
  PRICE_BANDS,
  PRODUCTS,
  SHAPES,
  colorParam,
  priceBand,
  type ColorName,
  type PriceBandId,
  type Product,
  type Shape,
} from "./products";

// Shop filters live in the URL (?shape=round,cat-eye&color=amber&price=
// under-280&sort=price-asc) so any view can be shared. Within a group the
// choices are OR; across groups they're AND.

export const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
] as const;

export type SortId = (typeof SORTS)[number]["id"];

export type Filters = {
  shape: Shape[];
  color: ColorName[];
  price: PriceBandId[];
  sort: SortId;
};

export type Facet = "shape" | "color" | "price";

export const NO_FILTERS: Filters = { shape: [], color: [], price: [], sort: "featured" };

const list = (v: string | null) =>
  (v ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

/** Read filters from search params, ignoring anything unknown. */
export function parseFilters(params: URLSearchParams): Filters {
  const shapes = SHAPES.map((s) => s.id);
  const bands = PRICE_BANDS.map((b) => b.id as PriceBandId);
  const sort = params.get("sort");
  return {
    shape: shapes.filter((s) => list(params.get("shape")).includes(s)),
    color: COLOR_NAMES.filter((c) => list(params.get("color")).includes(colorParam(c))),
    price: bands.filter((b) => list(params.get("price")).includes(b)),
    sort: SORTS.some((s) => s.id === sort) ? (sort as SortId) : "featured",
  };
}

/** The query string for a set of filters ("" when nothing is set). */
export function filtersToQuery(f: Filters): string {
  const params = new URLSearchParams();
  if (f.shape.length) params.set("shape", f.shape.join(","));
  if (f.color.length) params.set("color", f.color.map(colorParam).join(","));
  if (f.price.length) params.set("price", f.price.join(","));
  if (f.sort !== "featured") params.set("sort", f.sort);
  // Keep the commas readable in shared links.
  return params.toString().replace(/%2C/g, ",");
}

function matches(p: Product, f: Filters, skip?: Facet): boolean {
  if (skip !== "shape" && f.shape.length && !f.shape.includes(p.shape)) return false;
  if (skip !== "color" && f.color.length && !p.colors.some((c) => f.color.includes(c.name)))
    return false;
  if (skip !== "price" && f.price.length && !f.price.includes(priceBand(p.price))) return false;
  return true;
}

export function applyFilters(f: Filters): Product[] {
  const found = PRODUCTS.filter((p) => matches(p, f));
  if (f.sort === "price-asc") return [...found].sort((a, b) => a.price - b.price);
  if (f.sort === "price-desc") return [...found].sort((a, b) => b.price - a.price);
  return found;
}

/**
 * How many frames an option would show if chosen, given the other groups:
 * the live count beside each filter.
 */
export function facetCount(f: Filters, facet: Facet, value: string): number {
  return PRODUCTS.filter((p) => {
    if (!matches(p, f, facet)) return false;
    if (facet === "shape") return p.shape === value;
    if (facet === "color") return p.colors.some((c) => c.name === value);
    return priceBand(p.price) === value;
  }).length;
}

export const activeCount = (f: Filters) => f.shape.length + f.color.length + f.price.length;

export function toggle<T extends string>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
}
