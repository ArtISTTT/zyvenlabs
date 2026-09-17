import { describe, expect, it } from 'vitest';
import * as about from './about';
import { cra } from './cra';
import { eInvoicing } from './e-invoicing';
import * as home from './home';
import * as notFound from './not-found';
import * as scope from './scope';
import * as siteModule from './site';
import * as timeline from './timeline';

/** Every string anywhere inside a content module, however deeply nested. */
function strings(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') found.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, found));
  else if (value && typeof value === 'object')
    Object.values(value).forEach((v) => strings(v, found));
  return found;
}

const all = strings([about, cra, eInvoicing, home, notFound, scope, siteModule, timeline]);

// The rule is "don't count, don't fabricate": the site speaks as a company with a founder,
// never states a headcount, and never mentions the framework or a version.
const banned: [string, RegExp][] = [
  ['a headcount of engineers', /\b(two|2|both)\s+(full-stack\s+)?engineers\b/i],
  ['"a second engineer"', /second engineer/i],
  ['"small team" or "just us"', /small team|just us/i],
  ['not having a product', /shipped product|(don.t|do not) have a[^.]*product|no product/i],
  ['the framework', /built with|astro/i],
];

describe('voice', () => {
  it.each(banned)('never mentions %s', (_name, pattern) => {
    expect(all.filter((s) => pattern.test(s))).toEqual([]);
  });

  it('names the founder first in the company facts, with no team row', () => {
    const terms = about.about.company.facts.map((fact) => fact.term);
    expect(terms[0]).toBe('Founder');
    expect(terms).not.toContain('Team');
    expect(terms.filter((t) => t === 'Founder')).toHaveLength(1);
  });
});
