import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/site";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(circle at 50% 55%, rgba(176,141,87,0.18), transparent 70%), ${BRAND.bg}`,
        }}
      >
        <svg width="140" height="140" viewBox="0 0 32 32">
          <circle cx="10" cy="17" r="5.4" fill="none" stroke={BRAND.fg} strokeWidth="1.5" />
          <circle cx="22" cy="17" r="5.4" fill="none" stroke={BRAND.fg} strokeWidth="1.5" />
          <path
            d="M14.6 15.2q1.4-1.4 2.8 0"
            fill="none"
            stroke={BRAND.accent}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    size
  );
}
