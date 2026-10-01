import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as about from './about';
import * as appModule from './app';
import { allArticles } from './articles';
import { cra } from './cra';
import * as demo from './demo';
import * as features from './features';
import * as home from './home';
import * as notFound from './not-found';
import * as partners from './partners';
import * as pricing from './pricing';
import * as sbomCheck from './sbom-check';
import * as security from './security';
import * as siteModule from './site';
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
  demo,
  features,
  home,
  notFound,
  partners,
  pricing,
  sbomCheck,
  security,
  siteModule,
  writing,
]);

// The honesty rules (PROMPT-05, section 1): we have no customer logos, testimonials or accuracy
// figures yet, so the site never implies them. The site sells the product now, so it may name it.
const banned: [string, RegExp][] = [
  ['"trusted by"', /trusted by/i],
  ['testimonials or customer quotes', /testimonial|our customers say|customers love/i],
  [
    'an accuracy percentage',
    /\d+(\.\d+)?\s*%\s*(accura|precis|correct|of (cases|findings|decisions))|accuracy of \d/i,
  ],
  ['the framework', /built with|astro/i],
  ['e-invoicing, which the site no longer covers', /e-invoic|xrechnung|peppol|factur-x/i],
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

  it('keeps every feature that has not shipped marked as in development', () => {
    // Features the portal does not have yet (checked 1 October 2026). Flip a line when it ships.
    const notShipped = ['csaf', 'quality', 'trust'];
    for (const id of notShipped)
      expect(features.included.find((f) => f.id === id)?.status, id).toBe('dev');
  });
});

/** Source files that render pages: everything under src/ except tests. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sources(full);
    return /\.(astro|ts)$/.test(name) && !name.endsWith('.test.ts') ? [full] : [];
  });
}

describe('links into the app', () => {
  const origin = appModule.app.origin;

  it('are written down only in content/app.ts', () => {
    const files = [...sources('src'), ...sources('content')].filter(
      (f) => !f.endsWith(path.join('content', 'app.ts')),
    );
    const offenders = files.filter((f) => readFileSync(f, 'utf8').includes(origin));
    expect(offenders).toEqual([]);
  });

  it('carry a ref naming the place on the site', () => {
    expect(appModule.appLink(appModule.app.register, 'hero')).toBe(
      `${appModule.app.register}?ref=site-hero`,
    );
  });
});

describe('the In development chip', () => {
  // Every component that renders a 'dev' feature or a `dev` field must render the chip with it.
  const renderers = ['src/components/FeatureGrid.astro', 'src/pages/index.astro'];

  it.each(renderers)('%s renders DevChip next to what has not shipped', (file) => {
    const source = readFileSync(file, 'utf8');
    expect(source).toContain('<DevChip />');
  });
});
