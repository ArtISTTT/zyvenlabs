/**
 * Every address in the app (app.zyvenlabs.com). Pages never write an app URL themselves: they take
 * it from here, through `appLink`, which adds the `ref` that tells the app which button was used.
 */
export const app = {
  origin: 'https://app.zyvenlabs.com',
  register: 'https://app.zyvenlabs.com/register',
  login: 'https://app.zyvenlabs.com/login',
  legal: {
    privacy: 'https://app.zyvenlabs.com/legal/privacy',
    terms: 'https://app.zyvenlabs.com/legal/terms',
    imprint: 'https://app.zyvenlabs.com/legal/imprint',
    cookies: 'https://app.zyvenlabs.com/legal/cookies',
    dpa: 'https://app.zyvenlabs.com/legal/dpa',
    subprocessors: 'https://app.zyvenlabs.com/legal/subprocessors',
  },
  sbomCheckApi: 'https://app.zyvenlabs.com/api/v1/public/sbom-check',
  sbomCheckEnabled: false, // flip when the portal endpoint is live
} as const;

/** An app URL with `?ref=site-<place>`, e.g. appLink(app.register, 'hero'). */
export function appLink(url: string, place: string): string {
  const u = new URL(url);
  u.searchParams.set('ref', `site-${place}`);
  return u.href;
}
