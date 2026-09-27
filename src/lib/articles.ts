/**
 * Pure helpers for the articles section. Lists of articles come in as arguments, so everything
 * here can be tested with made-up articles.
 */
import { tableCsv } from './blocks';
import { plain } from './rich';
import type { Article, ArticleFile, ISODate, Longform, Topic } from '@content/types';

export const ARTICLES_PATH = '/articles';
export const FEED_PATH = '/articles/rss.xml';
export const articlePath = (slug: string) => `${ARTICLES_PATH}/${slug}`;
export const topicPath = (topic: Topic) => `${ARTICLES_PATH}/topic/${topic}`;
export const filePath = (article: Article, name: string) => `${articlePath(article.slug)}/${name}`;

export const lastModifiedOf = (article: Article): ISODate => article.updated ?? article.published;

/** Newest first. Ties go to the later update, then to the title, so the order is stable. */
export const byNewest = (a: Article, b: Article) =>
  b.published.localeCompare(a.published) ||
  lastModifiedOf(b).localeCompare(lastModifiedOf(a)) ||
  a.meta.title.localeCompare(b.meta.title);

/**
 * Everything a reader reads, in reading order: the lead, the short version, headings, prose,
 * lists, tables, entries, captions and the FAQ. Code and command output are left out (nobody reads a hash at 220 words a
 * minute), and so are the sources.
 */
export function readingTexts(page: Longform & Partial<Pick<Article, 'faq' | 'summary'>>): string[] {
  const out: string[] = [page.lead, ...(page.summary ?? [])];
  for (const section of page.sections) {
    out.push(section.heading);
    for (const block of section.blocks) {
      if (block.type === 'p' || block.type === 'h3') out.push(block.text);
      else if (block.type === 'ul' || block.type === 'ol') out.push(...block.items);
      else if (block.type === 'dl') block.items.forEach((i) => out.push(i.term, i.detail));
      else if (block.type === 'myth') out.push(block.claim, block.answer);
      else if (block.type === 'figure') out.push(block.caption);
      else if (block.type === 'table') out.push(block.caption, ...block.head, ...block.rows.flat());
      else if (block.type === 'entry')
        out.push(block.name, block.claim, ...block.fields.flatMap((f) => [f.term, f.detail]));
    }
  }
  for (const { q, a } of page.faq ?? []) out.push(q, a);
  return out;
}

export const countWords = (text: string) => plain(text).split(/\s+/).filter(Boolean).length;

export const wordCount = (article: Article) =>
  readingTexts(article).reduce((sum, text) => sum + countWords(text), 0);

/** 220 words a minute, rounded, never zero. */
export const readingMinutesFor = (words: number) => Math.max(1, Math.round(words / 220));

/** Topics that at least one of these articles carries, in the order of `all`. */
export const topicsInUse = (articles: Article[], all: readonly Topic[]) =>
  all.filter((topic) => articles.some((a) => a.topics.includes(topic)));

export const withTopic = (articles: Article[], topic: Topic) =>
  articles.filter((a) => a.topics.includes(topic));

/** The "Further reading" list for a pillar page: nothing until at least two articles qualify. */
export function furtherReading(page: Longform, articles: Article[]): Article[] {
  const topics = page.furtherReading ?? [];
  const found = articles.filter((a) => a.topics.some((t) => topics.includes(t)));
  return found.length >= 2 ? [...found].sort(byNewest) : [];
}

export const fileType = (name: string) =>
  name.endsWith('.csv')
    ? 'text/csv; charset=utf-8'
    : name.endsWith('.json')
      ? 'application/json; charset=utf-8'
      : 'text/plain; charset=utf-8';

export function fileBody(article: Article, file: ArticleFile): string {
  if ('body' in file) return file.body;
  for (const section of article.sections)
    for (const block of section.blocks)
      if (block.type === 'table' && block.id === file.table) return tableCsv(block);
  throw new Error(
    `${article.slug}: ${file.name} asks for table "${file.table}", which is not there`,
  );
}
