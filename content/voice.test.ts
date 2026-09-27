import { describe, expect, it } from 'vitest';
import * as about from './about';
import { allArticles } from './articles';
import { cra } from './cra';
import { eInvoicing } from './e-invoicing';
import * as home from './home';
import * as notFound from './not-found';
import * as scope from './scope';
import * as siteModule from './site';
import * as timeline from './timeline';
import * as writing from './writing';

/** Every string anywhere inside a content module, however deeply nested. */
function strings(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') found.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, found));
  else if (value && typeof value === 'object')
    Object.values(value).forEach((v) => strings(v, found));
  return found;
}

// Drafts included: a draft keeps to the rules while it waits.
const all = strings([
  about,
  allArticles,
  cra,
  eInvoicing,
  home,
  notFound,
  scope,
  siteModule,
  timeline,
  writing,
]);

// The rule is "don't count, don't fabricate": the site speaks as a company with a founder,
// never states a headcount, and never mentions the framework or a version.
const banned: [string, RegExp][] = [
  ['a headcount of engineers', /\b(two|2|both)\s+(full-stack\s+)?engineers\b/i],
  ['"a second engineer"', /second engineer/i],
  ['"small team" or "just us"', /small team|just us/i],
  ['not having a product', /shipped product|(don.t|do not) have a[^.]*product|no product/i],
  ['the framework', /built with|astro/i],
  // Stage 1 (PROMPT-04): the site does not describe the product yet. Remove this at Stage 2.
  ['the product by name', /zyven watch/i],
];

// Our words only: a source quoted in “curly quotes” keeps its own.
const ours = all.map((s) => s.replace(/“[^”]*”/g, '“…”'));
const marketing =
  /\b(seamless|cutting-edge|empower|streamline|leverag|revolutioni[sz]|game-chang|best-in-class|excited to)/i;

describe('voice', () => {
  it.each(banned)('never mentions %s', (_name, pattern) => {
    expect(all.filter((s) => pattern.test(s))).toEqual([]);
  });

  it('uses no marketing adjectives of its own', () => {
    expect(ours.filter((s) => marketing.test(s))).toEqual([]);
  });

  it('names the founder first in the company facts, with no team row', () => {
    const terms = about.about.company.facts.map((fact) => fact.term);
    expect(terms[0]).toBe('Founder');
    expect(terms).not.toContain('Team');
    expect(terms.filter((t) => t === 'Founder')).toHaveLength(1);
  });
});
