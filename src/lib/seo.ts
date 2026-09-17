import { site } from '@content/site';
import type { ISODate, PageMeta } from '@content/types';

const ORG_ID = `${site.url}/#organization`;
const SITE_ID = `${site.url}/#website`;

export const absoluteUrl = (path: string) => new URL(path, site.url).href;

export const canonicalUrl = (meta: PageMeta) => absoluteUrl(meta.path === '/' ? '/' : meta.path);

/** "/" becomes "home", "/e-invoicing" becomes "e-invoicing". Used for OG image file names. */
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

export function article(meta: PageMeta, headline: string, published: ISODate) {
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
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    isPartOf: { '@id': SITE_ID },
  };
}

export function graph(...nodes: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

/** JSON that is safe to place inside a <script> element. */
export const serializeJsonLd = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
