import type { Article } from '../types';
import { article as csafVsCyclonedx } from './csaf-vs-cyclonedx-vex-for-cra';
import { article as doesThisCve } from './does-this-cve-affect-my-firmware';
import { article as vexJustification } from './vex-justification-which-one';
import { article as zephyrSbom } from './zephyr-sbom-that-scanners-can-read';

const newestFirst = (a: Article, b: Article) =>
  b.published.localeCompare(a.published) || a.meta.title.localeCompare(b.meta.title);

/**
 * Every module in this folder, drafts included, newest first. A new article is added here as well
 * as written; articles.test.ts fails if a file in the folder is missing from this list.
 */
export const allArticles: Article[] = [
  csafVsCyclonedx,
  doesThisCve,
  vexJustification,
  zephyrSbom,
].sort(newestFirst);

/** What the site builds, lists, feeds and maps: everything that is not a draft. Newest first. */
export const articles: Article[] = allArticles.filter((a) => !a.draft);
