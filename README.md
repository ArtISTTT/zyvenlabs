# zyvenlabs.com

The public website of Zyven Labs LLC. Static pages: `/`, `/pricing`, `/sbom-check`, `/partners`, `/security`, `/cra`,
`/about`, a 404,
and the articles section: `/articles`, one page per article, a page per topic, and an RSS feed.

Built with [Astro](https://astro.build) 7, TypeScript and Tailwind CSS v4. There is no UI framework
at runtime: the home page ships under 4 kB of JavaScript (gzipped), the other pages about 1 kB.
Every word of copy is in the HTML at build time, and the site reads fine with JavaScript off.

## Requirements

Node 22.12 or newer.

## Local development

```sh
npm install
npm run dev        # http://localhost:4321
```

| Command                 | What it does                                                        |
| ----------------------- | ------------------------------------------------------------------- |
| `npm run dev`           | Dev server with hot reload                                          |
| `npm run build`         | Static build into `out/`, then writes `out/_headers` (see below)    |
| `npm run preview`       | Serves `out/` locally                                               |
| `npm run lint`          | ESLint (zero warnings allowed) and Prettier check                   |
| `npm run format`        | Prettier write                                                      |
| `npm run typecheck`     | `astro check` and `tsc --noEmit`, strictest settings                |
| `npm test`              | Vitest: date math, inline markup, content limits, voice rules       |
| `npm run test:built`    | Vitest on the built `out/`: heading order, links, structured data   |
| `npm run size`          | JavaScript per page, gzipped. Fails if any page exceeds 120 kB      |
| `npm run deploy`        | Build and publish to the server, then smoke-test the live site      |
| `npm run lhci`          | Lighthouse CI, mobile, on the URLs in `lighthouserc.json`. Chrome   |
| `npm run shots visuals` | Screenshots of the built site into `docs/`, using the local Chrome  |
| `npm run syndicate`     | `-- <slug>`: the dev.to copy of an article into `docs/syndication/` |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests, build, the built-page tests and the
size budget on every push. Lighthouse is not part of CI: run `npm run lhci` locally before a
release. It checks `/`, `/pricing`, `/sbom-check`, `/cra`, `/articles` and one article, and fails
below 95 in any category, above 1.8 s LCP or above 0.02 CLS. (On a Linux runner without Arial, the
fallback font in `font-fallbacks.css` does not match, text reflows when Plex Sans loads, and
`/articles` reports CLS 0.11; that is why the step left CI on 9 October 2026.) If the article in
`lighthouserc.json` is ever renamed or unpublished, `npm run test:built` says so. The Cloudflare
analytics beacon is blocked during these runs: from localhost its collector refuses the request
(CORS), which would log a console error that production never sees. `/sbom-check` is exempt from
the SEO score while it is `noindex` (the free check is still switched off).

## Build

`npm run build` runs `astro build` and then `scripts/postbuild.mjs`, which writes `out/_headers`
(for Cloudflare Pages) and `out/_csp.txt` (for the Caddy server).
The Content-Security-Policy allows scripts from this origin only. The inline scripts the site needs
are allowed by SHA-256 hash, and the hashes are computed from the built HTML on every build, so
the policy cannot go stale. Do not edit the generated files; edit the script.

## Deploy

The site runs on its own server (Ubuntu, Caddy) behind Cloudflare's proxy. A deploy uploads the
built `out/` as a new release and switches a symlink. Nothing is built on the server, and nothing
on it needs restarting.

```sh
npm run deploy          # build, upload, activate, smoke-test https://zyvenlabs.com
```

It uses the `zyvenlabs` SSH alias and logs in as `deploy`, a user that owns the site directory and
has no sudo. After the switch it checks the live site: the home page loads, `/cra` carries the
security headers, a missing page returns 404. If any of that fails it says how to roll back.

**Automatic deploys.** Every push to `main` runs the checks in `.github/workflows/ci.yml`, and the
`deploy` job then publishes exactly the build that was tested. It stays idle until these three
repository secrets exist (Settings, Secrets and variables, Actions):

| Secret               | Value                                                               |
| -------------------- | ------------------------------------------------------------------- |
| `DEPLOY_HOST`        | The server's address                                                |
| `DEPLOY_SSH_KEY`     | The private key of the CI deploy key (`~/.ssh/zyvenlabs_ci_deploy`) |
| `DEPLOY_KNOWN_HOSTS` | The server's host keys (`~/.ssh/zyvenlabs_ci_known_hosts`)          |

With the GitHub CLI, logged in to the account that owns the repository:

```sh
gh secret set DEPLOY_HOST --body "<server address>"
gh secret set DEPLOY_SSH_KEY < ~/.ssh/zyvenlabs_ci_deploy
gh secret set DEPLOY_KNOWN_HOSTS < ~/.ssh/zyvenlabs_ci_known_hosts
```

**Rollback.** The five newest releases stay on the server.

```sh
ssh -l deploy zyvenlabs zyven-rollback --list   # what is there, and which one is live
ssh -l deploy zyvenlabs zyven-rollback          # back to the release before the live one
ssh -l deploy zyvenlabs zyven-rollback <name>   # to a specific one
```

**The server.** Everything about it is in `deploy/server/`, and `setup.sh` there is idempotent:
run it again after changing the Caddyfile, or to rebuild the server from nothing.

```sh
rsync -az deploy/server/ zyvenlabs:/root/zyvenlabs-server/
ssh zyvenlabs 'bash /root/zyvenlabs-server/setup.sh'
```

It installs Caddy from Caddy's own apt repository, a firewall (ssh, 80, 443), fail2ban, automatic
security updates, the `deploy` user with the public keys in `authorized_keys.d/`, and the two
release scripts. It does not change how you log in over SSH.

What Caddy does (`deploy/server/Caddyfile`): serves `/var/www/zyvenlabs/current`, gets and renews
Let's Encrypt certificates, redirects HTTP to HTTPS and `www` to the apex, turns `/cra.html` into
`/cra`, serves the site's own 404 page, compresses, and sends the security headers. The
Content-Security-Policy is read per request from `_csp.txt` in the live release, because its script
hashes are computed at build time; a deploy therefore never touches Caddy. Hashed assets under
`/_astro/` are cached for a year; pages are revalidated, so a deploy shows at once.

**Cloudflare.** The zone should have SSL/TLS mode "Full (strict)" (the server has a real
certificate) and the `A` records for the apex and `www` proxied to the server.

`out/_headers` and `public/_redirects` are still generated. They are what Cloudflare Pages reads,
so moving the site there remains a matter of connecting the repository (build command
`npm run build`, output `out`). Caddy does not serve those two files.

## Where to change copy

All copy is in `content/`, as typed TypeScript objects. There is no CMS.

| File                    | What it holds                                                           |
| ----------------------- | ----------------------------------------------------------------------- |
| `content/site.ts`       | Company facts, contact address, co-founder's first name, nav and footer |
| `content/app.ts`        | Every app URL, `appLink()` (adds `?ref=site-…`), the SBOM-check flag    |
| `content/home.ts`       | Every section of the home page, and its meta                            |
| `content/features.ts`   | What the product does, and which features are still in development      |
| `content/demo.ts`       | The real public advisories shown in the product previews                |
| `content/pricing.ts`    | Plans (from the Stripe catalog), the pricing page and its FAQ           |
| `content/partners.ts`   | The `/partners` page and `revenueSharePercent`                          |
| `content/security.ts`   | The `/security` page, each fact checked against the portal              |
| `content/sbom-check.ts` | The `/sbom-check` page and its messages                                 |
| `content/cra.ts`        | The `/cra` page                                                         |
| `content/about.ts`      | The `/about` page                                                       |
| `content/writing.ts`    | `/articles`, the topic pages, and the lines every article page shares   |
| `content/articles/`     | One module per article, listed in `content/articles/index.ts`           |
| `content/not-found.ts`  | The 404 page                                                            |
| `content/types.ts`      | Shared types                                                            |

`npm test` checks that every title is under 65 characters and every description under 155, that the
plans match the Stripe catalog, and that the copy keeps to the honesty rules (`content/voice.test.ts`):
no "trusted by", no testimonials, no accuracy percentages, no mention of the framework, no marketing
adjectives, every unshipped feature marked "In development", and no app URL written anywhere but
`content/app.ts`. Drafts are checked too.
Titles: the `<title>` of an article is its title plus " — Zyven Labs", and the H1 is the title alone.

## How to switch on the free SBOM check

Once the portal's public endpoint is live, set `sbomCheckEnabled: true` in `content/app.ts`. The page
leaves noindex, joins the nav, footer and sitemap, the home page shows its band, and the build adds
the app's origin to `connect-src` in the CSP. The request and response follow
`cralabs/docs/public-sbom-check-brief.md`.

## Search

Google Search Console and Bing Webmaster Tools are not registered yet. Once they are, submit
`https://zyvenlabs.com/sitemap.xml` in both, and put the verification tokens here and in
`content/site.ts` under `searchVerification` (the `content` value of the `<meta>` tag each one
gives you). `Base.astro` emits a tag for every value that is set.

| Service               | Verification token | Registered | Sitemap submitted |
| --------------------- | ------------------ | ---------- | ----------------- |
| Google Search Console | not yet            | no         | no                |
| Bing Webmaster Tools  | not yet            | no         | no                |

Monthly numbers go in `docs/search.md`, and every placement outside the site in `docs/placements.md`.

`hreflang` is prepared but unused: a page gains `<link rel="alternate" hreflang>` pairs as soon as its
`meta.translations` names a translation, e.g. `{ de: '/de/cra' }`.

## Where design tokens live

`src/styles/tokens.css`: color for both themes, type families, the fluid type scale, measures,
layout spacing, motion durations and easings. `src/styles/global.css` maps them into Tailwind's
theme (`bg-paper`, `text-graphite`, `text-step-1`, ...) and defines the type roles (`t-hero`, `t-h2`,
`t-lead`, `t-small`, `t-eyebrow`, `t-data`) and the layout primitives (`wrap`, `grid-page`,
`col-margin`, `col-text`). The rules for using them are in `DESIGN.md`. Read it before changing
anything visual.

One rule worth repeating here: a component's scoped `<style>` always beats a Tailwind utility,
because scoped styles are unlayered. So a CSS property has one owner. If a scoped style sets
`display`, do not also set `display` with a utility class on that element.

## Fonts

IBM Plex Sans (400, 500, 600) and IBM Plex Mono (400), self-hosted from `src/assets/fonts/`, 84 kB
in total. They are the Fontsource Latin subsets, fetched by `scripts/build-fonts.py`, which also
generates `src/styles/font-fallbacks.css`: size-adjusted Arial and Courier New fallbacks, so the
swap from fallback to web font does not move the layout (CLS is 0). The license texts sit next to
the fonts.

You only need to run the script when changing typefaces or the character set, for example if a name
needs a letter outside Latin-1:

```sh
python3 -m venv .venv-fonts
.venv-fonts/bin/pip install fonttools brotli
.venv-fonts/bin/python scripts/build-fonts.py
```

## Analytics

Cloudflare Web Analytics: cookieless, so no banner. It is off until a site token is pasted into
`cloudflareAnalyticsToken` in `content/site.ts` (Cloudflare dashboard → Web Analytics → add site →
manual JS snippet). The build then emits the beacon and adds its origins to the CSP. Do not turn on
Cloudflare's automatic injection: the CSP would block it.

## Adding a React island later

Nothing on the site needs one today. If a component ever does:

```sh
npx astro add react
```

Then import the component in an `.astro` file with a client directive, preferably `client:visible`,
so React loads only when the component scrolls into view. React adds roughly 60 kB gzipped to any
page that uses it. `npm run size` in CI and `npm run lhci` locally will tell you whether the page still
fits.

## Project structure

```
content/              all copy, as typed objects
src/
  assets/fonts/       shipped woff2 files and their licenses
  assets/og-fonts/    static font instances for build-time OG images (not shipped)
  components/         shared blocks; previews/ holds the HTML/CSS product previews
  layouts/            Base (head, header, footer), Longform (/cra), Article,
                      ArticleIndex (/articles, topic pages)
  lib/                pure, tested logic: dates, status, markup, SEO, OG images
  pages/              routes, plus endpoints for sitemap, robots, humans.txt, icons, OG images
  scripts/            browser scripts: theme, header, copy, status, home, pricing, sbom-check
  styles/             tokens.css, global.css, font-fallbacks.css (generated)
scripts/              build-fonts.py, postbuild.mjs, bundle-size.mjs, screenshots.mjs
tests/built/          tests that read the built site in out/ (npm run test:built)
tools/                zephyr-sbom-enrich, the script behind the Zephyr SBOM article (Python, MIT),
                      here until it has its own public repository
deploy/               deploy.sh, and server/: Caddyfile, setup.sh, release scripts, deploy keys (public)
docs/source-check.md  what was verified against which official source
docs/placements.md    where articles appeared outside the site
docs/search.md        monthly search numbers
docs/syndication/     copies of articles for dev.to and the like, with canonicals
DESIGN.md             the design system and its rules
```
