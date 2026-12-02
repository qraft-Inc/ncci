/**
 * Partner display (BRAND §2, §9.2; D-18, D-34, D-38).
 *
 * A partner appears on the public site ONLY when @ncci/config marks it activated
 * AND records a written authorisation reference and date. Logos live in
 * src/assets/partners/<code in lower case>.(svg|png|jpg|webp); a partner without a
 * logo file is shown by name only (logos are never invented or fetched from the web).
 *
 * Local preview: build with NCCI_PREVIEW_PARTNERS=1 to see every configured partner
 * with a "not authorised" banner. Ignored on Netlify (NETLIFY=true), so a preview can
 * never reach a public URL.
 */
import type { ImageMetadata } from "astro";
import { activePartnerBranding, branding, type PartnerBranding } from "@ncci/config";

const files = import.meta.glob<ImageMetadata>("../assets/partners/*.{png,svg,webp,jpg,jpeg}", {
  eager: true,
  import: "default",
});

export function partnerLogo(code: string): ImageMetadata | null {
  for (const ext of ["svg", "png", "webp", "jpg", "jpeg"]) {
    const hit = files[`../assets/partners/${code.toLowerCase()}.${ext}`];
    if (hit) return hit;
  }
  return null;
}

export const partnerPreview =
  process.env.NCCI_PREVIEW_PARTNERS === "1" && process.env.NETLIFY !== "true" && process.env.CI !== "true";

/** Partners that may be shown: authorised ones, or all of them in a local preview build. */
export function visiblePartners(): PartnerBranding[] {
  return partnerPreview ? [...branding.partners] : activePartnerBranding();
}
