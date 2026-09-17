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
    'No trackers, no cookies, no third-party scripts.',
    'Typefaces: Literata (TypeTogether) and Martian Mono (Evil Martians), both under the SIL Open Font License.',
    '',
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
