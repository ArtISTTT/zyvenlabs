/**
 * Shared types for everything in `content/`.
 *
 * Strings marked "rich" accept the inline markup from src/lib/rich.ts:
 * [text](/url), *emphasis*, `code`, and {verify: note} for claims that still need checking.
 */
export type ISODate = string;
export type Rich = string;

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
  | { type: 'figure'; name: FigureName; caption: Rich };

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
  questions: { intro: Rich; items: string[]; outro: Rich };
  sources: Source[];
  related: { text: string; href: string }[];
}
