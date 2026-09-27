import { describe, expect, it } from 'vitest';
import {
  byNewest,
  countWords,
  fileBody,
  furtherReading,
  readingMinutesFor,
  topicsInUse,
  wordCount,
} from './articles';
import type { Article, Longform } from '@content/types';

const make = (over: Partial<Article>): Article => ({
  slug: 'x',
  kind: 'guide',
  topics: ['vex'],
  readingMinutes: 1,
  meta: {
    path: '/articles/x',
    title: 'X',
    description: 'd',
    ogTitle: 'X',
    lastModified: '2026-09-01',
  },
  published: '2026-09-01',
  h1: 'X',
  lead: 'One two three.',
  sections: [],
  sources: [],
  related: [],
  ...over,
});

const pillar = (topics?: Article['topics']): Longform => ({
  meta: { path: '/p', title: 'P', description: 'd', ogTitle: 'P', lastModified: '2026-09-01' },
  published: '2026-09-01',
  h1: 'P',
  lead: '',
  sections: [],
  sources: [],
  related: [],
  ...(topics ? { furtherReading: topics } : {}),
});

describe('word count', () => {
  it('counts what a reader sees, not the markup', () => {
    expect(countWords('See [the CRA page](/cra).{verify: Art. 14}')).toBe(4);
  });

  it('leaves code and command output out', () => {
    const article = make({
      lead: 'Four words right here.',
      sections: [
        {
          id: 's',
          heading: 'Two words',
          blocks: [
            { type: 'p', text: 'Three more words.' },
            { type: 'code', code: 'west spdx -d build --analyze-includes' },
            { type: 'output', code: 'a b c d e f g' },
            { type: 'table', id: 't', caption: 'One', head: ['A', 'B'], rows: [['c', 'd']] },
          ],
        },
      ],
      faq: [{ q: 'Is it?', a: 'It is.' }],
    });
    expect(wordCount(article)).toBe(4 + 2 + 3 + 5 + 2 + 2);
  });

  it('turns words into minutes at 220 a minute, never zero', () => {
    expect(readingMinutesFor(0)).toBe(1);
    expect(readingMinutesFor(1100)).toBe(5);
    expect(readingMinutesFor(2420)).toBe(11);
  });
});

describe('further reading', () => {
  const a = make({ slug: 'a', topics: ['vex'], published: '2026-09-01' });
  const b = make({ slug: 'b', topics: ['cra'], published: '2026-09-08' });
  const c = make({ slug: 'c', topics: ['data'], published: '2026-09-15' });

  it('stays empty until two articles qualify', () => {
    expect(furtherReading(pillar(['vex', 'cra']), [a, c])).toEqual([]);
  });

  it('lists every qualifying article, newest first, once two do', () => {
    expect(furtherReading(pillar(['vex', 'cra']), [a, b, c]).map((x) => x.slug)).toEqual([
      'b',
      'a',
    ]);
  });

  it('lists nothing for a page that asks for no topics', () => {
    expect(furtherReading(pillar(), [a, b, c])).toEqual([]);
  });
});

describe('topics in use', () => {
  it('keeps the fixed order and drops topics no article carries', () => {
    const list = [make({ topics: ['vex', 'cra'] }), make({ topics: ['embedded'] })];
    expect(topicsInUse(list, ['cra', 'sbom', 'vex', 'embedded'])).toEqual([
      'cra',
      'vex',
      'embedded',
    ]);
  });
});

describe('sorting', () => {
  it('puts the newest first', () => {
    const list = [
      make({ slug: 'old', published: '2026-01-01' }),
      make({ slug: 'new', published: '2026-02-01' }),
    ];
    expect([...list].sort(byNewest).map((a) => a.slug)).toEqual(['new', 'old']);
  });
});

describe('files', () => {
  const article = make({
    sections: [
      {
        id: 's',
        heading: 'h',
        blocks: [
          { type: 'table', id: 'decision', caption: 'c', head: ['Q', 'A'], rows: [['one', 'two']] },
        ],
      },
    ],
  });

  it('renders a table file from the table on the page', () => {
    expect(fileBody(article, { name: 'd.csv', table: 'decision' })).toBe('Q,A\r\none,two\r\n');
  });

  it('serves a literal file as written', () => {
    expect(fileBody(article, { name: 'x.txt', body: 'hello\n' })).toBe('hello\n');
  });

  it('fails the build when a file asks for a table that is not there', () => {
    expect(() => fileBody(article, { name: 'd.csv', table: 'missing' })).toThrow(/missing/);
  });
});
