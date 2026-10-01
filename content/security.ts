import type { PageMeta } from './types';

/**
 * /security. Facts only, each checked against the portal (../cralabs) on 1 October 2026:
 * the DPA's Annex 2 (technical and organisational measures), the privacy notice, the
 * sub-processor list, docs/architecture/security.md and operations.md. Anything that could not
 * be checked is left out. TODO(artem): there is no security contact address yet (no security@,
 * no security.txt); add one here when it exists.
 */
export const meta: PageMeta = {
  path: '/security',
  title: 'Security and data handling — Zyven Watch',
  description:
    'Where Zyven Watch keeps your data, what it stores, what the decision model sees, and how tenants are kept apart. EU-hosted, no source code stored.',
  ogTitle: 'Where your data lives, and what we never see',
  lastModified: '2026-10-01',
};

export const security = {
  h1: 'Security and data handling',
  lead: 'What we store, where it lives, what the decision model sees, and what we never ask for. Each point here is backed by our data processing agreement.',
  sections: [
    {
      id: 'hosting',
      title: 'Where it runs',
      items: [
        'The application, its database and its queues run on servers in Amsterdam, the Netherlands (HostHatch).',
        'All traffic passes through Cloudflare, which terminates TLS and filters attacks. Uploaded files, VEX documents and database backups are kept in Cloudflare’s object storage in the EU jurisdiction.',
      ],
    },
    {
      id: 'stored',
      title: 'What we store',
      items: [
        'Your SBOMs, products and versions, findings, review decisions and their justifications, VEX documents and an audit log of who did what.',
        'Account, session and billing data. Card details are handled by Stripe and never reach us.',
        'Never source code. When code context arrives (it is in development), only call sites are extracted: the file, the line and a few lines around it.',
      ],
    },
    {
      id: 'model',
      title: 'What the decision model sees',
      items: [
        'Decisions are made by a language model reached through OpenRouter, Inc., with zero data retention.',
        'The model receives technical data only: component names and versions, and the advisory text. No account data, and never source code.',
        'The model provider and its fallback are named on the sub-processor list.',
      ],
    },
    {
      id: 'isolation',
      title: 'Keeping customers apart',
      items: [
        'Every request is bound to one organisation, and PostgreSQL row-level security enforces the separation in the database itself. Background jobs check the organisation on every job and filter every query by it.',
        'Owners must use two-factor authentication. Passwords are hashed with argon2id.',
        'The audit log is append-only. A production deploy needs a second person’s approval.',
      ],
    },
    {
      id: 'transit',
      title: 'Encryption and backups',
      items: [
        'All traffic uses TLS, with HSTS. Cloudflare reaches our servers over a validated origin certificate. Uploaded files are encrypted at rest.',
        'The database is backed up every night to separate EU storage and kept for 30 days. Restores are rehearsed every month.',
      ],
    },
    {
      id: 'deletion',
      title: 'Deletion',
      items: [
        'Ask us to delete your organisation and it is done within 30 days of your confirmation. Deleted data ages out of backups within 30 more days.',
        'When a subscription or trial ends without a plan, the organisation is read-only for 30 days, frozen for 90, then deleted. The owner is warned 14 and 3 days before.',
      ],
    },
  ],
  paperwork: {
    title: 'The paperwork',
    links: [
      { text: 'Data processing agreement', key: 'dpa' },
      { text: 'Sub-processors', key: 'subprocessors' },
      { text: 'Privacy notice', key: 'privacy' },
    ],
  },
} as const;
