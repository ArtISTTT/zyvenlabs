import { site } from './site';
import type { PageMeta, Rich } from './types';

/**
 * Plans, from cralabs/docs/stripe-catalog.md (the source of truth; checked 1 October 2026).
 * Prices in EUR, excluding VAT. `seats: null` means unlimited (0 in the catalog).
 */
export interface Plan {
  id: 'starter' | 'growth' | 'scale';
  name: string;
  monthly: number;
  yearly: number;
  products: number;
  findings: number;
  seats: number | null;
  /** One line under the name: who the plan is sized for. */
  fit: string;
  highlight?: string;
}

export const plans: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    monthly: 149,
    yearly: 1490,
    products: 1,
    findings: 2000,
    seats: 1,
    fit: 'One product, one person who decides.',
  },
  {
    id: 'growth',
    name: 'Growth',
    monthly: 449,
    yearly: 4490,
    products: 5,
    findings: 15000,
    seats: 5,
    fit: 'A product line, with a team that reviews.',
    highlight: 'Most teams',
  },
  {
    id: 'scale',
    name: 'Scale',
    monthly: 1190,
    yearly: 11900,
    products: 20,
    findings: 60000,
    seats: null,
    fit: 'Many products, or many firmware variants.',
  },
];

export const trialDays = 14;
export const currency = 'EUR';
export const fromPrice = Math.min(...plans.map((p) => p.monthly));

export const formatEuro = (n: number) => `€${n.toLocaleString('en-US')}`;

export const meta: PageMeta = {
  path: '/pricing',
  title: 'Pricing — Zyven Watch CRA vulnerability triage',
  description:
    'Zyven Watch plans from €149 a month: daily vulnerability matching, automatic triage and VEX for your products. 14 days free, no card.',
  ogTitle: 'Pricing. From €149 a month, 14 days free.',
  lastModified: '2026-10-01',
};

export const pricingPage = {
  h1: 'Pricing',
  lead: `Every plan has every feature. Plans differ in how many products you watch, how many findings a month we decide, and how many people review. ${trialDays} days free, no card.`,
  switch: {
    label: 'Billing period',
    monthly: 'Monthly',
    yearly: 'Yearly',
    yearlyNote: '2 months free',
  },
  perMonth: 'a month',
  perYear: 'a year',
  rows: { products: 'Products', findings: 'Findings a month', seats: 'Seats' },
  unlimited: 'Unlimited',
  cta: 'Start free trial',
  notes: [
    'Prices exclude VAT. EU businesses enter a VAT ID at checkout for reverse charge.',
    `The ${trialDays}-day trial starts when you sign up, with no card. Billing starts only if you choose a plan before it ends.`,
  ],
  includedTitle: 'In every plan',
  pilot: {
    title: 'Hardware company?',
    body: 'Firmware SBOMs are often incomplete, and the first weeks matter most. Ask for a guided pilot and we’ll set up your first product with you.',
    link: { text: 'Ask for a guided pilot', href: `mailto:${site.email}?subject=Guided%20pilot` },
  },
  faqTitle: 'Questions people ask',
};

export const faq: { q: string; a: Rich }[] = [
  {
    q: 'What counts as a product?',
    a: 'Something you sell and ship as one thing: a device model, a desktop application, a plug-in. All of its versions count as one product.',
  },
  {
    q: 'What counts as a finding?',
    a: 'One advisory matched against one component of one product version. If CVE-2021-44228 matches log4j-core in two versions of your product, that is two findings. Each one gets a decision.',
  },
  {
    q: 'What happens after the trial?',
    a: `During the ${trialDays} days you can watch one product, with up to 500 findings a month. If you pick a plan, billing starts when the trial ends. If you don’t, your organisation becomes read-only.`,
  },
  {
    q: 'Can I cancel?',
    a: 'Yes, at any time, from the billing page. The plan runs to the end of the period you paid for. After that your data is kept read-only for 30 days, then frozen for 90 days, then deleted.',
  },
  {
    q: 'What if we go over the limit?',
    a: 'Products are a hard limit: you can’t add one past your plan. Findings are soft: at 100% of the monthly allowance we tell you by banner and email, and matching pauses at 120% until you upgrade.',
  },
  {
    q: 'Do you need our source code?',
    a: 'No. An SBOM is enough. We never store source code. [How we handle your data](/security).',
  },
  {
    q: 'Where is our data stored?',
    a: 'On servers in Amsterdam, the Netherlands, behind Cloudflare. Files and backups are in Cloudflare’s EU storage. The full list is on the [security page](/security).',
  },
  {
    q: 'Do you submit reports to ENISA for us?',
    a: 'No. The ENISA Single Reporting Platform has no API, so reports are filed by you, through its web form. Report drafts that you can paste in are in development.',
  },
  {
    q: 'Can we get invoices with our VAT ID?',
    a: 'Yes. Enter your VAT ID at checkout and it appears on your invoices, with reverse charge for EU businesses.',
  },
];
