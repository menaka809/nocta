// The catalogue: every price, colour and lens the store sells. The server
// rebuilds checkout line items from this file, so it's the single source of
// truth for what things cost.

export type ColorName = "Onyx" | "Amber" | "Slate" | "Bordeaux" | "Ivory";

export type ProductColor = {
  name: ColorName;
  /** Frame material colour, used for the SVG frame + rotation. */
  frame: string;
  /** Lens tint (the sun lens is drawn in this colour). */
  lens: string;
  /** Scene backdrop this variant shifts the room to. */
  scene: string;
};

export type Shape = "round" | "aviator" | "cat-eye" | "rectangular";

/** Rim weight: fine metal-thin lines or bold acetate. */
export type Rim = "fine" | "bold";

export type LensId = "clear" | "sun" | "blue-light";

export type Lens = {
  id: LensId;
  name: string;
  note: string;
  /** Add-on to the frame price, in whole dollars. */
  price: number;
};

export type Fit = {
  size: "Narrow" | "Medium" | "Large" | "Wide";
  /** Lens width, bridge width and temple length, in millimetres. */
  lens: number;
  bridge: number;
  temple: number;
};

export type Product = {
  slug: string;
  name: string;
  shape: Shape;
  rim: Rim;
  /** Frame price in whole US dollars (lenses add to it). */
  price: number;
  tagline: string;
  description: string;
  detail: string;
  material: string;
  /** Frame weight in grams. */
  weight: number;
  madeIn: string;
  fit: Fit;
  colors: ProductColor[];
  /** Shown as a full editorial moment on the home page. */
  featured?: boolean;
};

export const CURRENCY = "USD";

const COLORS: Record<ColorName, Omit<ProductColor, "name">> = {
  Onyx: { frame: "#1c1c1c", lens: "#0c0c0c", scene: "#0E0E0E" },
  Amber: { frame: "#7a4b1e", lens: "#3a2410", scene: "#14100b" },
  Slate: { frame: "#3b4048", lens: "#161a1f", scene: "#0d1013" },
  Bordeaux: { frame: "#5c2231", lens: "#2a0f16", scene: "#120a0d" },
  Ivory: { frame: "#d9cfb9", lens: "#9a917b", scene: "#17140d" },
};

export const COLOR_NAMES = Object.keys(COLORS) as ColorName[];

/** A swatch for a colour that isn't tied to one product (filters). */
export function colorSwatch(name: ColorName): ProductColor {
  return { name, ...COLORS[name] };
}

function colorSet(names: ColorName[]): ProductColor[] {
  return names.map(colorSwatch);
}

export const LENSES: Lens[] = [
  {
    id: "clear",
    name: "Clear",
    note: "Anti-reflective mineral glass for everyday wear.",
    price: 0,
  },
  {
    id: "sun",
    name: "Sun",
    note: "Polarised, full UV protection, tinted to the frame.",
    price: 60,
  },
  {
    id: "blue-light",
    name: "Blue-light",
    note: "Filters screen glare with a near-clear finish.",
    price: 40,
  },
];

export const SHAPES: { id: Shape; label: string }[] = [
  { id: "round", label: "Round" },
  { id: "aviator", label: "Aviator" },
  { id: "cat-eye", label: "Cat-eye" },
  { id: "rectangular", label: "Rectangular" },
];

export const PRICE_BANDS = [
  { id: "under-280", label: "Under $280", min: 0, max: 279 },
  { id: "280-330", label: "$280 to $330", min: 280, max: 330 },
  { id: "over-330", label: "Over $330", min: 331, max: Infinity },
] as const;

export type PriceBandId = (typeof PRICE_BANDS)[number]["id"];

export const PRODUCTS: Product[] = [
  {
    slug: "eclipse",
    name: "Eclipse",
    shape: "round",
    rim: "bold",
    price: 285,
    tagline: "The round one",
    description:
      "A perfect circle, drawn thin. Eclipse is the frame that disappears into the face and lets the eyes do the talking.",
    detail:
      "Hand-polished acetate rims turned on a single axis, set with anti-reflective mineral glass. Built to be worn from the last meeting to the first drink.",
    material: "Italian acetate",
    weight: 24,
    madeIn: "Italy",
    fit: { size: "Medium", lens: 48, bridge: 22, temple: 145 },
    colors: colorSet(["Onyx", "Amber", "Ivory", "Bordeaux"]),
    featured: true,
  },
  {
    slug: "meridian",
    name: "Meridian",
    shape: "aviator",
    rim: "fine",
    price: 310,
    tagline: "The aviator",
    description:
      "A modern aviator with the swagger sanded off. Meridian keeps the teardrop and loses the cliché.",
    detail:
      "Beta-titanium core, double bridge, wire-thin temples that vanish at the hinge. Weightless enough to forget you have them on.",
    material: "Beta-titanium",
    weight: 16,
    madeIn: "Japan",
    fit: { size: "Large", lens: 58, bridge: 14, temple: 140 },
    colors: colorSet(["Slate", "Onyx", "Amber"]),
    featured: true,
  },
  {
    slug: "umbra",
    name: "Umbra",
    shape: "cat-eye",
    rim: "bold",
    price: 295,
    tagline: "The cat-eye",
    description:
      "An upswept line with intent. Umbra is drama held on a hairline, the frame that finishes a look.",
    detail:
      "Layered acetate with a bevelled upper edge that catches light at the temple. Sculpted, not stamped.",
    material: "Layered acetate",
    weight: 26,
    madeIn: "Italy",
    fit: { size: "Medium", lens: 51, bridge: 19, temple: 140 },
    colors: colorSet(["Bordeaux", "Onyx", "Ivory", "Amber"]),
    featured: true,
  },
  {
    slug: "solstice",
    name: "Solstice",
    shape: "rectangular",
    rim: "bold",
    price: 270,
    tagline: "The rectangular",
    description:
      "Architecture for the face. Solstice is all clean lines and quiet confidence, the frame that means business.",
    detail:
      "Sharp-cornered acetate softened by a rounded inner edge. A frame that reads as considered from every angle.",
    material: "Italian acetate",
    weight: 27,
    madeIn: "Italy",
    fit: { size: "Medium", lens: 52, bridge: 18, temple: 145 },
    colors: colorSet(["Amber", "Onyx", "Slate"]),
    featured: true,
  },
  {
    slug: "lumen",
    name: "Lumen",
    shape: "round",
    rim: "fine",
    price: 340,
    tagline: "The fine round",
    description:
      "Eclipse, redrawn in a single line of titanium. Lumen is the lightest frame in the house and the hardest to notice.",
    detail:
      "A 1.2mm titanium rim with adjustable nose pads and sprung hinges. Brushed by hand, then left alone.",
    material: "Pure titanium",
    weight: 12,
    madeIn: "Japan",
    fit: { size: "Narrow", lens: 47, bridge: 21, temple: 145 },
    colors: colorSet(["Ivory", "Slate", "Onyx"]),
  },
  {
    slug: "vesper",
    name: "Vesper",
    shape: "cat-eye",
    rim: "fine",
    price: 245,
    tagline: "The slim cat-eye",
    description:
      "A lighter lift. Vesper keeps the cat-eye's upswept line and trims everything else away.",
    detail:
      "Slim acetate fronts on fine metal temples, finished with a soft-touch tip. The easiest way into the shape.",
    material: "Acetate & steel",
    weight: 18,
    madeIn: "Italy",
    fit: { size: "Narrow", lens: 49, bridge: 18, temple: 140 },
    colors: colorSet(["Slate", "Bordeaux", "Ivory"]),
  },
  {
    slug: "zenith",
    name: "Zenith",
    shape: "aviator",
    rim: "bold",
    price: 365,
    tagline: "The bold aviator",
    description:
      "The aviator, cast in acetate and given real weight. Zenith is the statement frame of the collection.",
    detail:
      "Thick-cut acetate with a keyhole bridge and seven-barrel hinges. Heavier by design, balanced at the temple.",
    material: "Italian acetate",
    weight: 32,
    madeIn: "Italy",
    fit: { size: "Large", lens: 60, bridge: 15, temple: 145 },
    colors: colorSet(["Bordeaux", "Amber", "Onyx"]),
  },
  {
    slug: "atlas",
    name: "Atlas",
    shape: "rectangular",
    rim: "fine",
    price: 390,
    tagline: "The wide rectangular",
    description:
      "A wide, low rectangle in titanium. Atlas frames broader faces with the calm of a drafting line.",
    detail:
      "Machined titanium with a floating bridge and ceramic-coated temples. The most engineered frame we make.",
    material: "Titanium & ceramic",
    weight: 19,
    madeIn: "Japan",
    fit: { size: "Wide", lens: 55, bridge: 17, temple: 150 },
    colors: colorSet(["Amber", "Slate", "Ivory"]),
  },
];

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getLens(id: string): Lens | undefined {
  return LENSES.find((l) => l.id === id);
}

export function shapeLabel(shape: Shape): string {
  return SHAPES.find((s) => s.id === shape)?.label ?? shape;
}

/** URL form of a colour name ("Amber" ↔ "amber"). */
export const colorParam = (name: ColorName) => name.toLowerCase();

export function colorFromParam(
  product: Product,
  param: string | null | undefined
): ProductColor | undefined {
  if (!param) return undefined;
  return product.colors.find((c) => colorParam(c.name) === param.toLowerCase());
}

/** Frame plus lens, in whole dollars. */
export function unitPrice(product: Product, lens: Lens): number {
  return product.price + lens.price;
}

/** A purchasable variant, or undefined if any part isn't sold. */
export function findVariant(slug: string, color: string, lensId: string) {
  const product = getProduct(slug);
  const swatch = product?.colors.find((c) => c.name === color);
  const lens = getLens(lensId);
  if (!product || !swatch || !lens) return undefined;
  return { product, color: swatch, lens, unit: unitPrice(product, lens) };
}

export function priceBand(price: number): PriceBandId {
  return PRICE_BANDS.find((b) => price >= b.min && price <= b.max)!.id;
}

/** Same shape first, then the nearest price. */
export function related(product: Product, count = 3): Product[] {
  return PRODUCTS.filter((p) => p.slug !== product.slug)
    .map((p) => ({
      p,
      score:
        (p.shape === product.shape ? 0 : 1000) +
        Math.abs(p.price - product.price),
    }))
    .sort((a, b) => a.score - b.score)
    .slice(0, count)
    .map((x) => x.p);
}

export function formatPrice(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

const SIZE_NOTES: Record<Fit["size"], string> = {
  Narrow: "Sits close on narrower faces and smaller features.",
  Medium: "Our most versatile fit, made for most faces.",
  Large: "A fuller fit for broader faces and a bolder look.",
  Wide: "Our widest fit, for broad faces that want room.",
};

export function sizeNote(fit: Fit): string {
  return SIZE_NOTES[fit.size];
}

/** Product URL that opens a specific colour and lens (defaults are omitted). */
export function productHref(
  product: Product,
  color?: ColorName,
  lens?: LensId
): string {
  const params = new URLSearchParams();
  if (color && color !== product.colors[0].name) params.set("color", colorParam(color));
  if (lens && lens !== "clear") params.set("lens", lens);
  const qs = params.toString();
  return `/products/${product.slug}${qs ? `?${qs}` : ""}`;
}
