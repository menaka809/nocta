import { ImageResponse } from "next/og";
import { FrameArt } from "@/lib/frameArt";
import { BRAND, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import { OG_SIZE, ogFonts } from "@/lib/og";
import { PRODUCTS } from "@/lib/products";

export const alt = `${SITE_NAME}: ${SITE_TAGLINE}. A luxury eyewear house.`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "52px 64px",
          fontFamily: "Fraunces",
          color: BRAND.fg,
          background: `radial-gradient(620px 420px at 50% 48%, rgba(176,141,87,0.16), transparent 70%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6) 100%), ${BRAND.bg}`,
        }}
      >
        {/* The drifting aviator from the hero, faint behind the wordmark */}
        <div style={{ position: "absolute", top: 95, left: 150, display: "flex", opacity: 0.16 }}>
          <FrameArt
            idPrefix="og-hero"
            shape="aviator"
            frame="#6a6a66"
            lens="#101010"
            width={900}
            height={450}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontSize: 20,
            letterSpacing: 6,
            color: BRAND.accent,
          }}
        >
          <div style={{ width: 48, height: 1, background: BRAND.accent, opacity: 0.5 }} />
          THE NOCTA EYEWEAR HOUSE
          <div style={{ width: 48, height: 1, background: BRAND.accent, opacity: 0.5 }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontSize: 236, lineHeight: 0.9, letterSpacing: -6 }}>NOCTA</div>
          <div style={{ marginTop: 26, fontSize: 38, color: BRAND.muted }}>{`${SITE_TAGLINE}.`}</div>
        </div>

        <div
          style={{
            display: "flex",
            width: "100%",
            justifyContent: "space-between",
            borderTop: `1px solid ${BRAND.border}`,
            paddingTop: 22,
            fontSize: 20,
            letterSpacing: 4,
            color: BRAND.muted,
          }}
        >
          <span>{`${PRODUCTS.length} FRAMES · ACETATE & TITANIUM`}</span>
          <span style={{ color: BRAND.accent }}>COMPLIMENTARY SHIPPING WORLDWIDE</span>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
