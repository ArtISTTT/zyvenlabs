import type { APIRoute } from 'astro';
import { ARTICLES_PATH, FEED_PATH } from '@/lib/articles';
import { rssFeed } from '@/lib/feed';
import { articles } from '@content/articles';
import { feed } from '@content/writing';

export const GET: APIRoute = () =>
  new Response(rssFeed(articles, { ...feed, path: ARTICLES_PATH, feedPath: FEED_PATH }), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
