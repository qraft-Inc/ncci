# Partner logos

One file per partner, named after its code in `@ncci/config` in lower case: `shhmu`, `moh`, `cec`, `qraft`, `tnu`, `afhiri` (svg, png, jpg or webp).

A logo is shown on the public site **only** when the partner is activated **and** a written authorisation reference and date are recorded in `packages/config/src/governance.ts` and in the decisions register (D-34, D-38). Never download logos from the web: use only files supplied by the programme lead.

| File | Source |
|---|---|
| `shhmu.jpg` | The State House Uganda + Health Monitoring Unit strip, extracted unchanged from the NCCI Master Concept Note PDF (December 2026), supplied by the programme lead |

To preview every configured partner locally, before authorisation, run this in `apps/web`: `NCCI_PREVIEW_PARTNERS=1 npx astro build --outDir <a folder outside the repo>`. The preview is ignored on Netlify and in CI.
