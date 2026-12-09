# NCCI Website Brand Guideline

**National Care for Caretakers Initiative (NCCI) · v1.0 · Applies to https://ncci-ug.netlify.app/ (canonical domain: nccipartners.com)**

This guideline aligns the website with the NCCI training decks, facilitator guide, workbook, concept note and letters. A visitor moving from a printed document to the site should see one organisation.

---

## 1. Brand essence

| | |
|---|---|
| **Name** | National Care for Caretakers Initiative (NCCI). Short form: NCCI. Never "NC" alone as a name. |
| **Tagline** | *Caring for the people who care for Uganda.* |
| **Personality** | Calm, credible, humane, institutional but warm. A health-systems programme, not a charity appeal and not a tech start-up. |
| **Audiences** | (1) Institutional leaders: hospital directors, district health officers, ministries, funders. (2) Healthcare workers: nurses, midwives, clinicians, support staff. |
| **One idea** | Caring for the carers strengthens the whole health system. Four pillars, three digital systems, phased implementation. |

---

## 2. Logo and brand mark

- **Primary mark:** the NCCI wordmark (transparent PNG/SVG, `logo.png`). Replace the current text "NC" monogram everywhere.
- **Brand circle:** the four-pillar circle with the NCCI logo at the centre. Use it as the hero illustration and in the footer, never recoloured, never rotated, never cropped through the centre logo.
- **Clear space:** at least the height of the "N" on all sides.
- **Minimum size:** wordmark 120 px wide on screen; mark-only 32 px.
- **Backgrounds:** wordmark on white or tint (`#F1F6F3`); a white/reversed version on deep green (`#063A2B`). Do not place on photos without a solid overlay.
- **Do not:** stretch, add shadows or outlines, change the pillar colours, or set the wordmark in another typeface.
- **Partner logos** (e.g. State House Health Monitoring Unit): shown **only where written authorisation exists**, in a "Partners and endorsements" strip, at equal height, in grey-scale-neutral space. Without authorisation, show no government marks and no implied endorsement.

---

## 3. Colour

### 3.1 Core palette

| Token | Hex | Role |
|---|---|---|
| `--ncci-green-900` (DG) | `#063A2B` | Dark bands, footer, hero background, headings on light |
| `--ncci-green-700` (DK2) | `#0A5C43` | Hover/pressed states, strong links |
| `--ncci-green-600` (G) | `#0F7B57` | **Primary brand colour**, primary buttons, key accents |
| `--ncci-green-100` (TINT2) | `#E4F1EB` | Selected states, callout fills |
| `--ncci-green-50` (TINT) | `#F1F6F3` | Page section backgrounds |
| `--ncci-line` | `#D3E2DA` | Borders, dividers |
| `--ncci-ink` (TXT) | `#18271F` | Body text |
| `--ncci-muted` (MUT) | `#5D6B64` | Secondary text (not below 16 px) |
| `--ncci-white` | `#FFFFFF` | Cards, text on dark |

### 3.2 Pillar colours (the colour system of the whole site)

| Pillar | Colour | Hex | Text-safe tint on white |
|---|---|---|---|
| 1 Wellbeing & Mental Resilience | Green | `#0F7B57` | same |
| 2 Decent Work & Social Protection | Blue | `#1F4FA8` | same |
| 3 Socio-Economic Wellbeing & Security | Gold | `#F2B01E` | use `#8A5A00` for text; gold is fill only |
| 4 Professional Growth, Leadership & Innovation | Red | `#C1272D` | same |

Rules:
- Each pillar page uses **its own colour** for the hero eyebrow, number badge, link accents and card top border. Everything else stays core green.
- Gold never carries white text; use `--ncci-ink` on gold fills.
- The **digital systems (A, B, C) are not pillars**. Never give them a pillar colour. Use core green outline style with letters A/B/C.
- Training-day colours in resources: Day 1 green, Day 2 blue, Day 3 red.

### 3.3 Status colours
Success `#0F7B57`, info `#1F4FA8`, warning `#8A5A00` on `#FFF4D6`, error `#C1272D` on `#FDECEC`. Never convey meaning by colour alone; pair with an icon or label.

### 3.4 Contrast (WCAG 2.2 AA minimum)
- Body text `#18271F` on white ≈ 16:1. Muted `#5D6B64` on white ≈ 5.6:1 (passes; keep ≥16 px).
- White on `#0F7B57` ≈ 5.3:1 (passes for buttons). White on `#063A2B` ≈ 13:1.
- Focus ring: 3 px `#1F4FA8` with 2 px white offset, visible on every interactive element.

---

## 4. Typography

| Use | Font | Fallback |
|---|---|---|
| Headings | **Cambria** style serif. On web use a self-hosted serif of similar character (e.g. *Source Serif 4* or *Merriweather*) with `Cambria, Georgia, serif` as fallback | Georgia, serif |
| Body and UI | **Calibri** style humanist sans. On web use *Source Sans 3* or *Inter*, fallback `Calibri, system-ui, sans-serif` | system-ui, sans-serif |

Self-host fonts (WOFF2, `font-display: swap`, subset to Latin). No render-blocking third-party font requests.

### Type scale (fluid, mobile → desktop)

| Style | Size | Line height | Weight |
|---|---|---|---|
| Display / H1 | clamp(2.25rem, 4vw + 1rem, 3.5rem) | 1.1 | 700 serif |
| H2 | clamp(1.75rem, 2vw + 1rem, 2.25rem) | 1.2 | 700 serif |
| H3 | 1.375rem | 1.3 | 700 serif |
| H4 / card title | 1.125rem | 1.35 | 700 sans |
| Body | **1.0625rem (17 px)** | 1.65 | 400 |
| Lead paragraph | 1.25rem | 1.55 | 400 |
| Small / meta | 0.9375rem (15 px) | 1.5 | 400 |
| Eyebrow | 0.8125rem, uppercase, letter-spacing .08em | 1.3 | 700 |

Line length 60–75 characters for prose. No text below 15 px. Left-aligned, never justified.

---

## 5. Layout, spacing, shape

- **Grid:** 12 columns, max content width 1160 px, 24 px gutters (16 px on mobile). Prose blocks max 720 px.
- **Spacing scale (8-pt):** 4, 8, 12, 16, 24, 32, 48, 64, 96. Section vertical padding 64 px mobile, 96 px desktop.
- **Radius:** 8 px (buttons, inputs), 16 px (cards, panels), 999 px (pills, badges).
- **Elevation:** one soft shadow only: `0 1px 2px rgba(6,58,43,.08), 0 8px 24px rgba(6,58,43,.08)`. Prefer borders (`--ncci-line`) over shadows.
- **Section rhythm:** alternate white and tint (`#F1F6F3`); one deep-green band per page at most (e.g. first-phase levels, final call to action).
- Avoid left-border-only cards, gradients and decorative blobs. Pillar identity is carried by a **top border or number badge** in the pillar colour.

---

## 6. Components

### 6.1 Header / navigation
- Sticky, white, 1 px bottom border `--ncci-line`. Left: wordmark (40 px high) with the tagline shown only ≥1024 px.
- Primary nav (8 items is too many for one row): show **Home · About · The Four Pillars · How It Works · For Institutions · Digital Ecosystem** in the bar and group **Resources** and **Contact** as a final "Resources" menu plus a **Contact** button (outline). Alternatively collapse into a single "More" menu at ≤1100 px.
- Current page: green underline 3 px plus `aria-current="page"`.
- Mobile: full-width slide-down panel from a labelled "Menu" button (`aria-expanded`, focus trap, Esc to close). Touch targets ≥44 px. Retain the **skip-to-content link** as the first focusable element.

### 6.2 Buttons
- **Primary:** green `#0F7B57` fill, white text, 8 px radius, 48 px high, 600 weight. Hover `#0A5C43`.
- **Secondary:** white fill, 2 px green border, green text.
- **On dark:** white fill, deep-green text; secondary is white outline.
- One primary button per view. Labels are verbs or destinations ("See the digital ecosystem", not "Click here").

### 6.3 Cards
- White, 1 px `--ncci-line` border, 16 px radius, 24–32 px padding, optional 4 px top border in a pillar colour.
- **Pillar card:** number badge (circle, pillar colour, 40 px), icon, title, one-sentence summary, "Read more →" link. Whole card clickable via the link's `::after` stretch.
- **System card (A/B/C):** letter badge in green outline, title, one sentence, status chip ("Preview" where applicable).
- **Route card:** two large cards (Institutional leadership / Healthcare workers) with a clear primary action each.

### 6.4 Hero
- Deep-green (`#063A2B`) or light tint, two-column ≥1024 px: eyebrow, H1, lead, two CTAs, and a fact strip. Right column: the **four-pillar circle** (≤460 px, decorative `alt=""` if adjacent text names the pillars, otherwise descriptive alt).
- Fact strip (Five years · Phased · 4 operational pillars · 3 digital systems) as four large numerals/words with small labels, in white or tint tiles.
- The governance disclaimer sits directly below the CTAs in 15 px muted text, never hidden.

### 6.5 Process / cycle
The nine-step continuous improvement cycle (Monitor → Assess → Diagnose → Recommend → Implement → Develop → Follow up → Document → Scale) is a numbered 3×3 grid on desktop and a vertical stepper on mobile, using core green. Not an ordered list of plain text.

### 6.6 Delivery packages (2 / 3 / 5 days)
Keep as a **semantic `<table>` with `<caption>`, `<th scope>`** on desktop; on mobile reflow each row to a stacked card (CSS only) without removing table semantics. Header row deep green with white text.

### 6.7 First-phase levels band
Deep-green band, five facility levels as a horizontal stepper (vertical on mobile), white text, gold used only for the step numerals.

### 6.8 Callouts and notices
- **Governance notice** (e.g. "proposed programme", "not a government department"): tint fill `#F1F6F3`, 1 px border, info icon, 15–16 px text.
- **Confidentiality notice**: green-100 fill with lock icon.
- **Warning / safeguard**: `#FFF4D6` fill, `#8A5A00` text, triangle icon.

### 6.9 Forms (Contact, Directory search)
Visible labels above fields, 48 px inputs, 1 px `#5D6B64` border (3:1), error text below the field with icon and `aria-describedby`, no placeholder-only labels. Submit button states: default, loading, success, error.

### 6.10 Footer
Deep green, three columns (About NCCI, Explore, Legal and contact), the wordmark in white, partners strip (authorised only), legal disclaimers in 14–15 px, © 2026. Contrast ≥4.5:1.

---

## 7. Imagery and iconography

- **Imagery:** real Ugandan health-facility and health-worker photography, natural light, dignified, no stock-photo clichés, faces only with written consent. Never depict patients in distress. Where no photography exists, use the four-pillar circle and brand illustrations, not generic stock. Crop 3:2 (cards) and 16:9 (hero strips), WebP/AVIF with JPEG fallback, `width`/`height` set, lazy-loaded below the fold, meaningful `alt`.
- **Icons:** one set only, 24 px grid, 1.75 px rounded stroke (Lucide or Phosphor "regular"). Inline SVG, `aria-hidden="true"` when decorative. Pillar icons: heart-pulse (1), briefcase-shield (2), wallet/coins (3), graduation-cap or compass (4). System icons: activity (A), book-open (B), archive/library (C).
- No emoji in UI. No gradients on icons.

---

## 8. Voice and tone

- **Plain, respectful, specific.** Short sentences. Active voice. Write for a busy hospital director and a tired nurse alike.
- **Cautious and consultation-oriented.** The programme is *proposed* and *phased*. Use "proposed", "first phase", "initial implementation", "in consultation with". **Never use "pilot"** on the website: it is not preferred language in health (D-39). Avoid "will transform", "revolutionary", "guaranteed".
- **Dignified language.** "Healthcare workers", "caretakers", "colleagues", never "victims" or "burnt-out staff".
- **UK/Uganda English** (organisation, programme, centre).
- Use the name pattern "NCCI" after first mention; "the Initiative" sparingly.

---

## 9. Governance and disclaimer rules (non-negotiable)

1. NCCI is **not a government department**; no government endorsement or funding is implied. State this in the hero area of Home and About and in the footer.
2. Government or partner branding appears **only with written authorisation**.
3. The programme is described as **proposed, five-year, phased**.
4. The **digital systems are not pillars**; the site states there are four operational pillars plus three enabling systems.
5. **Assessments are anonymous** and **never used for disciplinary decisions**; repeat this wherever assessment is mentioned.
6. **Support Directory listings are not endorsements.**
7. No medical, psychological, legal or financial advice on the site; show this in the footer and on Directory/Resources pages.
8. Preview sections (Knowledge Hub, Learning Academy) carry a visible "Preview" chip.

---

## 10. Accessibility and performance

- WCAG 2.2 AA: keyboard operable, visible focus, skip link, landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, heading order, `lang="en"`, reduced-motion respected (`prefers-reduced-motion`), no autoplay, target size ≥44 px.
- Motion: subtle only (150–200 ms fades/transitions on hover and menu), no parallax.
- Performance targets (mobile, Lighthouse): Performance ≥90, Accessibility 100, Best Practices ≥95, SEO ≥95; LCP < 2.5 s on 4G; total page weight < 800 KB on Home. Many users are on mobile data in Uganda: compress images, self-host fonts, ship minimal JavaScript (the site is static; keep it that way).
- Print stylesheet for About, Pillars and For Institutions pages (white background, URLs shown after links).

---

## 11. Page-level notes

| Page | Emphasis |
|---|---|
| Home | Hero with circle; problem in brief with improvement cycle; four pillar cards; three systems; flexible delivery table; first-phase band; two routes in; footer |
| About | Problem, first phase, governance anchors as clear sub-navigation (sticky in-page contents on desktop) |
| Pillars (hub + 4) | Hub shows the circle interactively (hover/focus highlights a pillar); each pillar page in its pillar colour with outcomes, activities and links to the related system |
| How It Works | Cycle stepper, confidentiality section prominent |
| For Institutions | Decision-maker view: scope, packages, first-phase levels, governance, one clear contact CTA |
| Digital Ecosystem | Systems A/B/C as three cards with consistent structure |
| Resources / Directory / Knowledge Hub / Learning Academy | Searchable-looking lists, preview chips, disclaimers |
| Contact | Short form plus direct details, response expectation |

---

## 12. Design tokens (CSS)

```css
:root {
  /* colour */
  --ncci-green-900:#063A2B; --ncci-green-700:#0A5C43; --ncci-green-600:#0F7B57;
  --ncci-green-100:#E4F1EB; --ncci-green-50:#F1F6F3; --ncci-line:#D3E2DA;
  --ncci-ink:#18271F; --ncci-muted:#5D6B64; --ncci-white:#FFFFFF;
  --pillar-1:#0F7B57; --pillar-2:#1F4FA8; --pillar-3:#F2B01E; --pillar-3-text:#8A5A00; --pillar-4:#C1272D;
  --focus:#1F4FA8;
  /* type */
  --font-head:"Source Serif 4", Cambria, Georgia, serif;
  --font-body:"Source Sans 3", Calibri, system-ui, sans-serif;
  --fs-h1:clamp(2.25rem,4vw + 1rem,3.5rem); --fs-h2:clamp(1.75rem,2vw + 1rem,2.25rem);
  --fs-h3:1.375rem; --fs-body:1.0625rem; --fs-lead:1.25rem; --fs-small:.9375rem;
  /* space & shape */
  --sp-1:4px; --sp-2:8px; --sp-3:12px; --sp-4:16px; --sp-6:24px; --sp-8:32px; --sp-12:48px; --sp-16:64px; --sp-24:96px;
  --r-sm:8px; --r-md:16px; --r-pill:999px;
  --shadow:0 1px 2px rgba(6,58,43,.08),0 8px 24px rgba(6,58,43,.08);
  --max:1160px; --prose:720px;
}
:focus-visible{outline:3px solid var(--focus);outline-offset:2px;box-shadow:0 0 0 2px #fff}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
```

---

## 13. Do and don't

| Do | Don't |
|---|---|
| Use the real wordmark and four-pillar circle | Use the "NC" text box or recolour the circle |
| Colour pillar pages by pillar | Give digital systems pillar colours |
| Keep every disclaimer visible and legible | Hide governance wording in tiny grey text |
| Write "proposed", "phased", "first phase" | Overpromise outcomes or imply government backing |
| Use real, consented photography | Use stock photos of distressed patients |
| Test at 360 px, 768 px, 1280 px and with keyboard only | Ship navigation that wraps or truncates at tablet widths |
