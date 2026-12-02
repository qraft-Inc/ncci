# @ncci/design-tokens

NCCI design tokens as plain CSS custom properties. The source of truth is [`docs/BRAND.md`](../../docs/BRAND.md) (Brand Guideline v1.0, §12).

```css
@import "@ncci/design-tokens/tokens.css";
.button { background: var(--ncci-green-600); border-radius: var(--r-sm); }
```

Rules (BRAND §3, §9):
- **Pillar colours** carry pillar identity: green (I), blue (II), gold (III), red (IV). Always show the pillar name in text as well.
- **Gold is a fill only.** Use `--pillar-3-text` (`#8A5A00`) for gold-themed text, and `--ncci-ink` on gold fills.
- **Digital systems A, B and C never use pillar colours.** Use core green.
- **Status colours** are always paired with an icon or a text label.
- `--status-synthetic` marks demonstration and synthetic-data banners.
- No government colours, crests or logos (SOT-10). Partner branding comes from `@ncci/config` and stays off until it is authorised.

A visual reference of every token and component is on the website at `/styleguide/` (not linked in the navigation, `noindex`).
