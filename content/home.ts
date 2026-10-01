import { site } from './site';
import type { ISODate, PageMeta } from './types';

export const meta: PageMeta = {
  path: '/',
  title: 'Zyven Watch — CRA vulnerability triage, VEX and report drafts',
  description:
    'Zyven Watch matches your SBOM against new vulnerabilities daily, decides which ones apply and why, and gives you VEX for your customers. 14 days free.',
  ogTitle: 'Know which vulnerabilities actually affect your product.',
  lastModified: '2026-10-01',
};

export const hero = {
  eyebrow: 'For the EU Cyber Resilience Act',
  h1: 'Know which vulnerabilities actually affect your product.',
  lead: 'Zyven Watch checks your product’s components against new vulnerabilities every day, decides which ones really apply, and explains why. You review only what it isn’t sure about, and your customers get a VEX document that answers their question.',
  primary: 'Start free trial',
  sbomCheck: 'Check your SBOM free',
  founder: 'Talk to the founder',
  facts: ['14 days free, no card', 'EU-hosted', 'No source code needed'],
  previewAlt:
    'A review queue for a demo product with six findings from old Java libraries. Log4Shell in log4j-core 2.14.1 is on the CISA known-exploited list, waits for review and has a 24-hour deadline running. Two findings were closed automatically as not affected, with confidence 0.95 and 0.96; one is affected; one waits for review; one was reviewed by a person.',
};

/**
 * The deadline strip under the hero. Values are computed at build time and corrected in the
 * browser once a day (src/scripts/status.ts).
 */
export const deadlines: {
  label: string;
  date: ISODate;
  pending: 'countdown' | 'date';
}[] = [
  { label: '24-hour reporting of exploited vulnerabilities', date: '2026-09-11', pending: 'date' },
  { label: 'Full CRA application on 11 Dec 2027', date: '2027-12-11', pending: 'countdown' },
];

export const problem = {
  title:
    'Hundreds of new vulnerabilities a week. Most don’t affect you. Someone still has to decide.',
  cards: [
    {
      title: 'Noise',
      body: 'A scanner lists every CVE in every dependency. Your engineers spend hours proving that most of them don’t apply.',
    },
    {
      title: 'The 24-hour clock',
      body: 'Since 11 September 2026, an actively exploited vulnerability in your product must be reported within 24 hours of you knowing about it.',
    },
    {
      title: 'Your customers ask',
      body: 'OEMs, distributors and buyers want to know, in writing, whether they’re affected. A VEX document is that answer.',
    },
  ],
};

export const how = {
  id: 'how-it-works',
  title: 'How it works',
  intro:
    'One SBOM in. Every day after that, a decision for each new vulnerability, and a short list for you.',
  steps: [
    {
      title: 'Add your product',
      body: 'Upload an SBOM in CycloneDX (1.4 to 1.6) or SPDX (2.2, 2.3) JSON.',
      dev: 'Code context from your CI',
    },
    {
      title: 'We watch it every day',
      body: 'Every new advisory from OSV and the CISA KEV list is matched against your components.',
    },
    {
      title: 'Each match gets a decision',
      body: 'Is it the same component, is the vulnerable code used, can it be exploited here? Sure: closed with a reason. Unsure: your review queue. Known-exploited: never closed automatically.',
    },
    {
      title: 'You get the answer in writing',
      body: 'VEX in CycloneDX for every product version. Exploited vulnerabilities get a 24-hour timer. You file with ENISA yourself: their platform has no API.',
      dev: 'CSAF and CRA report drafts',
    },
  ],
};

export const detail = {
  decisions: {
    title: 'Decisions you can check',
    body: 'Every decision shows the three answers, how confident the model is in each, and the justification that goes into the VEX. Agree with one key, or override it with a comment. Known-exploited findings and anything scored CVSS 9 or higher are never closed automatically.',
    points: [
      'Thresholds you can tune per organisation',
      'Every decision in an audit log',
      'Re-evaluate when your product changes',
    ],
    previewAlt:
      'A finding card for CVE-2021-44228 in log4j-core 2.14.1. Is it the same component: yes, confidence 0.98. Is the vulnerable code used: yes, 0.91. Can it be exploited here: yes, 0.86. Result: affected, update to 2.17.1. It is on the KEV list, so it waits for review.',
  },
  vex: {
    title: 'An answer for your customers',
    body: 'When an OEM asks whether Log4Shell or the next one affects your device, send them the VEX: a machine-readable statement per product version, with the reason for every “not affected”. Their scanners read it, and the question doesn’t come back.',
    points: [
      'CycloneDX 1.6 JSON, per product version',
      'Decided by the model or a person, and it says which',
    ],
    dev: ['CSAF 2.0 VEX', 'Trust page and customer notices'],
    previewAlt:
      'A CycloneDX 1.6 VEX entry: CVE-2022-25857 in snakeyaml 1.30, state not affected, justification code not reachable, with the detail that the product parses only its signed config bundle, decided by the model.',
  },
};

export const includedSection = {
  title: 'What’s included',
  intro: 'In every plan, from the first day of the trial.',
};

/**
 * Who it fits, and who it doesn't fit yet. Each line is a situation a reader can check against
 * their own, so the wrong visitors qualify themselves out before the trial. The "not yet" list
 * names real limits of the product today; drop a line when the limit goes away.
 */
export const fit = {
  title: 'Is it for you?',
  yes: {
    title: 'Zyven Watch fits if…',
    items: [
      'You sell a product with software inside in the EU: firmware, a desktop app, a plug-in, a self-hosted server.',
      'You can export an SBOM for each release, in CycloneDX or SPDX, or you’re ready to start.',
      'Someone on your team already reads CVE lists and spends hours proving most of them don’t apply.',
      'Your OEMs or customers ask “are we affected?”, and today you answer by email.',
      'You want every decision explained, and the power to override it.',
    ],
  },
  no: {
    title: 'Probably not yet if…',
    items: [
      'You only sell SaaS with nothing installed. The CRA most likely doesn’t cover you; NIS2 might.',
      'You need reports filed with ENISA for you. Their platform has no API, so you file them yourself.',
      'You need CSAF VEX today. CycloneDX works now; CSAF is in development.',
    ],
    /** The last line depends on whether the free SBOM check is live. */
    noSbom: {
      check: 'Nobody can produce an SBOM yet. [Start with a free check](/sbom-check).',
      mail: `Nobody can produce an SBOM yet. [Write to us](mailto:${site.email}?subject=SBOM) and we’ll help you get the first one.`,
    },
  },
  partners: {
    text: 'Consultant or firmware studio? Bring your clients and earn a share of what they pay.',
    link: { text: 'Partner with us', href: '/partners' },
  },
};

export const trust = {
  title: 'Your data stays in the EU',
  points: [
    { title: 'Servers in the Netherlands', body: 'Application, database and backups in the EU.' },
    { title: 'No source code', body: 'We work from your SBOM. We never store source code.' },
    {
      title: 'Published paperwork',
      body: 'A data processing agreement and the full sub-processor list.',
    },
  ],
  link: { text: 'How we handle your data', href: '/security' },
};

export const pricingTeaser = {
  title: 'From €149 a month.',
  body: '14 days free, no card. Every plan has every feature.',
  link: { text: 'See pricing', href: '/pricing' },
};

export const sbomBand = {
  title: 'Not ready for a trial? Check one SBOM for free.',
  body: 'See what’s in it, what’s missing, and which known vulnerabilities it carries. No sign-up.',
  link: { text: 'Check your SBOM', href: '/sbom-check' },
};

export const latest = {
  title: 'From the articles',
  link: { text: 'All articles', href: '/articles' },
};

export const founderNote = {
  title: 'Talk to the people who build it',
  body: `We’re two engineers in Tbilisi. If you make hardware and want a guided pilot, or just want to see whether this fits your process, write to me directly. I answer within a day.`,
  signature: `${site.founder}, founder`,
};

export const contact = {
  copy: { idle: 'Copy', done: 'Copied', label: 'Copy the email address' },
};
