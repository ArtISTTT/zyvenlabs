import { readFile } from 'node:fs/promises';
import path from 'node:path';
import satori from 'satori';
import { svgToPng } from './png';
import { product, site } from '@content/site';

// Open Graph images, 1200 x 630, drawn at build time: white, Plex Sans, the logo, the title, and a
// teal accent bar.
const BG = '#ffffff';
const INK = '#0f1b2d';
const MUTED = '#5b6673';
const BRAND = '#287580';
const LINE = '#e3e8ee';

const font = (file: string) => readFile(path.resolve('src/assets/og-fonts', file));

// The mark from src/components/Mark.astro, as a data URI.
const MARK = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 205 193">` +
    `<path fill="${INK}" d="M104,9.5 H194.5 V31 L156,92 H130 L176,30.5 H104 Z"/>` +
    `<path fill="${INK}" d="M50,92 H76 L31.5,161.5 H105 V182.5 H9.5 V156 Z"/>` +
    `<path fill="none" stroke="${INK}" stroke-width="21" d="M89,20 H20 V70 H104 A15,15 0 0 1 119,85 V104"/>` +
    `<path fill="none" stroke="#34909d" stroke-width="21" d="M87,90 V109 A15,15 0 0 0 102,124 H184 V172 H120"/>` +
    `</svg>`,
).toString('base64')}`;

/**
 * `title` is the large line. `kicker`, when given, is a small line above it: an article's topics.
 */
export async function ogImage(title: string, kicker?: string) {
  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: BG,
          color: INK,
          fontFamily: 'IBM Plex Sans',
        },
        children: [
          { type: 'div', props: { style: { height: 12, background: BRAND } } },
          {
            type: 'div',
            props: {
              style: {
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '60px 72px 56px',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: { display: 'flex', alignItems: 'center', gap: 18 },
                    children: [
                      { type: 'img', props: { src: MARK, width: 52, height: 49 } },
                      {
                        type: 'div',
                        props: { style: { fontSize: 32, fontWeight: 600 }, children: product.name },
                      },
                    ],
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: { display: 'flex', flexDirection: 'column', gap: 20 },
                    children: [
                      ...(kicker
                        ? [
                            {
                              type: 'div',
                              props: {
                                style: { fontSize: 26, fontWeight: 500, color: BRAND },
                                children: kicker,
                              },
                            },
                          ]
                        : []),
                      {
                        type: 'div',
                        props: {
                          style: {
                            display: 'flex',
                            fontSize: title.length > 56 ? 58 : 68,
                            fontWeight: 600,
                            lineHeight: 1.1,
                            letterSpacing: '-0.02em',
                            maxWidth: 1020,
                          },
                          children: title,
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
                      justifyContent: 'space-between',
                      paddingTop: 24,
                      borderTop: `2px solid ${LINE}`,
                      fontSize: 22,
                      color: MUTED,
                    },
                    children: [
                      { type: 'div', props: { children: site.url.replace('https://', '') } },
                      {
                        type: 'div',
                        props: {
                          style: { fontFamily: 'IBM Plex Mono' },
                          children: 'SBOM · VEX · CRA',
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'IBM Plex Sans',
          data: await font('plex-sans-400.woff'),
          weight: 400,
          style: 'normal',
        },
        {
          name: 'IBM Plex Sans',
          data: await font('plex-sans-500.woff'),
          weight: 500,
          style: 'normal',
        },
        {
          name: 'IBM Plex Sans',
          data: await font('plex-sans-600.woff'),
          weight: 600,
          style: 'normal',
        },
        {
          name: 'IBM Plex Mono',
          data: await font('plex-mono-400.woff'),
          weight: 400,
          style: 'normal',
        },
      ],
    },
  );

  return svgToPng(svg, 1200);
}
