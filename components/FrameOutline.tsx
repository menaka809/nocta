import { BRIDGE_PATH, HINGE_GOLD, LENS_PATH, TEMPLE_PATH } from "@/lib/frameArt";
import type { Shape } from "@/lib/products";

/**
 * A frame drawn as fine line work, like an engraving: hairline rims, bridge
 * and temples (constant width at any size), no lens fill, one reflection
 * stroke per lens and gold hinge points. Decorative, for behind type.
 */
export default function FrameOutline({
  shape,
  className,
}: {
  shape: Shape;
  className?: string;
}) {
  const id = `outline-${shape}`;
  const line = {
    fill: "none",
    stroke: "#F2EFE9",
    strokeWidth: 1.25,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
  };

  const side = (
    <g>
      <path d={TEMPLE_PATH} {...line} />
      <path d={LENS_PATH[shape]} {...line} />
      {/* a single reflection stroke across the glass */}
      <g clipPath={`url(#${id})`}>
        <path d="M 96 150 L 150 60" {...line} strokeOpacity={0.45} />
      </g>
      <circle cx="80" cy="104" r="2.2" fill={HINGE_GOLD} />
    </g>
  );

  return (
    <svg viewBox="0 0 440 220" className={className} aria-hidden focusable="false">
      <defs>
        <clipPath id={id}>
          <path d={LENS_PATH[shape]} />
        </clipPath>
      </defs>
      <path d={BRIDGE_PATH[shape]} {...line} />
      {side}
      <g transform="translate(440,0) scale(-1,1)">{side}</g>
    </svg>
  );
}
