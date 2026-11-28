// Site-wide identity for metadata, share images, sitemap, robots and legal pages.

export const SITE_NAME = "Nocta";
export const SITE_TAGLINE = "Frames for the after hours";
export const SITE_DESCRIPTION =
  "Nocta is a luxury eyewear house. Eight sculptural frames in acetate and titanium, each one turned in the light before you buy, with complimentary shipping and returns worldwide.";

export const LEGAL_UPDATED = "28 November 2026";
export const LEGAL_UPDATED_ISO = "2026-11-28";

const PRODUCTION_URL = "https://nocta-nine.vercel.app";

/**
 * Absolute base URL for metadata (Open Graph images, sitemap, robots).
 * Set NEXT_PUBLIC_SITE_URL for a custom domain. Otherwise Vercel's production
 * URL is used, falling back to the known live deployment.
 */
export function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return new URL(explicit || (vercel ? `https://${vercel}` : PRODUCTION_URL));
}

/** Brand colours, shared by the share images and icons. */
export const BRAND = {
  bg: "#0E0E0E",
  surface: "#1A1A1A",
  fg: "#F2EFE9",
  accent: "#B08D57",
  muted: "#8A8A85",
  border: "#2A2A2A",
};
