import { describe, expect, it } from 'vitest';
import { meta as aboutMeta } from './about';
import { cra } from './cra';
import { meta as homeMeta } from './home';
import { meta as notFoundMeta } from './not-found';
import { meta as partnersMeta, revenueSharePercent } from './partners';
import { meta as pricingMeta, plans } from './pricing';
import { meta as sbomMeta } from './sbom-check';
import { meta as securityMeta } from './security';
import { meta as articlesMeta, topicMeta, topicOrder } from './writing';

// Articles have their own limits and checks, in articles/articles.test.ts.
const pages = [
  homeMeta,
  pricingMeta,
  sbomMeta,
  partnersMeta,
  securityMeta,
  cra.meta,
  articlesMeta,
  ...topicOrder.map(topicMeta),
  aboutMeta,
  notFoundMeta,
];

describe('page metadata', () => {
  it.each(pages)('$path has a title under 65 characters', (meta) => {
    expect(meta.title.length).toBeLessThan(65);
  });

  it.each(pages)('$path has a description under 155 characters', (meta) => {
    expect(meta.description.length).toBeLessThan(155);
  });

  it('gives every page its own title and description', () => {
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
  });
});

describe('pricing', () => {
  // cralabs/docs/stripe-catalog.md, checked 1 October 2026.
  it('matches the Stripe catalog', () => {
    expect(
      plans.map((p) => [p.name, p.monthly, p.yearly, p.products, p.findings, p.seats]),
    ).toEqual([
      ['Starter', 149, 1490, 1, 2000, 1],
      ['Growth', 449, 4490, 5, 15000, 5],
      ['Scale', 1190, 11900, 20, 60000, null],
    ]);
  });

  it('makes a year cost ten months', () => {
    for (const plan of plans) expect(plan.yearly).toBe(plan.monthly * 10);
  });

  it('states the partner share the page promises', () => {
    expect(partnersMeta.description).toContain(`${revenueSharePercent}%`);
  });
});

describe('the CRA page', () => {
  it('has unique section ids', () => {
    const ids = cra.sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
