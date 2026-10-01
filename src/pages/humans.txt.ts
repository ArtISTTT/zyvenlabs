import type { APIRoute } from 'astro';
import { todayInBrussels } from '@/lib/dates';
import { site } from '@content/site';

export const GET: APIRoute = () => {
  const team = [
    `${site.founderTitle}: ${site.founder}`,
    ...(site.cofounderFirstName ? [`Co-founder: ${site.cofounderFirstName}`] : []),
  ];
  const text = [
    '/* TEAM */',
    ...team,
    `Location: ${site.teamLocation}`,
    `Contact: ${site.email}`,
    '',
    '/* COMPANY */',
    `${site.legalName}, registered in ${site.registeredIn}`,
    '',
    '/* SITE */',
    `Last build: ${todayInBrussels()}`,
    'Language: English',
    site.cloudflareAnalyticsToken
      ? 'No cookies. Visits are counted by Cloudflare Web Analytics, which sets none.'
      : 'No trackers, no cookies, no third-party scripts.',
    'Typeface: IBM Plex Sans and IBM Plex Mono (IBM), under the SIL Open Font License.',
    '',
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
