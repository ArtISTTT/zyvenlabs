import { topicsInUse } from './articles';
import { meta as about } from '@content/about';
import { app } from '@content/app';
import { articles } from '@content/articles';
import { cra } from '@content/cra';
import { meta as home } from '@content/home';
import { meta as partners } from '@content/partners';
import { meta as pricing } from '@content/pricing';
import { meta as sbomCheck } from '@content/sbom-check';
import { meta as security } from '@content/security';
import type { PageMeta } from '@content/types';
import { meta as articlesIndex, topicMeta, topicOrder } from '@content/writing';

/**
 * The top-level pages, each with an OG image of its own. The 404 page is deliberately not here.
 * /sbom-check gets an image either way, but joins the sitemap only once the check is live.
 */
export const pages: PageMeta[] = [
  home,
  pricing,
  sbomCheck,
  partners,
  security,
  cra.meta,
  articlesIndex,
  about,
];

/** The topic pages that are built: one per topic some published article carries. */
export const topicPages = topicsInUse(articles, topicOrder).map((topic) => ({
  topic,
  meta: topicMeta(topic),
}));

/** Everything in sitemap.xml, in this order. An article's lastmod is `updated ?? published`. */
export const sitemapPages: PageMeta[] = [
  ...pages.filter((page) => page !== sbomCheck || app.sbomCheckEnabled),
  ...topicPages.map((t) => t.meta),
  ...articles.map((a) => a.meta),
];
