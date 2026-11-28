import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The checkout endpoint and private order pages are not for indexing.
      disallow: ["/api/", "/checkout/"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl()).toString(),
  };
}
