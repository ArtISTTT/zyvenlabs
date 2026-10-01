/**
 * Checks on the built site in out/, which unit tests cannot see: heading order, links, structured
 * data, and that the sitemap, the feed and the Lighthouse URLs match what was built.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const OUT = path.resolve('out');
if (!existsSync(path.join(OUT, 'index.html')))
  throw new Error('out/ is empty. Run `npm run build` first.');

const SITE = 'https://zyvenlabs.com';
const APP = 'https://app.zyvenlabs.com';
const SUFFIX = ' — Zyven Labs';

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const routeOf = (file: string) => {
  const rel = `/${path.relative(OUT, file).split(path.sep).join('/')}`.replace(/\.html$/, '');
  return rel === '/index' ? '/' : rel;
};

const pages = walk(OUT)
  .filter((f) => f.endsWith('.html'))
  .map((file) => ({ route: routeOf(file), html: readFileSync(file, 'utf8') }))
  .sort((a, b) => a.route.localeCompare(b.route));

const articlePages = pages.filter((p) => /^\/articles\/(?!topic\/)[^/]+$/.test(p.route));

const withoutComments = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '');
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'");

const headings = (html: string) =>
  [...withoutComments(html).matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({
    level: Number(m[1]),
    text: textOf(m[2] ?? ''),
  }));

const anchors = (html: string) =>
  [...withoutComments(html).matchAll(/<a\b([^>]*)>/g)].map((m) => {
    const attrs = m[1] ?? '';
    return {
      href: decode(/\bhref="([^"]*)"/.exec(attrs)?.[1] ?? ''),
      rel: /\brel="([^"]*)"/.exec(attrs)?.[1] ?? '',
      target: /\btarget=/.test(attrs),
    };
  });

const ids = (html: string) => new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));

/** The file a site-relative URL is served from, the way Caddy looks for it (path, then path.html). */
function fileFor(url: string): string | undefined {
  const clean = url.split(/[?#]/)[0] ?? '';
  const candidates = clean === '/' ? ['/index.html'] : [clean, `${clean}.html`];
  return candidates
    .map((c) => path.join(OUT, c))
    .find((f) => existsSync(f) && statSync(f).isFile());
}

const jsonLd = (html: string): Record<string, unknown>[] => {
  const raw = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1];
  return raw ? ((JSON.parse(raw) as { '@graph': Record<string, unknown>[] })['@graph'] ?? []) : [];
};

describe.each(pages)('$route', ({ route, html }) => {
  it('has one h1, as the first heading, and never skips a level', () => {
    const list = headings(html);
    expect(list.filter((h) => h.level === 1)).toHaveLength(1);
    expect(list[0]?.level).toBe(1);
    for (let i = 1; i < list.length; i++) {
      const prev = list[i - 1];
      const next = list[i];
      if (!prev || !next) continue;
      expect(
        next.level - prev.level,
        `"${prev.text}" (h${prev.level}) then "${next.text}" (h${next.level})`,
      ).toBeLessThanOrEqual(1);
    }
  });

  it('links to files and anchors that exist, by site-relative path', () => {
    for (const { href } of anchors(html)) {
      expect(href.startsWith(SITE), `${href} should be site-relative`).toBe(false);
      if (href.startsWith('#')) {
        expect(ids(html), href).toContain(href.slice(1));
      } else if (href.startsWith('/')) {
        const file = fileFor(href);
        expect(file, href).toBeDefined();
        const fragment = href.split('#')[1];
        if (fragment && file?.endsWith('.html'))
          expect(ids(readFileSync(file, 'utf8')), href).toContain(fragment);
      }
    }
  });

  it('opens external links in the same tab, with rel="noopener" and never nofollow', () => {
    for (const link of anchors(html).filter((a) => /^https?:\/\//.test(a.href))) {
      expect(link.rel.split(/\s+/), link.href).toContain('noopener');
      expect(link.rel, link.href).not.toMatch(/nofollow/);
      expect(link.target, link.href).toBe(false);
    }
  });

  it('points og:image at an image that was built', () => {
    const image = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? '';
    expect(image.startsWith(`${SITE}/og/`), image).toBe(true);
    expect(existsSync(path.join(OUT, image.slice(SITE.length))), image).toBe(true);
  });

  it('never links to /e-invoicing, which redirects home', () => {
    expect(anchors(html).filter((a) => a.href.startsWith('/e-invoicing'))).toEqual([]);
  });

  it('adds a ref to every link into the app', () => {
    for (const { href } of anchors(html).filter((a) => a.href.startsWith(APP))) {
      if (new URL(href).pathname.startsWith('/legal/')) continue;
      expect(new URL(href).searchParams.get('ref'), href).toMatch(/^site-[a-z0-9-]+$/);
    }
  });

  it('parses its structured data', () => {
    expect(jsonLd(html).length).toBeGreaterThan(0);
    if (route !== '/404' && !html.includes('<meta name="robots" content="noindex"'))
      expect(html).toMatch(/<link rel="canonical" href="https:\/\/zyvenlabs\.com/);
  });
});

describe.each(articlePages)('article $route', ({ route, html }) => {
  const graph = jsonLd(html);
  const find = (type: string) => graph.find((node) => node['@type'] === type);
  const h1 = textOf(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? '');

  it('is titled "<title> — Zyven Labs", and the H1 is the title without the suffix', () => {
    const title = decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '');
    expect(title).toBe(`${decode(h1)}${SUFFIX}`);
  });

  it('names a person as the author and the organization as the publisher', () => {
    const article = find('Article') as {
      author: Record<string, string>;
      publisher: Record<string, string>;
    };
    expect(article.author).toEqual({
      '@type': 'Person',
      name: 'Artem Gazukin',
      url: `${SITE}/about`,
    });
    expect(article.publisher['@id']).toBe(`${SITE}/#organization`);
    expect(html).toContain('href="/about">Artem Gazukin</a>, founder of Zyven Labs');
  });

  it('has a breadcrumb, Home → Articles → topic, in the page and in the data', () => {
    const crumbs = (
      find('BreadcrumbList') as { itemListElement: { name: string; item?: string }[] }
    ).itemListElement;
    expect(crumbs.slice(0, 2).map((c) => c.item)).toEqual([`${SITE}/`, `${SITE}/articles`]);
    expect(crumbs[2]?.item).toMatch(/\/articles\/topic\/[a-z]+$/);
    expect(crumbs.at(-1)?.name).toBe(decode(h1));
    expect(html).toMatch(/<nav[^>]*aria-label="Breadcrumb"/);
  });

  it('marks up its FAQ, question for question, when it has one', () => {
    const faq = find('FAQPage') as { mainEntity: { name: string }[] } | undefined;
    const section = /<section[^>]*aria-labelledby="faq"[^>]*>([\s\S]*?)<\/section>/.exec(html)?.[1];
    expect(Boolean(faq)).toBe(Boolean(section));
    if (faq && section) {
      const questions = headings(section)
        .filter((h) => h.level === 3)
        .map((h) => decode(h.text));
      expect(faq.mainEntity.map((q) => q.name)).toEqual(questions);
    }
  });

  it('is in the sitemap and in the feed', () => {
    expect(readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8')).toContain(
      `<loc>${SITE}${route}</loc>`,
    );
    expect(readFileSync(path.join(OUT, 'articles/rss.xml'), 'utf8')).toContain(
      `<link>${SITE}${route}</link>`,
    );
  });
});

describe('titles and descriptions', () => {
  const indexable = pages.filter((p) => !/<meta name="robots" content="noindex"/.test(p.html));
  const title = (html: string) => decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '');
  const description = (html: string) =>
    decode(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '');

  it('are unique across every indexable page', () => {
    expect(new Set(indexable.map((p) => title(p.html))).size).toBe(indexable.length);
    expect(new Set(indexable.map((p) => description(p.html))).size).toBe(indexable.length);
  });
});

describe('sitemap.xml', () => {
  const xml = readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
  const entries = [...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)];

  it('lists only pages that were built, each with a date', () => {
    expect(entries.length).toBeGreaterThan(0);
    for (const [, loc = '', lastmod = ''] of entries) {
      expect(fileFor(loc.slice(SITE.length) || '/'), loc).toBeDefined();
      expect(lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('dates /articles with its newest article', () => {
    const dates = entries
      .filter(([, loc]) => /\/articles\/(?!topic\/)[^/]+$/.test(loc ?? ''))
      .map(([, , d]) => d ?? '');
    const index = entries.find(([, loc]) => loc === `${SITE}/articles`)?.[2];
    if (dates.length) expect(index).toBe(dates.sort().at(-1));
  });
});

describe('articles/rss.xml', () => {
  const xml = readFileSync(path.join(OUT, 'articles/rss.xml'), 'utf8');

  it('carries every article in full, with absolute links and no verify notes', () => {
    expect(xml.match(/<item>/g)?.length ?? 0).toBe(articlePages.length);
    expect(xml.match(/<content:encoded>/g)?.length ?? 0).toBe(articlePages.length);
    expect(xml).not.toMatch(/\b(href|src)="\/(?!\/)/);
    expect(xml).not.toContain('verify');
  });

  it('is announced on every page', () => {
    for (const { html } of pages)
      expect(html).toContain(
        '<link rel="alternate" type="application/rss+xml" title="Zyven Labs: articles" href="/articles/rss.xml">',
      );
  });
});

describe('lighthouserc.json', () => {
  const config = JSON.parse(readFileSync('lighthouserc.json', 'utf8')) as {
    ci: { collect: { url: string[] } };
  };

  it('checks pages that exist, the articles index and at least one article among them', () => {
    const urls = config.ci.collect.url.map((u) => new URL(u).pathname);
    for (const url of urls) expect(existsSync(path.join(OUT, url)), url).toBe(true);
    expect(urls).toContain('/articles.html');
    expect(urls.some((u) => /^\/articles\/[^/]+\.html$/.test(u))).toBe(true);
  });
});
