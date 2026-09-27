import { articles } from './articles';
import { site } from './site';
import type { PageMeta, Topic } from './types';

/**
 * The articles section: the index page, the topic pages, and the lines every article page shares.
 * The articles themselves are in content/articles/.
 */
const newest = articles[0];

export const meta: PageMeta = {
  path: '/articles',
  title: 'Articles on the CRA, SBOMs and VEX — Zyven Labs',
  description:
    'How-tos, decision guides and measurements for the engineers doing the Cyber Resilience Act work: SBOMs, VEX, vulnerability triage and reporting.',
  ogTitle: 'Articles for the engineers doing the CRA work',
  lastModified: newest ? (newest.updated ?? newest.published) : site.published,
};

export const index = {
  h1: 'Articles',
  intro:
    'For the engineer who has to do the work: build the SBOM, decide whether a vulnerability applies, write the VEX statement, file the report. Each piece is a how-to that ends in a working file, a decision guide that names the wrong choices, or a measurement with its method.',
  topicsLabel: 'Topics',
  all: 'All articles',
  /** Over the newest article's list of sections. */
  inThisPiece: 'In this piece',
};

/** What kind of piece it is, as the index and the article header name it. */
export const kinds: Record<'howto' | 'guide' | 'data', string> = {
  howto: 'How-to',
  guide: 'Guide',
  data: 'Measurement',
};

/** Topic pages exist only for topics that at least one published article carries. */
export const topicOrder: readonly Topic[] = ['cra', 'sbom', 'vex', 'reporting', 'embedded', 'data'];

export const topics: Record<
  Topic,
  { label: string; h1: string; title: string; description: string }
> = {
  cra: {
    label: 'CRA',
    h1: 'Articles on the Cyber Resilience Act',
    title: 'Articles on the Cyber Resilience Act — Zyven Labs',
    description:
      'What the Cyber Resilience Act asks of product engineers, worked through: vulnerability handling, SBOMs, VEX statements and reporting.',
  },
  sbom: {
    label: 'SBOM',
    h1: 'Articles on SBOMs',
    title: 'Articles on SBOMs for firmware and software — Zyven Labs',
    description:
      'Software bills of materials that a vulnerability scanner can read, for Zephyr, PlatformIO, plain CMake and desktop installers.',
  },
  vex: {
    label: 'VEX',
    h1: 'Articles on VEX',
    title: 'Articles on VEX statements — Zyven Labs',
    description:
      'VEX statements that hold up: which justification applies, the evidence behind “not affected”, and when to publish CSAF or CycloneDX.',
  },
  reporting: {
    label: 'Reporting',
    h1: 'Articles on CRA vulnerability reporting',
    title: 'Articles on CRA vulnerability reporting — Zyven Labs',
    description:
      'The CRA’s 24-hour, 72-hour and final reports: what starts the clock, what each one has to say, and what to set up before you need it.',
  },
  embedded: {
    label: 'Embedded',
    h1: 'Articles on embedded firmware',
    title: 'Articles on embedded firmware and the CRA — Zyven Labs',
    description:
      'CRA work for firmware: SBOMs for Zephyr and bare-metal builds, and deciding from Kconfig and the linker map whether a CVE applies.',
  },
  data: {
    label: 'Data',
    h1: 'Articles with our measurements',
    title: 'Measurements: advisories, firmware and triage — Zyven Labs',
    description:
      'What we measured and how: advisories matched against open firmware, how many were real, and how often automatic triage is right.',
  },
};

export const topicMeta = (topic: Topic): PageMeta => ({
  path: `/articles/topic/${topic}`,
  title: topics[topic].title,
  description: topics[topic].description,
  ogTitle: topics[topic].h1,
  lastModified: (() => {
    const latest = articles.find((a) => a.topics.includes(topic));
    return latest ? (latest.updated ?? latest.published) : meta.lastModified;
  })(),
});

/** Lines on every article page. */
export const articlePage = {
  home: 'Home',
  articles: 'Articles',
  published: 'Published',
  updated: 'Updated',
  minutes: 'min read',
  toc: 'On this page',
  summary: 'The short version',
  faq: 'Questions people ask',
  sources: 'Sources',
  related: 'Related',
  writtenBy: 'Written by',
  /** After "Written by" in the colophon. */
  authorName: `[${site.founder}](/about), founder of ${site.name}`,
  /** The same, as one sentence, for the feed. */
  author: `Written by [${site.founder}](/about), founder of ${site.name}.`,
};

/** Under every article and on the index. No mailing list yet: RSS, and a word by email. */
export const subscribe = {
  title: 'New articles',
  line: `Follow the [RSS feed](/articles/rss.xml), or [email us](mailto:${site.email}?subject=articles) the word *articles* and we’ll send new ones.`,
};

export const feed = {
  title: `${site.name}: articles`,
  description: meta.description,
};
