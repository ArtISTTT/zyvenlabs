import type { PageMeta } from './types';

export const meta: PageMeta = {
  path: '/404',
  title: 'Page not found — Zyven Watch',
  description: 'This page does not exist.',
  ogTitle: 'Page not found.',
  lastModified: '2026-10-01',
};

export const notFound = {
  h1: 'Not affected: this page doesn’t exist.',
  body: 'The address may be old, or mistyped.',
  links: [
    { text: 'Go to the home page', href: '/' },
    { text: 'Read the articles', href: '/articles' },
  ],
};
