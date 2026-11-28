import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CURRENCY, PRODUCTS, getProduct, related, shapeLabel } from "@/lib/products";
import { SITE_NAME, siteUrl } from "@/lib/site";
import ProductDetail from "@/components/ProductDetail";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const title = `${product.name}, ${product.tagline.toLowerCase()}`;
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${title} · ${SITE_NAME}`,
      description: product.description,
      url: `/products/${product.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${SITE_NAME}`,
      description: product.description,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const base = siteUrl();
  const url = new URL(`/products/${product.slug}`, base).toString();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      sku: `NOC-${product.slug.toUpperCase()}`,
      image: new URL(`/products/${product.slug}/opengraph-image`, base).toString(),
      brand: { "@type": "Brand", name: SITE_NAME },
      material: product.material,
      color: product.colors.map((c) => c.name).join(", "),
      category: `Eyewear > ${shapeLabel(product.shape)} frames`,
      offers: {
        "@type": "Offer",
        url,
        price: product.price.toFixed(2),
        priceCurrency: CURRENCY,
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Shop", item: new URL("/shop", base).toString() },
        {
          "@type": "ListItem",
          position: 2,
          name: shapeLabel(product.shape),
          item: new URL(`/shop?shape=${product.shape}`, base).toString(),
        },
        { "@type": "ListItem", position: 3, name: product.name, item: url },
      ],
    },
  ];

  const more = related(product);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\u003c") }}
      />
      <ProductDetail product={product} />

      <section
        aria-labelledby="related-title"
        className="mx-auto max-w-350 px-6 pb-28 pt-4 md:px-10"
      >
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2
            id="related-title"
            className="font-display text-3xl font-medium tracking-tight text-offwhite md:text-5xl"
          >
            You may also like
          </h2>
          <Link
            href="/shop"
            className="hidden min-h-11 items-center text-xs uppercase tracking-editorial text-muted transition-colors hover:text-offwhite sm:inline-flex"
          >
            All frames →
          </Link>
        </div>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {more.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
