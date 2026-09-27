import { topicsInUse } from './articles';
import { meta as about } from '@content/about';
import { articles } from '@content/articles';
import { cra } from '@content/cra';
import { eInvoicing } from '@content/e-invoicing';
import { meta as home } from '@content/home';
import type { PageMeta } from '@content/types';
import { meta as articlesIndex, topicMeta, topicOrder } from '@content/writing';

/** The top-level pages, each with an OG image of its own. The 404 page is deliberately not here. */
export const pages: PageMeta[] = [home, cra.meta, eInvoicing.meta, articlesIndex, about];

/** The topic pages that are built: one per topic some published article carries. */
export const topicPages = topicsInUse(articles, topicOrder).map((topic) => ({
  topic,
  meta: topicMeta(topic),
}));

/** Everything in sitemap.xml, in this order. An article's lastmod is `updated ?? published`. */
export const sitemapPages: PageMeta[] = [
  ...pages,
  ...topicPages.map((t) => t.meta),
  ...articles.map((a) => a.meta),
];
