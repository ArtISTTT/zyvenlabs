import { about as homeAbout, howWeWork } from './home';
import { site } from './site';
import type { PageMeta } from './types';

export const meta: PageMeta = {
  path: '/about',
  title: 'About Zyven Labs',
  description:
    'Zyven Labs is an engineering company in Tbilisi building tooling for the EU Cyber Resilience Act and mandatory e-invoicing.',
  ogTitle: 'Zyven Labs. Compliance tooling for EU product companies.',
  lastModified: '2026-09-17',
};

export const about = {
  h1: 'About Zyven Labs',
  who: { title: 'Who we are', body: homeAbout.body },
  now: {
    title: 'What we do right now',
    body: 'We are working with small and mid-sized product companies in Europe on two new regulatory obligations, the [Cyber Resilience Act](/cra) and [mandatory B2B e-invoicing](/e-invoicing). The first tools are in development, and we validate every piece of them with the companies they are for.',
  },
  how: { title: howWeWork.title, steps: howWeWork.steps },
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
  why: {
    title: 'Why this, why now',
    body: 'We picked these two regulations because they hit companies without a compliance department, on fixed dates, and the tools built for large enterprises don’t fit a team of ten. We’d rather find out we’re wrong in a twenty-minute call than after six months of building.',
  },
};
