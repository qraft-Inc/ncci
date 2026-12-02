// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Canonical domain confirmed in the Phase 0 approval (D-07, SOT-11).
  site: 'https://nccipartners.com',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
