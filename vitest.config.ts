import { getViteConfig } from 'astro/config';

export default getViteConfig({
  // @ts-expect-error vitest extends the Vite config type
  test: {
    include: ['src/**/*.test.ts', 'content/**/*.test.ts'],
  },
});
