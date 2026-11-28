import {
  findVariant,
  type ColorName,
  type LensId,
  type Lens,
  type Product,
  type ProductColor,
} from "./products";

// Rules shared by the bag (client) and the checkout endpoint (server).

/** Most of one variant a single order can hold. */
export const MAX_QTY = 10;
/** Most distinct lines in one order. */
export const MAX_LINES = 20;

export type OrderItem = {
  slug: string;
  color: ColorName;
  lens: LensId;
  qty: number;
};

export type OrderLine = OrderItem & {
  id: string;
  product: Product;
  swatch: ProductColor;
  lensInfo: Lens;
  unit: number;
  total: number;
};

/** One bag line per product + colour + lens. */
export const lineId = (i: Pick<OrderItem, "slug" | "color" | "lens">) =>
  `${i.slug}--${i.color}--${i.lens}`;

/**
 * Price every item from the catalogue. Unknown variants come back as `null`
 * so the caller decides whether to drop them (bag) or reject them (server).
 */
export function resolveLine(item: OrderItem): OrderLine | null {
  const v = findVariant(item.slug, item.color, item.lens);
  if (!v) return null;
  return {
    ...item,
    id: lineId(item),
    product: v.product,
    swatch: v.color,
    lensInfo: v.lens,
    unit: v.unit,
    total: v.unit * item.qty,
  };
}
