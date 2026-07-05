"use client";

import { useId } from "react";
import type { Shape } from "@/lib/products";

/**
 * Custom SVG eyewear, drawn per shape in the variant's frame + lens colours.
 * One left-side group is drawn, then mirrored to the right, so every frame
 * stays perfectly symmetric.
 */

// Left-lens outlines in a 440x220 viewBox (right lens is mirrored from these).
const LENS_PATH: Record<Shape, string> = {
  round:
    "M 80 110 a 60 60 0 1 0 120 0 a 60 60 0 1 0 -120 0 Z",
  aviator:
    "M 74 94 Q 80 76 142 80 Q 202 82 204 100 Q 200 142 150 150 Q 90 152 78 114 Q 72 104 74 94 Z",
  "cat-eye":
    "M 68 88 Q 120 72 192 84 Q 208 88 203 110 Q 196 136 140 138 Q 86 138 76 114 Q 66 100 68 88 Z",
  rectangular:
    "M 94 80 L 188 80 Q 206 80 206 100 L 206 124 Q 206 144 188 144 L 94 144 Q 76 144 76 124 L 76 100 Q 76 80 94 80 Z",
};

const BRIDGE_PATH: Record<Shape, string> = {
  round: "M 198 98 Q 220 86 242 98",
  aviator: "M 200 92 Q 220 82 240 92 M 204 104 Q 220 98 236 104",
  "cat-eye": "M 200 96 Q 220 84 240 96",
  rectangular: "M 202 94 L 238 94",
};

export default function Frames({
  shape,
  frame,
  lens,
  className,
  strokeWidth = 7,
}: {
  shape: Shape;
  frame: string;
  lens: string;
  className?: string;
  strokeWidth?: number;
}) {
  const uid = useId().replace(/:/g, "");
  const lensGrad = `lens-${uid}`;
  const sheen = `sheen-${uid}`;
  const d = LENS_PATH[shape];

  const Lens = (
    <g>
      {/* temple arm */}
      <path
        d="M 74 106 Q 38 96 18 102"
        fill="none"
        stroke={frame}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {/* lens fill */}
      <path d={d} fill={`url(#${lensGrad})`} />
      {/* lens sheen */}
      <path d={d} fill={`url(#${sheen})`} opacity="0.6" />
      {/* frame rim */}
      <path
        d={d}
        fill="none"
        stroke={frame}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {/* gold hinge accent */}
      <circle cx="80" cy="104" r="3.5" fill="var(--color-accent)" />
    </g>
  );

  return (
    <svg
      viewBox="0 0 440 220"
      className={className}
      role="img"
      aria-label={`${shape} eyewear frame`}
      fill="none"
    >
      <defs>
        <linearGradient id={lensGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lens} stopOpacity="0.55" />
          <stop offset="1" stopColor={lens} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* bridge */}
      <path
        d={BRIDGE_PATH[shape]}
        fill="none"
        stroke={frame}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      {Lens}
      {/* mirrored right side */}
      <g transform="translate(440,0) scale(-1,1)">{Lens}</g>
    </svg>
  );
}
