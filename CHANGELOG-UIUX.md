# UI/UX brand refresh — changelog

| | |
|---|---|
| Branch | `ui-ux-brand-refresh` (not merged; nothing deployed to production) |
| Date | 2 December 2026 |
| Brief | [`docs/design/UIUX_BRIEF.md`](docs/design/UIUX_BRIEF.md) |
| Source of truth | [`docs/BRAND.md`](docs/BRAND.md), NCCI Website Brand Guideline v1.0 (decision D-36) |

## What the repository looked like before

The live site (ncci-ug.netlify.app) is this repository's build. It had **one content page (Home)** and a branded 404 page. Every other route in the brief's site map returned the 404 page. The site used Tailwind 4, a navy and teal palette, Lora headings, a text "NC" monogram, a checkbox-hack mobile menu and Astro's default favicon.

So the brief's "inner pages" (About, How It Works, For Institutions, Resources, Directory, Knowledge Hub, Learning Academy, Beyond Training, Contact) **do not exist yet** and could not be restyled. Writing their content would mean inventing programme wording, which the brief rules out ("not a content rewrite") and so do the project rules. They still show the "being prepared" page; see "Open questions".

## What changed

### Foundation (all pages)

- **Tokens:** `packages/design-tokens/tokens.css` is now plain CSS custom properties, exactly as BRAND §12, plus status, layout and target-size tokens.
- **Stylesheets:** `apps/web/src/styles/` holds `fonts.css`, `base.css`, `components.css` and `print.css`.
- **Tailwind removed** (`tailwindcss`, `@tailwindcss/vite`), so there is no CSS framework, and no JS framework was added.
- **Fonts:**
  - Source Serif 4 (700) for headings and Source Sans 3 (400/600/700) for body text.
  - Self-hosted from `@fontsource`: Latin subset, WOFF2, `font-display: swap`.
  - Only body-regular and heading-bold are preloaded. Lora was removed.
- **Icons:** Lucide only, via `lucide-static` (ISC), inlined as SVG at build time with a 1.75 px stroke. Decorative icons are `aria-hidden`. No JavaScript is shipped for icons.
- **Type:** body 17 px / 1.65, fluid H1/H2, prose ≤ 720 px, `lang="en"` everywhere, and no text below 15 px (the eyebrow is 13 px uppercase, as BRAND §4 specifies).
- **Focus:** a 3 px blue ring with a white offset; on deep green the ring is white.
- **Motion:** `prefers-reduced-motion` is respected, and motion is limited to 150–200 ms transitions.
- **Print stylesheet:** white background, no navigation or buttons, full URLs after links, and no breaks inside cards.
- **CSP safety:** `build.inlineStylesheets: 'never'` and `assetsInlineLimit: 0` keep all CSS and JS in files. A test fails if any page has an inline script, style or handler.
- **Favicon:** replaced Astro's logo with the interim four-pillar mark (SVG and ICO).

### Global components

- **Header:**
  - Sticky, white, 1 px border, with the wordmark and the tagline (≥ 1024 px only).
  - The bar shows Home · About · The Four Pillars · How It Works · For Institutions · Digital Ecosystem, a **Resources** menu (Resources, Support Directory, Knowledge Hub *Preview*, Learning Academy *Preview*, Beyond Training) and an outline **Contact** button.
  - The current page gets a 3 px green underline and `aria-current="page"`.
  - Below 1240 px a labelled **Menu** button (`aria-expanded`, `aria-controls`) opens a slide-down panel. Focus moves into the panel and is kept inside it. Esc closes it and returns focus to the button. Targets are ≥ 44 px. The skip link is still the first focusable element.
  - The Resources menu is a native `<details>`, so it works without JavaScript; Esc and outside clicks close it.
- **Footer:**
  - Deep green, in three columns: About NCCI, Explore, Legal and contact.
  - Reversed wordmark and four-pillar mark; © year.
  - All disclaimers kept word for word, now at 15 px with contrast ≥ 9:1.
  - The partners strip renders **only** when a partner is authorised in `@ncci/config`, or when `partners.png` exists **and** `PARTNERS_STRIP_AUTHORISATION` is recorded in `src/lib/brand.ts`. Today it renders nothing.
- **Shared components:** buttons (primary, secondary, on-dark, small), cards (pillar, system, route, whole-card links via a stretched `::after`), number and letter badges, chips (including "Preview"), notices (governance, confidential, warning, success, error), the responsive table, breadcrumbs, the page header, the image slot and the four-pillar circle.
- **`/styleguide/`** shows every token and component. It is `noindex` and not linked in the navigation.

### Home (`/`)

The section order and copy are unchanged (see "Copy changes").

1. **Hero:** green-50 background, with two columns from 1024 px. On the right is the four-pillar circle (`role="img"`, labelled with the four pillar names). The fact strip is four tiles, followed by two CTAs. The governance disclaimer is now 15 px (it was 12 px) and opens with "NCCI is not a government department."
2. **The problem in brief:** prose on the left. On the right, the nine-step cycle as a numbered 3×3 grid, which becomes a vertical stepper with connectors below 640 px.
3. **Four pillars:** cards in the pillar colours (green, blue, gold, red), each with a numeral badge, an icon, the whole card as a link, and a 4 px top border. The "not a fifth pillar" note is a governance notice.
4. **Three digital systems:** core-green outline cards with letter badges A, B and C (no pillar colours). B and C carry "Preview" chips.
5. **Flexible delivery:**
   - The semantic table keeps its caption (now visible) and `th scope`, with a deep-green header row.
   - Below 640 px each row reflows into a stacked card; ARIA table roles keep the semantics.
   - The five components are an icon list.
6. **Pilot:** the page's one deep-green band, with a five-level stepper using gold numerals (horizontal from 900 px, vertical below).
7. **Two route cards:**
   - Leadership: primary button.
   - Healthcare workers: a green-100 confidentiality card with a lock icon.

### New pages, built only from `@ncci/config`

These pages use wording that already existed in `@ncci/config` (Final Master Concept Note) or on the home page. Only headings and labels are new.

- **`/pillars/`** (hub):
  - The interactive circle: each segment links to its pillar.
  - Hovering or focusing a segment highlights the matching card, and the reverse.
  - This is CSS-only (`:has()`), so the page is fully usable without it.
  - Four cards and the "not a fifth pillar" notice.
- **`/pillars/{slug}/` × 4:**
  - Themed through `<body data-pillar="1..4">`, which sets `--pillar` (eyebrow, badge, link accents, card top borders, header stripe). Gold pages use ink text on gold.
  - Content: objective, intervention areas, proposed learning themes (labelled as proposed), links to Systems A, B and C on `/ecosystem/`, and previous/next navigation.
  - Pillar I also carries the confidentiality notice.
- **`/ecosystem/`:** Systems A, B and C as three cards with the same structure, each with an anchor (`#system-a` and so on), "Preview" chips, the "No live service availability…" note and the confidentiality notice.
- **`/404.html`:** restyled, with links to every section.

## Copy changes

I compared the visible home-page text with the live site, word by word. Everything is unchanged except:

| Where | Change | Why |
|---|---|---|
| Home hero disclaimer | Added "NCCI is not a government department." | BRAND §9.1 requires it in the hero |
| Home cycle | Added "Workforce assessments are anonymous and are never used for disciplinary decisions." | BRAND §9.5: repeat wherever assessment is mentioned |
| Home cycle | Visually hidden "Step n:" prefixes and visible step numbers | Stepper structure |
| Home pillar cards | "Read more →" (decorative, `aria-hidden`); each link's name is the pillar name | BRAND §6.3 |
| Home systems | "Preview" chips on Systems B and C | BRAND §9.8 |
| Home systems | "Explore the digital ecosystem →" moved from below the cards into the section header | Layout |
| Header | "NC" monogram → "NCCI" + full name; "Toggle menu" → "Menu"/"Close"; Resources group; "Knowledge Hub (preview)" → "Knowledge Hub" + Preview chip | BRAND §2, §6.1 |
| Footer headings | "Programme" / "Directory & resources" → "Explore" / "Legal and contact"; "Contact" → "Contact NCCI" | BRAND §6.10 three-column footer |
| Table caption | "Indicative learning packages" is now visible (it was screen-reader-only) | BRAND §6.6 |

No typos were found. URLs, anchors, titles, meta descriptions, Open Graph and canonical tags are unchanged. The site has no sitemap or robots.txt, before or after.

## Photography slots awaiting real, consented images

Put files in `apps/web/src/assets/images/` with these names (any of jpg, png, webp or avif). Astro generates AVIF, WebP and fallback variants with width and height set. Until a file exists, the slot renders nothing and the layout is complete without it.

| File | Where | Brief |
|---|---|---|
| `home-route-leadership` (3:2) | Home → leadership route card | Hospital leadership team planning at a Ugandan facility |
| `home-route-workers` (3:2) | Home → healthcare-worker route card | Nurses, midwives and clinicians together on a ward or in a staff area |
| `pillar-1` (16:9) | Pillar I page | Peer support or a wellbeing session; dignified, no distress |
| `pillar-2` (16:9) | Pillar II page | Staff room, rest area or occupational-safety practice |
| `pillar-3` (16:9) | Pillar III page | A staff welfare or financial-literacy session (no money or documents legible) |
| `pillar-4` (16:9) | Pillar IV page | Mentorship, CME or a quality-improvement huddle |

Brand files go in `apps/web/src/assets/brand/`: `logo.(svg|png)`, `logo-white.(svg|png)`, `circle.(svg|png)` and optional `partners.png` (see `src/lib/brand.ts`).

## Assumptions

1. **Logo (updated 2 December 2026):** the official NCCI logo, supplied by the programme lead, is now used in the header (56 px tall on phones, 64 px from 1024 px) and in the footer on its white plate (88 px). It is a stacked lockup on an opaque white plate, so no reversed version is needed on deep green. Its small "National Care for Caretakers Initiative" line cannot be read at header size; the image's alt text carries the full name, and the tagline stays as text beside the logo on wide screens. I trimmed surplus white margin (keeping 6 % clear space) and changed nothing else. Astro serves it as WebP at 1x and 2x. The **four-pillar circle** is still the interim SVG until the official artwork is supplied, and the favicon is still the interim four-pillar mark because the wide logo is unreadable at 16–32 px.
2. **Segment order** of the interim circle is I top-left, II top-right, III bottom-right, IV bottom-left. Please check this against the official circle.
3. **Tokens and styles live where the monorepo needs them.** `tokens.css` is in `packages/design-tokens` (shared with the future platform), not in the website folder, and the brief's `assets/brand/` is `apps/web/src/assets/brand/` so Astro can optimise the images.
4. **The desktop navigation bar appears from 1240 px.** BRAND §6.1 allows collapsing at ≤ 1100 px. Eight items plus the wordmark and tagline do not fit cleanly below 1240 px, so smaller screens get the Menu button.
5. **Hero** uses the light tint, so the pilot band is the page's single deep-green band (BRAND §5).
6. **Mobile menu needs JavaScript.** Without JavaScript, the mobile Menu button does nothing. The footer and the 404 page link to every section.
7. **Gold-themed text** uses `#8A5A00`; gold is used only as a fill (BRAND §3.2).
8. **No contact form was built.** No Contact page existed, and D-35 says Netlify must be reviewed as a data processor before any form collects personal data. The form component styles (labels, hints, errors, states) are ready in `/styleguide/`.

## Verification

Run on 2 December 2026 against the production build, served locally (no compression, so real Netlify results should be equal or better).

**Layout (360, 768 and 1280 px):** all 9 built routes plus the 404 page show **no horizontal overflow** at any width. Overflow was measured automatically; I visually reviewed screenshots of Home (360 and 1280 px), the open mobile menu, Pillar III (1280 px) and the pillar hub (768 px).

**Keyboard (Playwright, real Chrome):** every check passes.
- The first Tab reaches the skip link, which moves focus to `<main>`.
- The Menu button is 44 px high. It opens the panel with `aria-expanded="true"`, focus moves into the panel and stays inside while it is open, and Esc closes it and returns focus to the button.
- The Resources menu opens with Enter and closes with Esc.

**axe-core 4 (WCAG 2.0/2.1/2.2 A and AA plus best practice), at 360 and 1280 px:** **0 violations** on every built page and the 404 page. One heading-order issue in the style guide was fixed.

**Lighthouse 12 (mobile emulation):**

| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS | Weight |
|---|---|---|---|---|---|---|---|
| Home | 99 | 100 | 100 | 100 | 1.9 s | 0 | 131 KiB |
| Pillar I | 99 | 100 | 100 | 100 | 1.8 s | 0 | 117 KiB |
| Pillar hub | 99 | 100 | 100 | 100 | 2.0 s | 0 | 117 KiB |
| 404 (served for For Institutions and Contact) | 99 | 100 | 100 | 100 | 1.7 s | 0 | 110 KiB |
| *Before: live Home* | *not measurable (trace error, twice)* | *91* | *not measurable* | *100* | — | — | 76 KiB |

The "before" accessibility failures were `aria-hidden-focus` (the checkbox menu) and `color-contrast`. Both are fixed.

**Links:**
- All internal links to built pages resolve, and their anchors exist.
- Links to unbuilt pages (13 URLs, including `/about/#problem`, `#pilot`, `#governance` and `/how-it-works/#confidentiality`) reach the 404 page. This is unchanged from before.

**Automated tests:** `apps/web/test/site.test.ts` grew from 10 to 20 tests. They now cover the pillar pages, one `h1` and `lang="en"` per page, the governance disclaimers in hero and footer, the anonymity wording, pillar theming, no pillar colours on system cards, Preview chips, `noindex` only on the style guide, no "NC" monogram, the CSP and no inline code.

**Netlify:** `netlify.toml`, the headers, the CSP and the legacy Pillar II redirect are unchanged, and the redirect target page now exists.

## Open questions

1. **Brand files (Q-12):** logo received and in use. Please send the official four-pillar circle and, if authorised, the partners file. Is there a square or icon version of the logo for the favicon? Is the interim circle's segment order correct?
2. **Content for the unbuilt pages** (About, How It Works, For Institutions, Resources, Directory, Knowledge Hub, Learning Academy, Beyond Training, Contact). The layouts and components are ready; I need the approved text from the Concept Note (backlog E1-04).
3. **Contact:** should the contact route be a direct-details page for now (email and phone you approve), or wait for the platform intake form (E1-05)?
4. **Photography:** who will commission consented photos for the six slots above?
