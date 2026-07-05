export type ColorName = "Onyx" | "Amber" | "Slate" | "Bordeaux" | "Ivory";

export type ProductColor = {
  name: ColorName;
  /** Frame material colour, used for the SVG frame + rotation. */
  frame: string;
  /** Lens tint. */
  lens: string;
  /** Scene backdrop this variant shifts the room to. */
  scene: string;
};

export type Shape = "round" | "aviator" | "cat-eye" | "rectangular";

export type Product = {
  slug: string;
  name: string;
  shape: Shape;
  price: number;
  tagline: string;
  description: string;
  detail: string;
  spec: { label: string; value: string }[];
  colors: ProductColor[];
};

const COLORS: Record<ColorName, Omit<ProductColor, "name">> = {
  Onyx: { frame: "#1c1c1c", lens: "#0c0c0c", scene: "#0E0E0E" },
  Amber: { frame: "#7a4b1e", lens: "#3a2410", scene: "#14100b" },
  Slate: { frame: "#3b4048", lens: "#161a1f", scene: "#0d1013" },
  Bordeaux: { frame: "#5c2231", lens: "#2a0f16", scene: "#120a0d" },
  Ivory: { frame: "#d9cfb9", lens: "#9a917b", scene: "#17140d" },
};

function colorSet(names: ColorName[]): ProductColor[] {
  return names.map((name) => ({ name, ...COLORS[name] }));
}

export const PRODUCTS: Product[] = [
  {
    slug: "eclipse",
    name: "Eclipse",
    shape: "round",
    price: 285,
    tagline: "The round one",
    description:
      "A perfect circle, drawn thin. Eclipse is the frame that disappears into the face and lets the eyes do the talking.",
    detail:
      "Hand-polished acetate rims turned on a single axis, set with anti-reflective mineral glass. Built to be worn from the last meeting to the first drink.",
    spec: [
      { label: "Shape", value: "Round" },
      { label: "Material", value: "Italian acetate" },
      { label: "Lens", value: "AR mineral glass" },
      { label: "Fit", value: "Medium / 48-22-145" },
    ],
    colors: colorSet(["Onyx", "Amber", "Slate", "Bordeaux", "Ivory"]),
  },
  {
    slug: "meridian",
    name: "Meridian",
    shape: "aviator",
    price: 310,
    tagline: "The aviator",
    description:
      "A modern aviator with the swagger sanded off. Meridian keeps the teardrop and loses the cliché.",
    detail:
      "Beta-titanium core, double bridge, wire-thin temples that vanish at the hinge. Weightless enough to forget you have them on.",
    spec: [
      { label: "Shape", value: "Aviator" },
      { label: "Material", value: "Beta-titanium" },
      { label: "Lens", value: "Graduated smoke" },
      { label: "Fit", value: "Large / 58-14-140" },
    ],
    colors: colorSet(["Onyx", "Amber", "Slate", "Bordeaux", "Ivory"]),
  },
  {
    slug: "umbra",
    name: "Umbra",
    shape: "cat-eye",
    price: 295,
    tagline: "The cat-eye",
    description:
      "An upswept line with intent. Umbra is drama held on a hairline — the frame that finishes a look.",
    detail:
      "Layered acetate with a bevelled upper edge that catches light at the temple. Sculpted, not stamped.",
    spec: [
      { label: "Shape", value: "Cat-eye" },
      { label: "Material", value: "Layered acetate" },
      { label: "Lens", value: "AR mineral glass" },
      { label: "Fit", value: "Medium / 51-19-140" },
    ],
    colors: colorSet(["Onyx", "Amber", "Slate", "Bordeaux", "Ivory"]),
  },
  {
    slug: "solstice",
    name: "Solstice",
    shape: "rectangular",
    price: 270,
    tagline: "The rectangular",
    description:
      "Architecture for the face. Solstice is all clean lines and quiet confidence — the frame that means business.",
    detail:
      "Sharp-cornered acetate softened by a rounded inner edge. A frame that reads as considered from every angle.",
    spec: [
      { label: "Shape", value: "Rectangular" },
      { label: "Material", value: "Italian acetate" },
      { label: "Lens", value: "AR mineral glass" },
      { label: "Fit", value: "Medium / 52-18-145" },
    ],
    colors: colorSet(["Onyx", "Amber", "Slate", "Bordeaux", "Ivory"]),
  },
];

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function formatPrice(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}
