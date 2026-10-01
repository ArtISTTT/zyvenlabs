import { site } from './site';
import type { PageMeta } from './types';

export const meta: PageMeta = {
  path: '/sbom-check',
  title: 'Free SBOM check: quality and known vulnerabilities',
  description:
    'Upload a CycloneDX or SPDX SBOM and see what’s in it, what’s missing, and which known vulnerabilities it carries. Free, no sign-up, nothing stored.',
  ogTitle: 'Check your SBOM for free',
  lastModified: '2026-10-01',
};

export const MAX_BYTES = 5 * 1024 * 1024;

export const sbomCheck = {
  h1: 'Check your SBOM for free',
  lead: 'Find out what your SBOM contains, what a scanner can’t read in it, and which known vulnerabilities it carries, in about ten seconds.',
  privacy: 'The file is processed in memory and deleted right after the check. No sign-up.',
  comingSoon: {
    h1: 'Free SBOM check: coming this month',
    body: 'Upload an SBOM, see its gaps and known vulnerabilities, no sign-up. Until it’s live, send us one and we’ll run it for you.',
    link: { text: `Email ${site.email}`, href: `mailto:${site.email}?subject=SBOM%20check` },
  },
  drop: {
    title: 'Drop your SBOM here',
    or: 'or',
    button: 'Choose a file',
    accepts: 'CycloneDX 1.4 to 1.6 or SPDX 2.3, JSON, up to 5 MB',
  },
  progress: 'Checking your SBOM…',
  again: 'Check another file',
  errors: {
    notJson:
      'This file isn’t valid JSON. Export the SBOM as CycloneDX JSON or SPDX JSON and try again.',
    tooBig:
      'This file is over 5 MB. Check one product version at a time, or remove dev dependencies.',
    unreadable: 'We couldn’t read this SBOM.',
    rateLimited: 'Too many checks from your network. Try again in an hour.',
    server:
      'The check failed on our side. Try again in a minute; if it keeps failing, email us the file.',
    network: 'We couldn’t reach the server. Check your connection and try again.',
  },
  results: {
    summary: {
      components: 'Components',
      ecosystems: 'Ecosystems',
      matchable: 'Matchable',
      matchableNote: 'have a package URL and a version',
      vulnerabilities: 'Known vulnerabilities',
      kev: 'Known exploited',
    },
    quality: {
      title: 'SBOM quality',
      score: { good: 'Good', fair: 'Fair', poor: 'Poor' },
      none: 'No problems found. Every component has what a scanner needs.',
      examples: 'For example',
      issues: {
        missing_version: 'Components without a version',
        missing_purl: 'Components without a package URL',
        invalid_purl: 'Package URLs that don’t parse',
        generic_component: 'Components too generic to match',
        no_dependency_graph: 'No dependency graph',
        duplicates: 'Duplicate components',
        dev_tooling_included: 'Build and test tools listed as components',
        unsupported_ecosystem: 'Ecosystems we can’t match yet',
      } as Record<string, string>,
    },
    vulns: {
      title: 'Known vulnerabilities',
      top: 'The 20 most urgent, known-exploited first',
      head: ['Advisory', 'Component', 'Severity', 'Fixed in'],
      none: 'No known vulnerabilities matched. That can also mean components are missing versions or package URLs: see the quality list above.',
    },
    truncated: 'Your SBOM has more than 5,000 components. We checked the first 5,000.',
    cta: {
      title: (n: number) => `${n.toLocaleString('en-US')} of these need a decision.`,
      body: 'Zyven Watch decides most of them automatically, explains each decision, and watches this product every day for new ones.',
      button: 'Start free trial',
    },
  },
};
