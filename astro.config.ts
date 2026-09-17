import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Static build for Cloudflare Pages. `format: 'file'` emits /cra.html, which Pages serves at /cra,
// so canonical URLs carry no trailing slash.
export default defineConfig({
  site: 'https://zyvenlabs.com',
  outDir: './out',
  trailingSlash: 'never',
  build: {
    format: 'file',
    // All CSS is about 9 kB gzipped. Inlining it removes a render-blocking request from every page.
    inlineStylesheets: 'always',
  },
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
});
