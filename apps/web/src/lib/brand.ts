/**
 * Brand assets (BRAND §2). Drop the official files into src/assets/brand/ and the
 * site picks them up at build time:
 *
 *   logo.svg | logo.png              NCCI wordmark (dark, for white backgrounds)
 *   logo-white.svg | logo-white.png  reversed wordmark for the deep-green footer
 *   circle.svg | circle.png          the official four-pillar circle
 *   partners.png                     partners strip: shown ONLY when
 *                                    PARTNERS_STRIP_AUTHORISATION below is filled in
 *
 * Until a file exists, the site uses a text wordmark and an interim SVG four-pillar
 * diagram (components/PillarCircle.astro). Both are listed in CHANGELOG-UIUX.md.
 */
import type { ImageMetadata } from "astro";

const files = import.meta.glob<ImageMetadata>("../assets/brand/*.{png,svg,webp,jpg,jpeg}", {
  eager: true,
  import: "default",
});

function find(base: string): ImageMetadata | null {
  for (const ext of ["svg", "png", "webp", "jpg", "jpeg"]) {
    const hit = files[`../assets/brand/${base}.${ext}`];
    if (hit) return hit;
  }
  return null;
}

export const brandAssets = {
  logo: find("logo"),
  logoWhite: find("logo-white"),
  circle: find("circle"),
  partners: find("partners"),
};

/**
 * Written authorisation for the partners strip (BRAND §2, §9.2; D-18, D-34).
 * Leave null until the authorisation is recorded in the decisions register.
 * Example: { reference: "SHHMU/NCCI/2027/01", date: "2027-01-15" }
 */
export const PARTNERS_STRIP_AUTHORISATION: { reference: string; date: string } | null = null;

export const showPartnersStrip = Boolean(brandAssets.partners && PARTNERS_STRIP_AUTHORISATION);
