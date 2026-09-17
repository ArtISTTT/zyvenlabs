import type { ISODate } from './types';

/**
 * The Regulation Timeline on the home page.
 *
 * To add an event: append it to `events` with a date inside `range`, one of the lane ids below,
 * a one-line label, two or three sentences of detail, and the page it links to. Order does not
 * matter; events are sorted by date at build time. To add a lane, add it to `lanes` first.
 * See README.md, "How to add a timeline event".
 */
export const range = { start: '2025-01-01', end: '2028-12-31' } as const;

/** `icon` picks the small lane drawing: a chip for product rules, a sheet for invoicing rules. */
export const lanes = [
  { id: 'cra', code: 'CRA', name: 'Cyber Resilience Act', icon: 'chip' },
  { id: 'de', code: 'DE', name: 'Germany, e-invoicing', icon: 'sheet' },
  { id: 'be', code: 'BE', name: 'Belgium, e-invoicing', icon: 'sheet' },
  { id: 'fr', code: 'FR', name: 'France, e-invoicing', icon: 'sheet' },
] as const;

export type LaneId = (typeof lanes)[number]['id'];

export interface TimelineEvent {
  date: ISODate;
  lane: LaneId;
  label: string;
  detail: string;
  href: string;
}

export const events: TimelineEvent[] = [
  {
    date: '2025-01-01',
    lane: 'de',
    label: 'Germany: all businesses must be able to receive e-invoices',
    detail:
      'The first step of the German mandate. Issuing follows in two stages, in 2027 and 2028. The formats are XRechnung and ZUGFeRD.',
    href: '/e-invoicing#germany',
  },
  {
    date: '2026-01-01',
    lane: 'be',
    label: 'Belgium: Peppol e-invoicing mandatory for B2B',
    detail:
      'Invoices between businesses in Belgium travel over the Peppol network as structured Peppol BIS documents.',
    href: '/e-invoicing#belgium',
  },
  {
    date: '2026-09-01',
    lane: 'fr',
    label: 'France: reception mandatory for all; large and mid-sized must issue',
    detail:
      'Every business in France must be able to receive e-invoices. Large and mid-sized companies must also issue them. SMEs follow a year later.',
    href: '/e-invoicing#france',
  },
  {
    date: '2026-09-11',
    lane: 'cra',
    label: 'CRA: vulnerability and incident reporting to ENISA becomes mandatory',
    detail:
      'Manufacturers report actively exploited vulnerabilities through ENISA’s Single Reporting Platform: an early warning within 24 hours, a notification within 72 hours, a final report within 14 days of a fix. Products already on the market are covered.',
    href: '/cra#reporting',
  },
  {
    date: '2027-01-01',
    lane: 'de',
    label: 'Germany: issuing mandatory above EUR 800k turnover',
    detail:
      'Companies with more than EUR 800,000 in annual turnover must issue their invoices to other businesses as XRechnung or ZUGFeRD.',
    href: '/e-invoicing#germany',
  },
  {
    date: '2027-09-01',
    lane: 'fr',
    label: 'France: SMEs must issue via a PDP',
    detail:
      'Small and medium-sized businesses and micro-enterprises must issue e-invoices through an approved platform. France now calls these plateformes agréées; PDP is the older name.',
    href: '/e-invoicing#france',
  },
  {
    date: '2027-12-11',
    lane: 'cra',
    label: 'CRA: full application (SBOM, vulnerability handling, technical documentation, CE)',
    detail:
      'Every product with digital elements sold in the EU needs an SBOM, a documented vulnerability handling process, a security update policy and technical documentation. Non-EU manufacturers included.',
    href: '/cra#requirements',
  },
  {
    date: '2028-01-01',
    lane: 'de',
    label: 'Germany: issuing mandatory for everyone',
    detail:
      'The turnover threshold falls away. Small businesses under the Kleinunternehmer scheme and invoices up to EUR 250 stay exempt.',
    href: '/e-invoicing#germany',
  },
];
