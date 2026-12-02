# Claude Code prompt: NCCI website UI/UX update

Copy everything below the line into Claude Code, run from the root of the NCCI website repository. First copy `NCCI_Website_Brand_Guideline.md` into the repo as `docs/BRAND.md`, and put the brand assets (`logo.png` or SVG wordmark, `circle.png` four-pillar circle, optional `partners.png`) in `assets/brand/` (or tell Claude Code where they are).

---

You are updating the UI/UX of the National Care for Caretakers Initiative (NCCI) website, live at https://ncci-ug.netlify.app/ (canonical domain nccipartners.com, hosted on Netlify). It is a static, multi-page site. Your job is a visual and usability overhaul, not a content rewrite.

## 0. Ground rules

1. Read `docs/BRAND.md` fully before changing anything. It is the single source of truth for colours, type, spacing, components, imagery, voice and governance rules. Where this prompt and BRAND.md disagree, BRAND.md wins.
2. Explore the repo first (structure, templates/partials, CSS, build step if any, `netlify.toml`, `_redirects`, `_headers`). Summarise what you found and your plan in a short message, then proceed. Do not ask for permission to start.
3. Keep the site **static** and dependency-light. Do not introduce a JS framework, a CSS framework or a build step the repo does not already have. Vanilla CSS (custom properties) and minimal vanilla JS only. Self-host fonts.
4. **Do not change the wording of the content** except to fix typos you report, and except where BRAND.md requires a disclaimer that is missing. Do not alter URLs or routes, anchors (`/about/#problem`, `#pilot`, `#governance`, `/how-it-works/#confidentiality`), page titles, meta descriptions, Open Graph/Twitter tags, canonical tags, sitemap or robots.
5. Preserve existing accessibility features: skip link, landmark structure, semantic tables, keyboard-operable navigation. You may only improve them.
6. Work on a new branch `ui-ux-brand-refresh`. Make small, logical commits. Do not push to the main branch or deploy production; leave the branch ready for a Netlify deploy preview.

## 1. Site map (do not break)

Home `/`, About `/about/`, The Four Pillars `/pillars/` with `/pillars/wellbeing-and-mental-resilience/`, `/pillars/decent-work-and-social-protection/`, `/pillars/socio-economic-wellbeing-and-security/`, `/pillars/professional-growth-leadership-and-innovation/`, How It Works `/how-it-works/`, For Institutions `/for-facilities/`, Digital Ecosystem `/ecosystem/`, Resources `/resources/`, Contact `/contact/`, plus `/directory/`, `/knowledge-hub/` (preview), `/learning-academy/` (preview), `/beyond-training/`.

## 2. What is wrong today (fix these)

- Navy and teal corporate look that does not match NCCI's printed materials (green, with blue/gold/red pillar colours).
- No real logo: a text "NC" box stands in for the wordmark. No four-pillar circle, no icons, no imagery.
- Navigation with 8 items is cramped and wraps/truncates at tablet widths; mobile hamburger is a bare checkbox hack.
- Small, low-contrast body text and weak type hierarchy; plain white cards; the nine-step cycle, pilot levels and digital systems are text lists with no visual structure.
- Pillar colours are not used anywhere, so the four pillars are not visually distinguishable.

## 3. Work to do

### 3.1 Design foundation
- Create/refresh a single stylesheet structure: `tokens.css` (the variables from BRAND.md §12 plus anything the scale needs), `base.css` (reset, typography, layout, focus), `components.css`, and per-page overrides only if necessary. Remove dead CSS.
- Implement the colour, type scale, spacing, radius, shadow and focus tokens exactly as in BRAND.md. Self-host the specified fonts as WOFF2 with `font-display: swap` and preload only the body-regular and heading-bold files.
- Body text 17 px / 1.65, fluid headings, prose width ≤ 720 px, `lang="en"` on every page.

### 3.2 Global components
- **Header:** real wordmark; sticky; tagline ≥1024 px only; reduced primary nav with Resources grouped and Contact as an outline button (BRAND.md §6.1); `aria-current="page"` styling; accessible mobile menu (`button` with `aria-expanded` and `aria-controls`, focus management, Esc to close, ≥44 px targets). Keep the skip link first in tab order.
- **Footer:** deep-green, three columns, white wordmark, legal disclaimers preserved verbatim and legible, © 2026, partners strip rendered **only** if `assets/brand/partners.png` exists AND is marked as authorised in a comment/config (otherwise omit it).
- **Buttons, cards, badges/chips, callouts/notices, forms, tables, breadcrumbs** as specified in BRAND.md §6. Reuse the same markup patterns across pages.
- Provide a `/styleguide/` page (not linked in the nav, `noindex`) showing every token and component, so future edits stay consistent.

### 3.3 Home page
Keep the section order and copy; restyle and add structure:
1. **Hero:** deep-green or tint, two columns ≥1024 px with the four-pillar circle on the right; fact strip (Five years · Pilot-first · 4 operational pillars · 3 digital systems) as tiles; two CTAs; governance disclaimer visible below.
2. **The problem in brief:** prose left; the nine-step continuous improvement cycle as a numbered 3×3 grid (vertical stepper on mobile).
3. **Four operational pillars:** four cards with pillar colours (green, blue, gold, red), number badges, icons, whole-card links; keep the "not a fifth pillar" note as a callout.
4. **Three digital systems:** cards for Systems A, B, C in core green outline style (no pillar colours), with "Preview" chips where applicable.
5. **Flexible delivery:** keep the semantic table (caption, `th scope`), restyle per BRAND.md §6.6 and make it reflow to stacked cards on narrow screens without removing table semantics; keep the five bullets as an icon list.
6. **Pilot across levels of the health system:** deep-green band with a five-level stepper.
7. **Primary routes:** two prominent route cards (institutional leadership, healthcare workers/confidentiality).
8. Footer.

### 3.4 Inner pages
- **Pillar hub:** show the four-pillar circle; hover/focus on a segment highlights the matching card (progressive enhancement, fully usable without JS).
- **Each pillar page:** themed with its own pillar colour (eyebrow, badge, link accents, card top borders) via a `data-pillar="1..4"` attribute on `<body>` or `<main>` that sets `--pillar` for the page. Link to the related digital system.
- **About:** sticky in-page contents (Problem, Pilot, Governance) on desktop; preserve anchors.
- **How It Works:** cycle stepper; confidentiality section visually prominent (lock icon, green-100 callout).
- **For Institutions:** decision-maker layout with one clear contact CTA.
- **Digital Ecosystem, Resources, Directory, Knowledge Hub, Learning Academy, Beyond Training:** consistent page header (breadcrumb, H1, lead), card/list patterns, visible "Preview" chips, and the required disclaimers (directory listings are not endorsements; no medical, psychological, legal or financial advice).
- **Contact:** labelled form with validation messaging, success and error states, and direct contact details. Keep the existing form handling (Netlify Forms or otherwise); do not change the backend or field names without telling me.

### 3.5 Imagery and icons
- Add the four-pillar circle (hero, pillar hub, footer). Use one inline-SVG icon set (Lucide or Phosphor regular) with `aria-hidden` on decorative icons. No emoji.
- For photography, **do not invent or hotlink stock photos**. Build image slots (`<figure>` with proper `width`/`height`, `loading="lazy"`, descriptive `alt`) wired to files in `assets/images/`, and list every slot where real, consented Ugandan photography should go. Where no image exists, the layout must still look finished without it.
- Generate optimised variants (WebP/AVIF + fallback) for any image you add.

### 3.6 Accessibility and performance
- WCAG 2.2 AA throughout: contrast per BRAND.md §3.4, visible focus, heading order and one `h1` per page, labelled controls, descriptive link text, `prefers-reduced-motion`, 44 px targets, no colour-only meaning.
- Targets on mobile Lighthouse for Home and one pillar page: Performance ≥ 90, Accessibility 100, Best Practices ≥ 95, SEO ≥ 95; LCP < 2.5 s; Home page weight < 800 KB. Add `width`/`height` to all images, avoid layout shift, inline critical CSS only if the repo already does so.
- Add a print stylesheet for About, Pillars and For Institutions.

### 3.7 Governance checks (must hold on every page you touch)
- NCCI is shown as **not a government department**, with no implied government endorsement or funding.
- The programme is described as **proposed, five-year, pilot-first**.
- The digital systems are **not** called or coloured as pillars.
- Anonymous assessments / never used for disciplinary decisions wording is preserved where assessment is mentioned.
- Directory listings are not endorsements; no-advice disclaimers remain in the footer.
- No partner or government logo appears unless authorised.

## 4. Verification (do this before you finish)

1. Run the site locally (use the repo's own dev command, or a simple static server such as `npx serve`) and review every route in section 1 at 360 px, 768 px and 1280 px. Fix wrapping, overflow and overlapping.
2. Keyboard-only pass: tab order, visible focus, mobile menu open/close, skip link.
3. Run an automated accessibility check (e.g. axe-core or pa11y via `npx`) and Lighthouse on Home, one pillar page, For Institutions and Contact. Report scores and fix failures.
4. Link check: no broken internal links or anchors; sitemap/canonical/OG tags unchanged.
5. Diff check: confirm visible copy is unchanged except items you listed. Produce a short "copy changes" list (ideally empty).
6. Confirm `netlify.toml`, redirects and headers still work (no changed paths).

## 5. Deliverables

- The branch `ui-ux-brand-refresh` with commits per area (tokens, header/footer, home, pillars, inner pages, forms, a11y/perf).
- A `CHANGELOG-UIUX.md` listing: what changed per page, the image slots awaiting real photography, assumptions you made, Lighthouse and axe results (before and after if you can capture "before"), and any open questions for me.
- A short final message summarising the result, with the Netlify deploy-preview step I should take.

If something in BRAND.md is ambiguous or a file I referenced does not exist, make the most reasonable choice, note it in `CHANGELOG-UIUX.md`, and keep going.
