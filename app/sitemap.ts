import type { MetadataRoute } from "next";
import { LEGAL_UPDATED_ISO, siteUrl } from "@/lib/site";
import { PRODUCTS } from "@/lib/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const url = (path: string) => new URL(path, base).toString();
  const now = new Date();
  const legal = new Date(LEGAL_UPDATED_ISO);

  return [
    { url: url("/"), lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: url("/shop"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...PRODUCTS.map((p) => ({
      url: url(`/products/${p.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: url("/shipping-returns"), lastModified: legal, changeFrequency: "yearly", priority: 0.4 },
    { url: url("/privacy"), lastModified: legal, changeFrequency: "yearly", priority: 0.3 },
  ];
}
