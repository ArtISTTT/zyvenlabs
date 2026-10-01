import { site } from './site';
import type { PageMeta } from './types';

export const revenueSharePercent = 20;

export const meta: PageMeta = {
  path: '/partners',
  title: 'Partners — Zyven Watch for CRA consultants',
  description: `For CRA consultants and firmware studios: put your clients on Zyven Watch, keep access to their organisations, and receive ${revenueSharePercent}% of what they pay.`,
  ogTitle: 'Partner with Zyven Watch',
  lastModified: '2026-10-01',
};

export const partners = {
  h1: 'Partner with Zyven Watch',
  lead: 'Your CRA project ends. Vulnerability handling doesn’t. Give your clients a tool that keeps it running every day, and stay in the loop when something comes up.',
  cta: { text: 'Write to the founder', href: `mailto:${site.email}?subject=Partnership` },
  benefits: {
    title: 'What partners get',
    items: [
      {
        title: `${revenueSharePercent}% of what each client pays`,
        body: 'For every client you refer, for as long as they pay. No targets, no tiers.',
      },
      {
        title: 'Access to your clients’ organisations',
        body: 'Your clients add you as a member, so you see their findings and decisions and can review alongside them.',
      },
      {
        title: 'Clients who stay compliant after you leave',
        body: 'Daily matching, decisions and VEX keep running without a new engagement for every advisory.',
      },
      {
        title: 'A say in the roadmap',
        body: 'You see more CRA projects than we do. Tell us what your clients get stuck on, and we build for it first.',
      },
    ],
  },
  fit: {
    title: 'Who fits',
    items: [
      'CRA and product-security consultancies',
      'Embedded and firmware development studios',
      'EU authorised representatives for manufacturers outside the EU',
    ],
  },
  how: {
    title: 'How it starts',
    body: `There is no form. Write to ${site.email} with a line about your clients and the products they make, and we’ll set up a call.`,
  },
};
