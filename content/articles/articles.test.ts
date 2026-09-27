import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { countWords, readingTexts, wordCount } from '@/lib/articles';
import { pages } from '@/lib/pages';
import type { Article } from '../types';
import { topicOrder } from '../writing';
import { allArticles, articles } from './index';

const folder = fileURLToPath(new URL('.', import.meta.url));
const modules = readdirSync(folder)
  .filter((f) => f.endsWith('.ts') && f !== 'index.ts' && !f.endsWith('.test.ts'))
  .map((f) => f.slice(0, -'.ts'.length))
  .sort();

/** Ids the article layout uses itself, so a section may not take them. */
const RESERVED_IDS = ['faq', 'sources', 'related', 'further-reading', 'main', 'contact'];

/** Every link in the article's text, in reading order, with the word it starts at. */
function links(article: Article) {
  const found: { text: string; href: string; at: number }[] = [];
  let before = 0;
  for (const text of readingTexts(article)) {
    for (const m of text.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g))
      found.push({
        text: m[1] ?? '',
        href: m[2] ?? '',
        at: before + countWords(text.slice(0, m.index)),
      });
    before += countWords(text);
  }
  return found;
}

const routeOf = (href: string) => href.split('#')[0] || '/';
const publishedRoutes = new Set([...pages.map((p) => p.path), ...articles.map((a) => a.meta.path)]);
const knownRoutes = new Set([...publishedRoutes, ...allArticles.map((a) => a.meta.path)]);

describe('the articles folder', () => {
  it('lists every module in index.ts, and nothing else', () => {
    expect(allArticles.map((a) => a.slug).sort()).toEqual(modules);
  });

  it.each(modules)('%s.ts exports an article whose slug is its file name', async (name) => {
    const module = (await import(`./${name}.ts`)) as { article: Article };
    expect(module.article.slug).toBe(name);
  });

  it('sorts newest first', () => {
    const dates = allArticles.map((a) => a.published);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('gives no two articles the same title or slug', () => {
    expect(new Set(allArticles.map((a) => a.meta.title)).size).toBe(allArticles.length);
    expect(new Set(allArticles.map((a) => a.slug)).size).toBe(allArticles.length);
  });
});

describe.each(allArticles)('$slug', (article) => {
  it('lives at /articles/<slug>, a slug no other route needs', () => {
    expect(article.meta.path).toBe(`/articles/${article.slug}`);
    expect(article.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(['topic', 'rss']).not.toContain(article.slug);
  });

  it('has a title of 60 characters at most, and it is the H1', () => {
    expect(article.meta.title.length).toBeLessThanOrEqual(60);
    expect(article.h1).toBe(article.meta.title);
  });

  it('has a description of 155 characters at most', () => {
    expect(article.meta.description.length).toBeLessThanOrEqual(155);
  });

  it('cites at least one source', () => {
    expect(article.sources.length).toBeGreaterThan(0);
  });

  it('states a reading time within a minute of words / 220', () => {
    const exact = wordCount(article) / 220;
    expect(
      Math.abs(article.readingMinutes - exact),
      `${wordCount(article)} words`,
    ).toBeLessThanOrEqual(1);
  });

  it('carries one to three distinct topics from the fixed list', () => {
    expect(article.topics.length).toBeGreaterThanOrEqual(1);
    expect(article.topics.length).toBeLessThanOrEqual(3);
    expect(new Set(article.topics).size).toBe(article.topics.length);
    for (const topic of article.topics) expect(topicOrder).toContain(topic);
  });

  it('takes its lastmod from `updated`, or else from `published`', () => {
    expect(article.meta.lastModified).toBe(article.updated ?? article.published);
    if (article.updated) expect(article.updated > article.published).toBe(true);
  });

  it('has unique section ids that the layout does not use itself', () => {
    const ids = article.sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(RESERVED_IDS).not.toContain(id);
  });

  it('names two related links, chosen by hand, that lead somewhere that exists', () => {
    expect(article.related).toHaveLength(2);
    const routes = article.draft ? knownRoutes : publishedRoutes;
    for (const link of article.related) expect(routes, link.href).toContain(routeOf(link.href));
  });

  it('links only to pages that exist, and a published article never to a draft', () => {
    const routes = article.draft ? knownRoutes : publishedRoutes;
    const files = new Set((article.files ?? []).map((f) => `${article.meta.path}/${f.name}`));
    for (const { href } of links(article).filter((l) => l.href.startsWith('/')))
      expect(routes.has(routeOf(href)) || files.has(href), href).toBe(true);
  });

  it('links to /cra once, on "Cyber Resilience Act", in the first third', () => {
    const toCra = links(article).filter((l) => /^\/cra(#.*)?$/.test(l.href));
    expect(toCra).toHaveLength(1);
    expect(toCra[0]?.text).toBe('Cyber Resilience Act');
    expect(toCra[0]?.at ?? Infinity).toBeLessThan(wordCount(article) / 3);
  });

  it('links to the official text of the regulation from the body', () => {
    expect(links(article).some((l) => l.href.startsWith('https://eur-lex.europa.eu/'))).toBe(true);
  });

  it('ends a how-to with "What you have now"', () => {
    if (article.kind === 'howto')
      expect(article.sections.at(-1)?.heading).toBe('What you have now');
  });

  it('offers files with clean names, and every table a file asks for exists', () => {
    const files = article.files ?? [];
    expect(new Set(files.map((f) => f.name)).size).toBe(files.length);
    const tables = article.sections.flatMap((s) =>
      s.blocks.flatMap((b) => (b.type === 'table' ? [b.id] : [])),
    );
    for (const file of files) {
      expect(file.name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*\.(csv|txt|json)$/);
      if ('table' in file) expect(tables).toContain(file.table);
    }
  });

  it('points a canonical override somewhere else, over https', () => {
    if (article.canonical) {
      expect(article.canonical).toMatch(/^https:\/\//);
      expect(article.canonical).not.toMatch(/zyvenlabs\.com/);
    }
  });

  it('keeps table rows as wide as the head', () => {
    for (const section of article.sections)
      for (const block of section.blocks)
        if (block.type === 'table')
          for (const row of block.rows) expect(row).toHaveLength(block.head.length);
  });
});
