import { site } from './site';
import type { ISODate, PageMeta, Rich } from './types';

export const meta: PageMeta = {
  path: '/',
  title: 'Zyven Labs: tooling for the CRA and EU e-invoicing',
  description:
    'Zyven Labs builds tooling for product companies facing the EU Cyber Resilience Act and mandatory B2B e-invoicing, and talks to them before writing code.',
  ogTitle: 'New EU rules just landed on small product companies.',
  lastModified: '2026-09-27',
};

export const hero = {
  eyebrow: 'Zyven Labs · Tbilisi · Compliance tooling for EU product companies',
  /** The headline is one sentence of fact (set roman) and one of response (set italic). */
  headline: {
    fact: 'New EU rules just landed on small product companies.',
    answer: 'We’re building the tools they’ll need, and asking them first.',
  },
  sub: 'We build tooling for hardware and software makers facing the Cyber Resilience Act and mandatory e-invoicing, and we talk to them before we write code. If we emailed you, this page is why.',
  primary: { label: 'Read how we work', href: '#how-we-work' },
  /** The large day count. Once the date has passed, the number gives way to the `passed` sentence. */
  countdown: {
    date: '2027-12-11' as ISODate,
    label: 'days until full CRA application',
    passed: 'Full CRA application: in force since',
  },
};

/**
 * The status strip under the hero. The countdown to full CRA application is not here: the hero
 * shows it as the large number. Values are computed at build time and corrected in the
 * browser once a day. `pending` says what to show while the date is still ahead: a day count
 * or the date. Once the date has passed, every item reads "in force since <date>".
 */
export const status: { label: string; date: ISODate; pending: 'countdown' | 'date' }[] = [
  { label: 'CRA reporting duty', date: '2026-09-11', pending: 'date' },
  { label: 'Germany e-invoicing (issuing)', date: '2027-01-01', pending: 'date' },
  { label: 'France SMEs', date: '2027-09-01', pending: 'date' },
];

export const timelineIntro = {
  title: 'Regulation timeline',
  range: 'January 2025 to December 2028',
  hint: 'January 2025 to December 2028. Scroll to move through it, or use the arrow keys.',
};

export const focus: {
  label: string;
  body: Rich;
  link: { text: string; href: string };
  /** The drawing shown beside the text. Names are defined in src/illustrations/Figure.astro. */
  figure: 'device' | 'invoice';
}[] = [
  {
    label: 'Cyber Resilience Act',
    body: 'Since 11 September 2026, manufacturers must report actively exploited vulnerabilities to ENISA within 24 hours. From December 2027, every product with digital elements sold in the EU needs an SBOM, a documented vulnerability handling process, a security update policy and a technical file. That includes firmware in a sensor, a desktop plug-in with an installer, and a commercial product built on an open-source core. We’re asking hardware and software vendors without a compliance department how they plan to handle it.',
    link: { text: 'What we’re learning about the CRA', href: '/cra' },
    figure: 'device',
  },
  {
    label: 'Mandatory e-invoicing',
    body: 'XRechnung, ZUGFeRD, Factur-X and Peppol are becoming the only legal way to invoice businesses: Belgium since January 2026, France from September 2026, Germany from January 2027. Stripe, Paddle and most SaaS billing stacks don’t produce these formats. We’re asking SaaS companies and online sellers what they’ll do about it.',
    link: { text: 'What we’re learning about e-invoicing', href: '/e-invoicing' },
    figure: 'invoice',
  },
];

export const howWeWork = {
  title: 'How we work',
  steps: [
    'We read the regulation and the guidance, not the summaries.',
    'We find companies clearly in scope and write to a named person. Three questions, no pitch.',
    'Twenty minutes on a call, or a reply by email. Both are fine.',
    'Everyone who talks to us gets the summary of what we heard from everyone else.',
    'If enough people say the same thing hurts, we build that. If they don’t, we don’t.',
  ],
};

/** The three newest articles, title and description, between "How we work" and "About". */
export const writing = {
  title: 'What we’re writing',
  link: { text: 'All articles', href: '/articles' },
};

const founders = site.cofounderFirstName
  ? `${site.founder} and ${site.cofounderFirstName}`
  : site.founder;

export const about = {
  title: 'About',
  body: `Zyven Labs is an engineering company in Tbilisi, founded by ${founders}. Before this we built and ran a peer-to-peer delivery marketplace and a Slack-style collaboration tool with an extension system, and worked on customer-messaging and productivity products used by thousands of businesses. We work with companies across the EU in ${site.languages}.`,
  link: { text: 'More about us', href: '/about' },
};

export const contact = {
  title: 'Talk to us.',
  body: `If we wrote to you, reply to the email. If we didn’t, write to ${site.email}. We answer within a day.`,
  copy: { idle: 'Copy', done: 'Copied', label: 'Copy the email address' },
};
