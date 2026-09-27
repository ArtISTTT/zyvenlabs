/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// Unit tests. The tests that read the built site are in vitest.built.config.ts.
export default getViteConfig({
  test: {
    include: ['src/**/*.test.ts', 'content/**/*.test.ts'],
  },
});
