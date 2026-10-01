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
  /**
   * Cloudflare Web Analytics site token (dashboard → Web Analytics → add site → manual JS snippet,
   * the `token` value). Cookieless, no consent banner. While it is null no script is emitted.
   * Do not turn on Cloudflare's automatic injection: the CSP would block it.
   */
  cloudflareAnalyticsToken: 'cba67ffcacd943e3923c4bff9db9910d' as string | null,
} as const;

/** The product the site sells. */
export const product = {
  name: 'Zyven Watch',
  /** Where the servers are, as the sub-processor list says it. */
  hosting: 'EU (Netherlands)',
} as const;

/** Header navigation. `/sbom-check` joins it once `app.sbomCheckEnabled` is on (see nav()). */
const navItems = [
  { label: 'Product', href: '/#how-it-works' },
  { label: 'Free SBOM check', href: '/sbom-check', flag: 'sbomCheck' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Partners', href: '/partners' },
  { label: 'Articles', href: '/articles' },
] as const;

export const nav = (sbomCheckEnabled: boolean) =>
  navItems.filter((item) => !('flag' in item) || sbomCheckEnabled);

export const footer = {
  company: `${site.legalName} · ${site.registeredIn} · Team in ${site.teamLocation} · EU-hosted`,
  columns: [
    {
      title: 'Product',
      links: [
        { label: 'Overview', href: '/' },
        { label: 'Free SBOM check', href: '/sbom-check', flag: 'sbomCheck' },
        { label: 'Pricing', href: '/pricing' },
        { label: 'Security', href: '/security' },
        { label: 'The CRA, explained', href: '/cra' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Partners', href: '/partners' },
        { label: 'Articles', href: '/articles' },
        { label: 'RSS', href: '/articles/rss.xml' },
      ],
    },
  ],
} as const;
