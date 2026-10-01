import { plain } from './rich';
import { app } from '@content/app';
import { currency, plans } from '@content/pricing';
import { product, site } from '@content/site';
import type { ISODate, PageMeta, Rich } from '@content/types';

const ORG_ID = `${site.url}/#organization`;
const SITE_ID = `${site.url}/#website`;

export const absoluteUrl = (path: string) => new URL(path, site.url).href;

export const canonicalUrl = (meta: PageMeta) => absoluteUrl(meta.path === '/' ? '/' : meta.path);

/**
 * "/" becomes "home", "/pricing" becomes "pricing", "/articles/x" becomes "articles/x".
 * Used for OG image file names.
 */
export const slugOf = (meta: PageMeta) => (meta.path === '/' ? 'home' : meta.path.slice(1));

export function organization() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    logo: absoluteUrl('/logo.png'),
    email: site.email,
    founder: { '@type': 'Person', name: site.founder },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'business inquiries',
      email: site.email,
      availableLanguage: [site.languages],
    },
  };
}

export function website() {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    name: site.name,
    url: site.url,
    inLanguage: 'en',
    publisher: { '@id': ORG_ID },
  };
}

/** Zyven Watch, with one offer per plan (monthly price, VAT excluded). */
export function softwareApplication() {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${site.url}/#product`,
    name: product.name,
    applicationCategory: 'SecurityApplication',
    operatingSystem: 'Web',
    url: site.url,
    installUrl: app.register,
    publisher: { '@id': ORG_ID },
    offers: plans.map((plan) => ({
      '@type': 'Offer',
      name: `${product.name} ${plan.name}`,
      price: plan.monthly.toFixed(2),
      priceCurrency: currency,
      url: absoluteUrl('/pricing'),
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: plan.monthly.toFixed(2),
        priceCurrency: currency,
        unitCode: 'MON',
        valueAddedTaxIncluded: false,
      },
    })),
  };
}

/** The founder, as the named author of an article. Search engines weigh a named author. */
export function founder() {
  return { '@type': 'Person', name: site.founder, url: absoluteUrl('/about') };
}

interface ArticleOptions {
  /** A Person node. Without one, the organization is the author, as on the pillar pages. */
  author?: object;
  keywords?: string[];
  wordCount?: number;
}

export function article(
  meta: PageMeta,
  headline: string,
  published: ISODate,
  { author = { '@id': ORG_ID }, keywords, wordCount }: ArticleOptions = {},
) {
  return {
    '@type': 'Article',
    '@id': `${canonicalUrl(meta)}#article`,
    headline,
    description: meta.description,
    image: absoluteUrl(`/og/${slugOf(meta)}.png`),
    datePublished: published,
    dateModified: meta.lastModified,
    inLanguage: 'en',
    mainEntityOfPage: canonicalUrl(meta),
    author,
    publisher: { '@id': ORG_ID },
    isPartOf: { '@id': SITE_ID },
    ...(keywords?.length ? { keywords: keywords.join(', ') } : {}),
    ...(wordCount ? { wordCount } : {}),
  };
}

/** The last crumb may have no path: it is the page itself, and Google takes the page's URL. */
export function breadcrumbList(crumbs: { name: string; path?: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      ...(crumb.path ? { item: absoluteUrl(crumb.path) } : {}),
    })),
  };
}

/** The answers are the visible answers, as plain text. */
export function faqPage(meta: PageMeta, faq: { q: string; a: Rich }[]) {
  return {
    '@type': 'FAQPage',
    '@id': `${canonicalUrl(meta)}#faq`,
    mainEntity: faq.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: plain(a) },
    })),
  };
}

export function graph(...nodes: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

/** JSON that is safe to place inside a <script> element. */
export const serializeJsonLd = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
