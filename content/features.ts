/**
 * What Zyven Watch does, and whether it has shipped. Checked against the portal (../cralabs) on
 * 1 October 2026. A feature with `status: 'dev'` always renders with the "In development" chip
 * (voice.test.ts checks it); flip it to 'live' the day it ships.
 */
export type FeatureStatus = 'live' | 'dev';

export interface Feature {
  id: string;
  /** An icon name from src/components/Icon.astro. */
  icon:
    | 'radar'
    | 'scale'
    | 'keyboard'
    | 'file-braces'
    | 'timer'
    | 'list-checks'
    | 'file-text'
    | 'globe';
  title: string;
  body: string;
  status: FeatureStatus;
}

export const DEV_LABEL = 'In development';

/** "What's included": the same list on the home page and under the pricing table. */
export const included: Feature[] = [
  {
    id: 'matching',
    icon: 'radar',
    title: 'Daily matching',
    body: 'Every new advisory from OSV and the CISA Known Exploited Vulnerabilities list, matched against your components.',
    status: 'live',
  },
  {
    id: 'decisions',
    icon: 'scale',
    title: 'Automatic applicability decisions',
    body: 'Each match gets three answers and a confidence level. Sure ones close with a reason; unsure ones wait for you.',
    status: 'live',
  },
  {
    id: 'queue',
    icon: 'keyboard',
    title: 'Review queue with shortcuts',
    body: 'Go through what’s left with j and k, agree with a, override with o. Every decision is logged.',
    status: 'live',
  },
  {
    id: 'vex',
    icon: 'file-braces',
    title: 'VEX in CycloneDX',
    body: 'A CycloneDX 1.6 VEX document per product version, with the justification behind every “not affected”.',
    status: 'live',
  },
  {
    id: 'deadlines',
    icon: 'timer',
    title: 'Deadline timers',
    body: 'A known-exploited vulnerability gets a 24-hour countdown the moment it matches, so nobody finds it on day two.',
    status: 'live',
  },
  {
    id: 'csaf',
    icon: 'file-text',
    title: 'CSAF VEX and CRA report drafts',
    body: 'CSAF 2.0 VEX, and drafts of the 24-hour, 72-hour and final reports for the ENISA platform.',
    status: 'dev',
  },
  {
    id: 'quality',
    icon: 'list-checks',
    title: 'SBOM quality report',
    body: 'What’s missing from your SBOM (versions, package URLs, the dependency graph) and how to fix it in your generator.',
    status: 'dev',
  },
  {
    id: 'trust',
    icon: 'globe',
    title: 'Trust page and customer notices',
    body: 'A public page per product with your VEX status, and notices to your customers when a status changes.',
    status: 'dev',
  },
];
