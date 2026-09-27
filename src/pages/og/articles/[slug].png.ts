import type { APIRoute, GetStaticPaths } from 'astro';
import { ogImage } from '@/lib/og';
import { pngResponse } from '@/lib/png';
import { articles } from '@content/articles';
import type { Article } from '@content/types';
import { topics } from '@content/writing';

// The large line is the article's ogTitle, the small line its topic labels.
export const getStaticPaths: GetStaticPaths = () =>
  articles.map((article) => ({ params: { slug: article.slug }, props: { article } }));

export const GET: APIRoute = async ({ props }) => {
  const { article } = props as { article: Article };
  const labels = article.topics.map((t) => topics[t].label).join(' · ');
  return pngResponse(await ogImage(article.meta.ogTitle, labels));
};
