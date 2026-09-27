import { defineConfig } from 'vitest/config';

// Tests that read the built site in out/. Run after `npm run build`: `npm run test:built`.
export default defineConfig({
  test: {
    include: ['tests/built/**/*.test.ts'],
  },
});
