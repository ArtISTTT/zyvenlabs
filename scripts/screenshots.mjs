// Takes screenshots of the built site (out/) with the locally installed Chrome.
//
//   npm run build && npm run shots visuals
//
// Sets are defined at the bottom. Output folders are created as needed. Chrome is found through
// CHROME_PATH, or in the usual place on macOS, Linux and Windows.
import { existsSync, createReadStream, statSync, mkdirSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const OUT = path.resolve('out');
const CHROME = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((p) => p && existsSync(p));

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const VIEWPORTS = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1 },
  phone: { width: 390, height: 844, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true },
};

function serve() {
  const server = http.createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    let file = path.join(OUT, pathname.endsWith('/') ? `${pathname}index.html` : pathname);
    if (!existsSync(file) && existsSync(`${file}.html`)) file += '.html';
    if (!existsSync(file) || statSync(file).isDirectory()) {
      res.statusCode = 404;
      file = path.join(OUT, '404.html');
    }
    res.setHeader('Content-Type', TYPES[path.extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, () => resolve(server)));
}

/** shot: { file, url, viewport, theme, scrollTo?, fullPage?, settle? } */
async function run(shots) {
  if (!CHROME) throw new Error('Chrome not found. Set CHROME_PATH.');
  if (!existsSync(OUT)) throw new Error('out/ not found. Run `npm run build` first.');
  const server = await serve();
  const base = `http://localhost:${server.address().port}`;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  for (const shot of shots) {
    const page = await browser.newPage();
    await page.setViewport(VIEWPORTS[shot.viewport]);
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: shot.theme }]);
    await page.goto(base + shot.url, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    if (shot.scrollTo) {
      await page.evaluate(
        (selector, offset) => {
          const el = document.querySelector(selector);
          const top = el.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: top - 72 + offset, behavior: 'instant' });
        },
        shot.scrollTo,
        shot.scrollBy ?? 0,
      );
    }
    for (const selector of shot.click ?? []) await page.click(selector);
    if (shot.run) await page.evaluate(shot.run);
    await new Promise((resolve) => setTimeout(resolve, shot.settle ?? 1800));
    mkdirSync(path.dirname(shot.file), { recursive: true });
    await page.screenshot({ path: shot.file, fullPage: Boolean(shot.fullPage) });
    console.log(shot.file);
    await page.close();
  }
  await browser.close();
  server.close();
}

// Every section of the home page and every long-form figure, 2 viewports x 2 themes.
const SECTIONS = [
  { name: '01-hero', url: '/' },
  { name: '02-timeline', url: '/', scrollTo: '#timeline', desktopScrollBy: 900 },
  { name: '03-focus-cra', url: '/', scrollTo: 'article.area', scrollBy: -40 },
  {
    name: '04-focus-e-invoicing',
    url: '/',
    scrollTo: 'article.area + article.area',
    scrollBy: -40,
  },
  { name: '05-how-we-work', url: '/', scrollTo: '#how-we-work', scrollBy: -20 },
  {
    name: '06-in-scope',
    url: '/',
    scrollTo: '#in-scope',
    scrollBy: -20,
    run: "document.querySelector('#scope-q1-yes').click(); document.querySelector('#scope-q2-yes').click();",
  },
  { name: '07-about', url: '/', scrollTo: '#about', scrollBy: -40 },
  { name: '08-contact', url: '/', scrollTo: '#contact', scrollBy: -40 },
  {
    name: '09-cra-reporting-clock',
    url: '/cra',
    scrollTo: '#reporting ~ .longform-figure, #reporting',
    figure: 0,
  },
  { name: '10-cra-device', url: '/cra', figure: 1 },
  { name: '11-e-invoicing-invoice', url: '/e-invoicing', figure: 0 },
  { name: '12-e-invoicing-four-corners', url: '/e-invoicing', figure: 1 },
];

const SETS = {
  visuals: SECTIONS.flatMap((section) =>
    Object.keys(VIEWPORTS).flatMap((viewport) =>
      ['light', 'dark'].map((theme) => ({
        file: `docs/visuals/${section.name}-${viewport}-${theme}.png`,
        url: section.url,
        viewport,
        theme,
        scrollTo: section.figure === undefined ? section.scrollTo : undefined,
        scrollBy:
          (section.scrollBy ?? 0) + (viewport === 'desktop' ? (section.desktopScrollBy ?? 0) : 0),
        run:
          section.figure === undefined
            ? section.run
            : `document.querySelectorAll('.longform-figure')[${section.figure}].scrollIntoView({ block: 'center', behavior: 'instant' })`,
      })),
    ),
  ),
};

const set = SETS[process.argv[2]];
if (!set) {
  console.error(`Usage: node scripts/screenshots.mjs <${Object.keys(SETS).join('|')}>`);
  process.exit(1);
}
await run(set);
