import { describe, expect, it } from 'vitest';
import { meta as aboutMeta } from './about';
import { cra } from './cra';
import { eInvoicing } from './e-invoicing';
import { meta as homeMeta } from './home';
import { meta as notFoundMeta } from './not-found';
import { results } from './scope';
import { events, lanes, range } from './timeline';
import { meta as articlesMeta, topicMeta, topicOrder } from './writing';

// Articles have their own limits and checks, in articles/articles.test.ts.
const pages = [
  homeMeta,
  cra.meta,
  eInvoicing.meta,
  articlesMeta,
  ...topicOrder.map(topicMeta),
  aboutMeta,
  notFoundMeta,
];

describe('page metadata', () => {
  it.each(pages)('$path has a title under 60 characters', (meta) => {
    expect(meta.title.length).toBeLessThan(60);
  });

  it.each(pages)('$path has a description under 155 characters', (meta) => {
    expect(meta.description.length).toBeLessThan(155);
  });

  it('gives every page its own title and description', () => {
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
  });
});

describe('in-scope check', () => {
  it('writes out all eight combinations, each with its own text', () => {
    const keys = ['000', '100', '010', '001', '110', '101', '011', '111'];
    expect(Object.keys(results).sort()).toEqual([...keys].sort());
    expect(new Set(Object.values(results).map((r) => r.text)).size).toBe(8);
  });
});

describe('timeline events', () => {
  it('all fall inside the range and on a known lane', () => {
    const ids = lanes.map((lane) => lane.id as string);
    for (const event of events) {
      expect(event.date >= range.start && event.date <= range.end, event.label).toBe(true);
      expect(ids, event.label).toContain(event.lane);
    }
  });
});

describe('long-form pages', () => {
  it.each([cra, eInvoicing])('$meta.path asks exactly three questions', (page) => {
    expect(page.questions?.items).toHaveLength(3);
  });

  it.each([cra, eInvoicing])('$meta.path has unique section ids', (page) => {
    const ids = page.sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
