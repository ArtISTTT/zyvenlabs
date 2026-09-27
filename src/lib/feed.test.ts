import { describe, expect, it } from 'vitest';
import { forFeed, rfc822, rssFeed } from './feed';
import type { Article } from '@content/types';

const article: Article = {
  slug: 'x',
  kind: 'guide',
  topics: ['vex', 'cra'],
  readingMinutes: 1,
  meta: {
    path: '/articles/x',
    title: 'X & Y',
    description: 'About <x>.',
    ogTitle: 'X',
    lastModified: '2026-09-27',
  },
  published: '2026-09-27',
  h1: 'X & Y',
  lead: 'See [the pillar](/cra).{verify: Art. 14}',
  sections: [{ id: 's', heading: 'H', blocks: [{ type: 'code', code: 'echo "]]>"' }] }],
  sources: [{ label: 'CSAF 2.0', publisher: 'OASIS', url: 'https://docs.oasis-open.org/' }],
  related: [],
};

describe('feed', () => {
  it('dates items in RFC 822', () => {
    expect(rfc822('2026-09-27')).toBe('Sun, 27 Sep 2026 00:00:00 GMT');
  });

  it('makes site links absolute and drops verify notes', () => {
    expect(forFeed('<a href="/cra">x</a><!-- verify: y --><a href="//cdn">z</a>')).toBe(
      '<a href="https://zyvenlabs.com/cra">x</a><a href="//cdn">z</a>',
    );
  });

  it('carries the full text, escaped where it must be', () => {
    const xml = rssFeed([article], {
      title: 'T',
      description: 'D',
      path: '/articles',
      feedPath: '/articles/rss.xml',
    });
    expect(xml).toContain('<title>X &amp; Y</title>');
    expect(xml).toContain('<description>About &lt;x&gt;.</description>');
    expect(xml).toContain('<category>VEX</category>');
    expect(xml).toContain('href="https://zyvenlabs.com/cra"');
    expect(xml).not.toContain('verify');
    // Text is escaped before it goes into CDATA, so only the section's own end reads "]]>".
    expect(xml).toContain('echo &quot;]]&gt;&quot;');
    expect(xml.match(/]]>/g)).toHaveLength(1);
    expect(xml.match(/<content:encoded>/g)).toHaveLength(1);
  });
});
