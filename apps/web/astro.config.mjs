// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Canonical domain confirmed in the Phase 0 approval (D-07, SOT-11).
  site: 'https://nccipartners.com',
  output: 'static',
  build: {
    // The Content-Security-Policy (netlify.toml) forbids inline styles and scripts,
    // so CSS and JS are always emitted as files.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
