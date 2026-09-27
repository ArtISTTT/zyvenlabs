/**
 * Shared types for everything in `content/`.
 *
 * Strings marked "rich" accept the inline markup from src/lib/rich.ts:
 * [text](/url), *emphasis*, `code`, and {verify: note} for claims that still need checking.
 */
export type ISODate = string;
export type Rich = string;

/** Languages the site may be translated into. English is the default and has no prefix. */
export type Lang = 'de';

export interface PageMeta {
  /** Route without a trailing slash, e.g. "/cra". */
  path: string;
  /** Under 60 characters. */
  title: string;
  /** Under 155 characters. */
  description: string;
  /** Large line on the generated Open Graph image. */
  ogTitle: string;
  /** Goes into sitemap.xml as lastmod. */
  lastModified: ISODate;
  /**
   * The same page in other languages, as { lang: path }. Base.astro emits an hreflang pair for
   * each one, plus this page and x-default. Leave unset until /de/ exists.
   */
  translations?: Partial<Record<Lang, string>>;
}

/** Drawings that content can ask for by name. Each one is a component in src/illustrations. */
export type FigureName = 'device' | 'invoice' | 'clock' | 'corners';

export interface LongformSection {
  id: string;
  heading: string;
  blocks: LongformBlock[];
}

export type LongformBlock =
  | { type: 'p'; text: Rich }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: Rich[] }
  | { type: 'ol'; items: Rich[] }
  | { type: 'dl'; items: { term: string; detail: Rich }[] }
  | { type: 'myth'; claim: string; answer: Rich }
  | { type: 'figure'; name: FigureName; caption: Rich }
  /** A command or a file, set in the mono. `label` names it: a file name, or "Shell". */
  | { type: 'code'; code: string; label?: string }
  /** What the command in the block before it printed. Labelled "Output". */
  | { type: 'output'; code: string }
  /**
   * A table. `id` is unique on the page and lets an article offer the same table as a CSV
   * (see `ArticleFile`). The caption says what the table is for.
   */
  | { type: 'table'; id: string; caption: Rich; head: string[]; rows: Rich[][] }
  /**
   * One item of a numbered procedure, set like a datasheet entry: the number, the identifier in
   * the mono, one plain line saying what it is, then labelled fields. `n` is its place in the
   * sequence; only use entries for content that really is one.
   */
  | {
      type: 'entry';
      n: number;
      name: string;
      claim: Rich;
      fields: { term: string; detail: Rich }[];
    };

export interface Source {
  label: string;
  publisher: string;
  url: string;
  /** Set when the exact URL could not be confirmed and the link points at the site root instead. */
  verify?: string;
}

export interface Longform {
  meta: PageMeta;
  published: ISODate;
  h1: string;
  /** First paragraph. Gets the drop cap. */
  lead: Rich;
  sections: LongformSection[];
  /** The closing "What we ask companies" section. The pillar pages have one; articles do not. */
  questions?: { intro: Rich; items: string[]; outro: Rich };
  sources: Source[];
  related: { text: string; href: string }[];
  /**
   * Articles on any of these topics are listed as "Further reading" under the sources, newest
   * first, once there are at least two of them.
   */
  furtherReading?: Topic[];
}

export type Topic = 'cra' | 'sbom' | 'vex' | 'reporting' | 'embedded' | 'data';

/** A downloadable file served next to an article, at /articles/<slug>/<name>. */
export type ArticleFile =
  /** The table block with this id, as CSV. The page and the file cannot drift apart. */
  | { name: string; table: string }
  /** Literal contents. The type follows from the extension. */
  | { name: string; body: string };

export interface Article extends Longform {
  /** Also the file name in content/articles/, e.g. "zephyr-sbom-that-scanners-can-read". */
  slug: string;
  kind: 'howto' | 'guide' | 'data';
  /** One to three. The first is the one the breadcrumb shows. */
  topics: Topic[];
  /** Written by hand; articles.test.ts checks it against the word count. */
  readingMinutes: number;
  /** Set on material revision. Shown as "Updated", and becomes `meta.lastModified`. */
  updated?: ISODate;
  /** Only when the piece was first published elsewhere. */
  canonical?: string;
  series?: { id: string; part: number };
  /** "The short version": three to five lines under the lead, for the reader who has a minute. */
  summary?: Rich[];
  /** Renders as "Questions people ask" and as FAQPage structured data. */
  faq?: { q: string; a: Rich }[];
  files?: ArticleFile[];
  /**
   * A draft is not built, listed, fed or put in the sitemap. The tests still read it, so it
   * keeps to the same rules while it waits. Delete the line to publish.
   */
  draft?: true;
}
