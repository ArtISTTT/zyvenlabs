import type { APIRoute } from 'astro';
import { sitemapPages } from '@/lib/pages';
import { canonicalUrl } from '@/lib/seo';

export const GET: APIRoute = () => {
  const urls = sitemapPages
    .map(
      (page) =>
        `  <url>\n    <loc>${canonicalUrl(page)}</loc>\n    <lastmod>${page.lastModified}</lastmod>\n  </url>`,
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
