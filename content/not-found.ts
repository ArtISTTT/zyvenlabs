import type { PageMeta } from './types';

export const meta: PageMeta = {
  path: '/404',
  title: 'Nothing here · Zyven Labs',
  description: 'This page does not exist.',
  ogTitle: 'Nothing here.',
  lastModified: '2026-09-17',
};

export const notFound = {
  h1: 'Nothing here.',
  body: 'The page you’re looking for doesn’t exist.',
  link: { text: 'The timeline does, though.', href: '/#timeline' },
};
