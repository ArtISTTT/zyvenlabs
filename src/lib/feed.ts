/**
 * The RSS 2.0 feed for /articles/rss.xml: every article in full (content:encoded), made from the
 * same block HTML as the page.
 */
import { lastModifiedOf } from './articles';
import { blockHtml } from './blocks';
import { escapeHtml, rich } from './rich';
import { absoluteUrl } from './seo';
import { site } from '@content/site';
import type { Article, ISODate } from '@content/types';
import { articlePage, topics } from '@content/writing';

/** RFC 822, as RSS 2.0 wants it. Articles carry a date, not a time: midnight UTC. */
export const rfc822 = (iso: ISODate) => new Date(`${iso}T00:00:00Z`).toUTCString();

const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;

/**
 * A feed reader has no page to resolve a relative link against, and its reader has no use for
 * our verify notes: links become absolute and the notes go.
 */
export const forFeed = (html: string) =>
  html.replace(/<!--[\s\S]*?-->/g, '').replace(/\b(href|src)="\/(?!\/)/g, `$1="${site.url}/`);

export function articleHtml(article: Article): string {
  const parts = [`<p>${rich(article.lead)}</p>`];
  for (const section of article.sections) {
    parts.push(`<h2>${rich(section.heading)}</h2>`);
    for (const block of section.blocks)
      parts.push(
        block.type === 'figure' ? `<p><em>${rich(block.caption)}</em></p>` : blockHtml(block),
      );
  }
  if (article.faq?.length) {
    parts.push(`<h2>${articlePage.faq}</h2>`);
    for (const { q, a } of article.faq) parts.push(`<h3>${rich(q)}</h3>`, `<p>${rich(a)}</p>`);
  }
  parts.push(
    `<h2>${articlePage.sources}</h2>`,
    `<ul>${article.sources
      .map(
        (s) =>
          `<li><a href="${escapeHtml(s.url)}">${rich(s.label)}</a>, ${escapeHtml(s.publisher)}</li>`,
      )
      .join('')}</ul>`,
    `<p>${rich(articlePage.author)}</p>`,
  );
  return forFeed(parts.join('\n'));
}

export function rssFeed(
  articles: Article[],
  channel: { title: string; description: string; path: string; feedPath: string },
): string {
  const latest = articles.map(lastModifiedOf).sort().at(-1) ?? site.published;
  const items = articles.map((article) => {
    const url = absoluteUrl(article.meta.path);
    return [
      '    <item>',
      `      <title>${escapeHtml(article.h1)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${rfc822(article.published)}</pubDate>`,
      `      <dc:creator>${escapeHtml(site.founder)}</dc:creator>`,
      ...article.topics.map((t) => `      <category>${escapeHtml(topics[t].label)}</category>`),
      `      <description>${escapeHtml(article.meta.description)}</description>`,
      `      <content:encoded>${cdata(articleHtml(article))}</content:encoded>`,
      '    </item>',
    ].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeHtml(channel.title)}</title>`,
    `    <link>${absoluteUrl(channel.path)}</link>`,
    `    <description>${escapeHtml(channel.description)}</description>`,
    '    <language>en</language>',
    `    <lastBuildDate>${rfc822(latest)}</lastBuildDate>`,
    `    <atom:link href="${absoluteUrl(channel.feedPath)}" rel="self" type="application/rss+xml"/>`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}
