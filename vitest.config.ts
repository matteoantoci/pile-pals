import { defineConfig } from 'vitest/config';

// Tests cover the game model and the DOM-free timing, text, storage, motion, and cue modules (spec, Testing
// Decisions). This file keeps vite-plugin-solid out of the test run, because that plugin selects jsdom. Vitest gives
// an empty text for a CSS file by default. The sun step test reads the strip heights of the sky strip, so that file
// keeps its text.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    css: { include: [/\/src\/ui\/sun\/sky\.css/] },
  },
});
