import type { APIRoute, GetStaticPaths } from 'astro';
import { fileBody, fileType } from '@/lib/articles';
import { articles } from '@content/articles';
import type { Article, ArticleFile } from '@content/types';

// The downloadable artifacts: /articles/<slug>/<name>. Tables come out as CSV from the same data
// the page renders, so the two cannot disagree.
export const getStaticPaths: GetStaticPaths = () =>
  articles.flatMap((article) =>
    (article.files ?? []).map((file) => ({
      params: { slug: article.slug, file: file.name },
      props: { article, file },
    })),
  );

export const GET: APIRoute = ({ props }) => {
  const { article, file } = props as { article: Article; file: ArticleFile };
  return new Response(fileBody(article, file), {
    headers: { 'Content-Type': fileType(file.name) },
  });
};
