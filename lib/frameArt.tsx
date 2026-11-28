import type { LensId, Rim, Shape } from "./products";

/**
 * Custom SVG eyewear, drawn per shape in a variant's frame and lens colours.
 * One left-side group is drawn, then mirrored to the right, so every frame
 * stays perfectly symmetric.
 *
 * The rendering aims for a studio product shot: shaded rims (polished acetate
 * or banded metal), a specular line along the top, recessed lenses with a
 * reflection band, hinge end-pieces, temple tips, nose pads on metal frames
 * and a soft contact shadow.
 *
 * Pure and hook-free so the same drawing renders in the browser, on the server
 * and inside next/og share images (which can't resolve CSS variables or
 * classes, hence the literal colours and explicit size props). Only gradients,
 * clip paths and transforms are used: no filters, so it renders everywhere.
 */

// Left-lens outlines in a 440x220 viewBox (right lens is mirrored from these).
export const LENS_PATH: Record<Shape, string> = {
  round: "M 80 110 a 60 60 0 1 0 120 0 a 60 60 0 1 0 -120 0 Z",
  aviator:
    "M 74 94 Q 80 76 142 80 Q 202 82 204 100 Q 200 142 150 150 Q 90 152 78 114 Q 72 104 74 94 Z",
  "cat-eye":
    "M 68 88 Q 120 72 192 84 Q 208 88 203 110 Q 196 136 140 138 Q 86 138 76 114 Q 66 100 68 88 Z",
  rectangular:
    "M 94 80 L 188 80 Q 206 80 206 100 L 206 124 Q 206 144 188 144 L 94 144 Q 76 144 76 124 L 76 100 Q 76 80 94 80 Z",
};

export const BRIDGE_PATH: Record<Shape, string> = {
  round: "M 198 98 Q 220 86 242 98",
  aviator: "M 200 92 Q 220 82 240 92 M 204 104 Q 220 98 236 104",
  "cat-eye": "M 200 96 Q 220 84 240 96",
  rectangular: "M 202 94 L 238 94",
};

export const TEMPLE_PATH = "M 74 106 Q 38 96 18 102";
const TEMPLE_TIP_PATH = "M 34 98.6 Q 25 99 18 102";

export const HINGE_GOLD = "#B08D57";

/** How heavy a rim draws relative to the base stroke. */
export const RIM_FACTOR: Record<Rim, number> = { fine: 0.55, bold: 1 };

const rgb = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (c: number[]) =>
  "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");

/** Darker shade: each channel multiplied by `factor` (0 to 1). */
export const shadeHex = (hex: string, factor: number) => toHex(rgb(hex).map((v) => v * factor));
/** Lighter tint: mixed toward white by `amount` (0 to 1). */
export const tintHex = (hex: string, amount: number) =>
  toHex(rgb(hex).map((v) => v + (255 - v) * amount));

/** Relative luminance of a #rrggbb colour (0 = black, 1 = white). */
function luminance(hex: string): number {
  const ch = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const [r, g, b] = rgb(hex);
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

/**
 * Near-black frames vanish on their dark scenes, so they get a faint edge
 * light, the way polished acetate catches a spotlight. Null for other colours.
 */
export function edgeLight(frame: string): string | null {
  return luminance(frame) < 0.03 ? "rgba(242,239,233,0.2)" : null;
}

/**
 * Colour stops for a rim lit from above. Acetate (bold) reads as a polished
 * gradient; metal (fine) gets a brighter, banded sheen.
 */
export function rimStops(frame: string, rim: Rim): [number, string][] {
  const light = luminance(frame) > 0.35;
  if (rim === "fine") {
    return [
      [0, tintHex(frame, 0.55)],
      [0.3, frame],
      [0.55, shadeHex(frame, light ? 0.72 : 0.6)],
      [0.8, tintHex(frame, 0.22)],
      [1, shadeHex(frame, light ? 0.8 : 0.7)],
    ];
  }
  return [
    [0, tintHex(frame, light ? 0.45 : 0.3)],
    [0.38, frame],
    [1, shadeHex(frame, light ? 0.72 : 0.55)],
  ];
}

/** Temple tips: a touch darker (or, on near-black frames, a touch lighter). */
export const tipColor = (frame: string) =>
  edgeLight(frame) ? tintHex(frame, 0.14) : shadeHex(frame, 0.6);

/** "tint" is the catalogue look (lens colour); the rest follow a lens choice. */
export type LensLook = LensId | "tint";

/** Lens gradient: colour plus top/bottom opacity, and how strong the glare is. */
export function lensStops(look: LensLook, lensColor: string) {
  switch (look) {
    case "clear":
      return { color: "#ffffff", top: 0.03, bottom: 0.09, glare: 0.1 };
    case "blue-light":
      return { color: "#9db9e6", top: 0.1, bottom: 0.2, glare: 0.12 };
    default:
      return { color: lensColor, top: 0.55, bottom: 0.9, glare: 0.15 };
  }
}

export type FrameArtProps = {
  shape: Shape;
  frame: string;
  lens: string;
  rim?: Rim;
  look?: LensLook;
  /** Unique per instance: gradient ids must not collide on a page. */
  idPrefix: string;
  strokeWidth?: number;
  width?: number;
  height?: number;
  className?: string;
  /** Accessible name; omit for decorative use (then aria-hidden). */
  label?: string;
  /** Soft contact shadow under the frame (default on). */
  grounded?: boolean;
};

export function FrameArt({
  shape,
  frame,
  lens,
  rim = "bold",
  look = "tint",
  idPrefix,
  strokeWidth = 7,
  width,
  height,
  className,
  label,
  grounded = true,
}: FrameArtProps) {
  const id = (name: string) => `${idPrefix}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;
  const d = LENS_PATH[shape];
  const fine = rim === "fine";
  const sw = strokeWidth * RIM_FACTOR[rim];
  const stops = lensStops(look, lens);
  const edge = edgeLight(frame);
  const halo = sw + 2.4;

  const side = (
    <g>
      {/* temple arm, with a darker tip */}
      {edge && (
        <path d={TEMPLE_PATH} stroke={edge} strokeWidth={halo} strokeLinecap="round" />
      )}
      <path d={TEMPLE_PATH} stroke={url("rim")} strokeWidth={sw} strokeLinecap="round" />
      <path
        d={TEMPLE_TIP_PATH}
        stroke={tipColor(frame)}
        strokeWidth={sw * 1.12}
        strokeLinecap="round"
      />

      {/* lens: tint, recessed edge, reflection band and glare */}
      <path d={d} fill={url("lens")} />
      <g clipPath={url("clip")}>
        <path d={d} stroke="#000000" strokeOpacity="0.35" strokeWidth={sw * 1.8} />
        <rect
          x="116"
          y="30"
          width="22"
          height="170"
          fill="#ffffff"
          opacity="0.07"
          transform="rotate(30 140 110)"
        />
        <rect
          x="145"
          y="30"
          width="7"
          height="170"
          fill="#ffffff"
          opacity="0.05"
          transform="rotate(30 140 110)"
        />
        <ellipse
          cx="114"
          cy="94"
          rx="34"
          ry="12"
          fill={url("glare")}
          transform="rotate(-18 114 94)"
        />
      </g>

      {/* nose pads (metal frames), seen through the lens */}
      {fine && (
        <g>
          <path d="M 201 101 Q 203 113 197 118" stroke={url("rim")} strokeWidth={sw * 0.5} />
          <ellipse
            cx="195"
            cy="124"
            rx="3.6"
            ry="6"
            fill="#ffffff"
            fillOpacity="0.16"
            stroke={tintHex(frame, 0.3)}
            strokeWidth="0.8"
          />
        </g>
      )}

      {/* rim: edge light (near-black frames), shaded body, specular line */}
      {edge && <path d={d} stroke={edge} strokeWidth={halo} strokeLinejoin="round" />}
      <path d={d} stroke={url("rim")} strokeWidth={sw} strokeLinejoin="round" />
      <path
        d={d}
        stroke={url("spec")}
        strokeWidth={Math.max(0.8, sw * 0.32)}
        strokeLinejoin="round"
      />

      {/* hinge end-piece and gold pin */}
      <rect
        x={fine ? 75 : 72}
        y={fine ? 100.5 : 99}
        width={fine ? 8 : 12}
        height={fine ? 7 : 10}
        rx={fine ? 2 : 3}
        fill={url("rim")}
      />
      <circle cx="80" cy="104" r={fine ? 2.4 : 3.2} fill={HINGE_GOLD} />
      <circle cx="79.2" cy="103.2" r={fine ? 0.8 : 1.1} fill="#ffffff" opacity="0.55" />
    </g>
  );

  return (
    <svg
      viewBox="0 0 440 220"
      width={width}
      height={height}
      className={className}
      fill="none"
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true, focusable: "false" })}
    >
      <defs>
        <linearGradient id={id("lens")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stops.color} stopOpacity={stops.top} />
          <stop offset="1" stopColor={stops.color} stopOpacity={stops.bottom} />
        </linearGradient>
        {/* Rim shading in user space, so thin and flat paths (bridges) get it too */}
        <linearGradient id={id("rim")} gradientUnits="userSpaceOnUse" x1="0" y1="72" x2="0" y2="152">
          {rimStops(frame, rim).map(([offset, color]) => (
            <stop key={offset} offset={offset} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id={id("spec")} gradientUnits="userSpaceOnUse" x1="0" y1="74" x2="0" y2="104">
          <stop offset="0" stopColor="#ffffff" stopOpacity={edge ? 0.6 : 0.5} />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id("glare")} cx="0.42" cy="0.45" r="0.55">
          <stop offset="0" stopColor="#ffffff" stopOpacity={stops.glare * 1.6} />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity={stops.glare * 0.6} />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("shadow")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000000" stopOpacity="0.5" />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id("clip")}>
          <path d={d} />
        </clipPath>
      </defs>

      {grounded && <ellipse cx="220" cy="194" rx="180" ry="10" fill={url("shadow")} />}

      {/* bridge */}
      {edge && (
        <path d={BRIDGE_PATH[shape]} stroke={edge} strokeWidth={halo} strokeLinecap="round" />
      )}
      <path d={BRIDGE_PATH[shape]} stroke={url("rim")} strokeWidth={sw} strokeLinecap="round" />
      <path
        d={BRIDGE_PATH[shape]}
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth={Math.max(0.6, sw * 0.25)}
        strokeLinecap="round"
        transform={`translate(0 ${-sw * 0.22})`}
      />

      {side}
      {/* mirrored right side */}
      <g transform="translate(440,0) scale(-1,1)">{side}</g>
    </svg>
  );
}
