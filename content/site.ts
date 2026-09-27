import type { ISODate } from './types';

/** Facts about the company. Used by every page, the footer, humans.txt and the structured data. */
export const site = {
  name: 'Zyven Labs',
  legalName: 'Zyven Labs LLC',
  url: 'https://zyvenlabs.com',
  email: 'artem.gazukin@zyvenlabs.com',
  founder: 'Artem Gazukin',
  founderTitle: 'Founder',
  /**
   * The co-founder's first name, as it should appear on the site and in humans.txt.
   * While this is null the site names the founder only.
   */
  cofounderFirstName: null as string | null,
  registeredIn: 'Wyoming, USA',
  teamLocation: 'Tbilisi, Georgia',
  languages: 'English',
  /** First publication date of the site. */
  published: '2026-09-17' as ISODate,
  /**
   * Ownership tokens from Google Search Console and Bing Webmaster Tools: the `content` value of
   * the <meta> tag each one asks for. Base.astro emits a tag once its value is set. README, "Search".
   */
  searchVerification: {
    google: null as string | null,
    bing: null as string | null,
  },
} as const;

export const nav = [
  { label: 'CRA', href: '/cra' },
  { label: 'E-invoicing', href: '/e-invoicing' },
  { label: 'Articles', href: '/articles' },
  { label: 'About', href: '/about' },
] as const;

export const footer = {
  left: 'Zyven Labs LLC · Wyoming, USA · Team in Tbilisi, Georgia',
  links: [
    { label: 'Home', href: '/' },
    { label: 'CRA', href: '/cra' },
    { label: 'E-invoicing', href: '/e-invoicing' },
    { label: 'Articles', href: '/articles' },
    { label: 'About', href: '/about' },
    { label: 'humans.txt', href: '/humans.txt' },
  ],
} as const;
