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
    // /articles/<slug> is both a page (<slug>.html) and a folder of its files: prefer the page.
    if ((!existsSync(file) || statSync(file).isDirectory()) && existsSync(`${file}.html`))
      file += '.html';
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

// Every page, full length, at 1440 x 900 and 390 x 844, light and dark (PROMPT-05, section 10).
const PAGES = [
  { name: 'home', url: '/' },
  { name: 'pricing', url: '/pricing' },
  { name: 'sbom-check', url: '/sbom-check' },
  { name: 'partners', url: '/partners' },
  { name: 'security', url: '/security' },
  { name: 'cra', url: '/cra' },
  { name: 'articles', url: '/articles' },
  { name: 'article', url: '/articles/vex-justification-which-one' },
  { name: 'about', url: '/about' },
  { name: '404', url: '/no-such-page' },
];

const matrix = (pages, dir, extra = {}) =>
  pages.flatMap((page) =>
    Object.keys(VIEWPORTS).flatMap((viewport) =>
      ['light', 'dark'].map((theme) => ({
        file: `${dir}/${page.name}-${viewport}-${theme}.png`,
        url: page.url,
        viewport,
        theme,
        fullPage: true,
        // Let the hero's load sequence finish, and scroll the page once so that scroll-driven
        // reveals reach their end state before the full-page capture.
        run: 'window.scrollTo(0, document.body.scrollHeight); window.scrollTo(0, 0);',
        settle: 4500,
        ...extra,
      })),
    ),
  );

const SETS = {
  v5: matrix(PAGES, 'docs/visuals/v5'),
  // One page of the set again, by name: `npm run shots v5-page article`.
  'v5-page': matrix(
    PAGES.filter((p) => p.name === process.argv[3]),
    'docs/visuals/v5',
  ),
  // One page, for a quick look while building: `npm run shots one /pricing`.
  one: matrix([{ name: 'one', url: process.argv[3] ?? '/' }], '.shots'),
};

const set = SETS[process.argv[2]];
if (!set) {
  console.error(`Usage: node scripts/screenshots.mjs <${Object.keys(SETS).join('|')}>`);
  process.exit(1);
}
await run(set);
