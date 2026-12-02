# @ncci/design-tokens

The NCCI design system tokens, as a Tailwind 4 `@theme` block.

```css
@import "tailwindcss";
@import "@ncci/design-tokens/tokens.css";
```

Rules:
- Pillar colours are decorative accents. Always show the pillar name in text.
- Status colours are always paired with a text label (WCAG: colour is never the only cue).
- `--color-synthetic` marks demonstration and synthetic-data banners.
- No government colours, crests or logos (SOT-10). Partner branding comes from `@ncci/config` and is off until authorised.
