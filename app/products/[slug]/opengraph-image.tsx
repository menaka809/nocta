import { ImageResponse } from "next/og";
import { FrameArt } from "@/lib/frameArt";
import { BRAND, SITE_NAME } from "@/lib/site";
import { OG_SIZE, ogFonts } from "@/lib/og";
import { PRODUCTS, formatPrice, getProduct, shapeLabel } from "@/lib/products";

export const alt = "A Nocta frame, drawn in its signature colour";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function ProductImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug) ?? PRODUCTS[0];
  const color = product.colors[0];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          fontFamily: "Fraunces",
          color: BRAND.fg,
          background: `radial-gradient(520px 360px at 34% 52%, rgba(176,141,87,0.16), transparent 70%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6) 100%), ${color.scene}`,
        }}
      >
        <div style={{ width: 720, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <FrameArt
            idPrefix={`og-${product.slug}`}
            shape={product.shape}
            rim={product.rim}
            frame={color.frame}
            lens={color.lens}
            strokeWidth={6}
            width={640}
            height={320}
          />
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 64px 56px 0",
          }}
        >
          <div style={{ fontSize: 26, letterSpacing: 8 }}>{SITE_NAME.toUpperCase()}</div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 20, letterSpacing: 5, color: BRAND.accent }}>
              {product.tagline.toUpperCase()}
            </div>
            <div style={{ marginTop: 14, fontSize: 104, lineHeight: 0.95, letterSpacing: -3 }}>
              {product.name}
            </div>
            <div style={{ marginTop: 22, fontSize: 40 }}>{formatPrice(product.price)}</div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              fontSize: 19,
              letterSpacing: 3,
              color: BRAND.muted,
            }}
          >
            <span>{`${shapeLabel(product.shape)} · ${product.material}`.toUpperCase()}</span>
            <span>{product.colors.map((c) => c.name.toUpperCase()).join(" · ")}</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
