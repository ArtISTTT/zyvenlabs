import { site } from './site';
import type { PageMeta } from './types';

export const meta: PageMeta = {
  path: '/about',
  title: 'About Zyven Labs, the makers of Zyven Watch',
  description:
    'Zyven Labs is an engineering company in Tbilisi. We build Zyven Watch, vulnerability triage and VEX for products under the EU Cyber Resilience Act.',
  ogTitle: 'Zyven Labs. Two engineers in Tbilisi.',
  lastModified: '2026-10-01',
};

export const about = {
  h1: 'About Zyven Labs',
  lead: `We’re two engineers in Tbilisi, and we build Zyven Watch. ${site.legalName} is registered in ${site.registeredIn}; the work happens in ${site.teamLocation}.`,
  before: {
    title: 'What we built before',
    body: 'A peer-to-peer delivery marketplace, which we built and ran, and a Slack-style collaboration tool with an extension system. Before that, customer-messaging and productivity products used by thousands of businesses.',
  },
  why: {
    title: 'Why the CRA',
    body: 'The Cyber Resilience Act puts vulnerability handling on every company that sells a product with software in it in the EU, on fixed dates, with no exemption for size. Mature teams already have SBOMs and a triage process, and what hurts is the hours it takes and explaining the result to their own customers. Smaller teams have neither yet. Zyven Watch is for both: it decides what it can, explains why, and leaves the rest to a person.',
  },
  company: {
    title: 'The company',
    facts: [
      { term: site.founderTitle, detail: site.founder },
      ...(site.cofounderFirstName ? [{ term: 'Co-founder', detail: site.cofounderFirstName }] : []),
      { term: 'Legal name', detail: site.legalName },
      { term: 'Registered in', detail: site.registeredIn },
      { term: 'Based in', detail: site.teamLocation },
      { term: 'Contact', detail: site.email },
    ],
  },
};
