import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Fraunces (display optical size, weight 500) for next/og share images.
 * Satori can't read woff2 or variable fonts, so a static TTF is committed in
 * assets/fonts (SIL Open Font License, see OFL.txt beside it).
 */
export async function ogFonts() {
  const fraunces = await readFile(join(process.cwd(), "assets/fonts/Fraunces-Medium.ttf"));
  return [{ name: "Fraunces", data: fraunces, weight: 500 as const, style: "normal" as const }];
}
