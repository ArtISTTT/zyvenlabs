import type { APIRoute, GetStaticPaths } from 'astro';
import { ogImage } from '@/lib/og';
import { pages } from '@/lib/pages';
import { pngResponse } from '@/lib/png';
import { slugOf } from '@/lib/seo';
import type { PageMeta } from '@content/types';

export const getStaticPaths: GetStaticPaths = () =>
  pages.map((page) => ({ params: { slug: slugOf(page) }, props: { page } }));

export const GET: APIRoute = async ({ props }) => {
  const { page } = props as { page: PageMeta };
  return pngResponse(await ogImage(page.ogTitle));
};
