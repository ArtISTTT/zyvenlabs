import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { pages } from '@/lib/pages';
import { pngResponse, svgToPng } from '@/lib/png';
import { slugOf } from '@/lib/seo';
import { site } from '@content/site';
import type { PageMeta } from '@content/types';

// Open Graph images, 1200 x 630, drawn at build time in the site's type on the site's paper.
const PAPER = '#f2f4f7';
const INK = '#0b2545';
const GRAPHITE = '#475872';
const AMBER = '#b26a00';

const font = (file: string) => readFile(path.resolve('src/assets/og-fonts', file));

// The bottom band: a month scale, one stepped trace, today's cursor.
function band(width: number): string {
  const ticks = Array.from({ length: 49 }, (_, i) => {
    const x = (i / 48) * width;
    const h = i % 12 === 0 ? 18 : i % 3 === 0 ? 11 : 6;
    return `<line x1="${x}" x2="${x}" y1="${18 - h}" y2="18" stroke="${GRAPHITE}" stroke-width="1.5"/>`;
  }).join('');
  const today = width * 0.43;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="96" viewBox="0 0 ${width} 96">` +
    `${ticks}<line x1="0" x2="${width}" y1="18" y2="18" stroke="${GRAPHITE}" stroke-width="1.5"/>` +
    `<path d="M0 78H${width * 0.42}V62H${today}" fill="none" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="M${today} 62H${width * 0.74}V46H${width}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round"/>` +
    `<circle cx="${width * 0.42}" cy="62" r="7" fill="${INK}"/>` +
    `<circle cx="${width * 0.74}" cy="46" r="6" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>` +
    `<line x1="${today}" x2="${today}" y1="4" y2="96" stroke="${AMBER}" stroke-width="3"/></svg>`
  );
}

export const getStaticPaths: GetStaticPaths = () =>
  pages.map((page) => ({ params: { slug: slugOf(page) }, props: { page } }));

export const GET: APIRoute = async ({ props }) => {
  const { page } = props as { page: PageMeta };
  const bandUri = `data:image/svg+xml;base64,${Buffer.from(band(1056)).toString('base64')}`;
  const title = page.ogTitle;

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px 56px',
          background: PAPER,
          color: INK,
          fontFamily: 'Literata',
        },
        children: [
          {
            type: 'div',
            props: {
              style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' },
              children: [
                { type: 'div', props: { style: { fontSize: 34 }, children: site.name } },
                {
                  type: 'div',
                  props: {
                    style: { fontFamily: 'Martian Mono', fontSize: 20, color: GRAPHITE },
                    children: site.url.replace('https://', ''),
                  },
                },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                fontSize: title.length > 52 ? 64 : 76,
                lineHeight: 1.08,
                letterSpacing: '-0.02em',
                maxWidth: 1000,
              },
              children: title,
            },
          },
          { type: 'img', props: { src: bandUri, width: 1056, height: 96 } },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'Literata',
          data: await font('Literata-Display.ttf'),
          weight: 400,
          style: 'normal',
        },
        {
          name: 'Literata',
          data: await font('Literata-DisplayItalic.ttf'),
          weight: 400,
          style: 'italic',
        },
        {
          name: 'Martian Mono',
          data: await font('MartianMono-Condensed.ttf'),
          weight: 400,
          style: 'normal',
        },
      ],
    },
  );

  return pngResponse(svgToPng(svg, 1200));
};
