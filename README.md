# zyvenlabs.com

The public website of Zyven Labs LLC. Static pages: `/`, `/cra`, `/e-invoicing`, `/about`, a 404,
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
| `npm test`              | Vitest: date math, timeline geometry, inline markup, content limits |
| `npm run test:built`    | Vitest on the built `out/`: heading order, links, structured data   |
| `npm run size`          | JavaScript per page, gzipped. Fails if any page exceeds 120 kB      |
| `npm run deploy`        | Build and publish to the server, then smoke-test the live site      |
| `npm run lhci`          | Lighthouse CI, mobile, on the URLs in `lighthouserc.json`. Chrome   |
| `npm run shots visuals` | Screenshots of the built site into `docs/`, using the local Chrome  |
| `npm run syndicate`     | `-- <slug>`: the dev.to copy of an article into `docs/syndication/` |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests, build, the built-page tests, the size
budget and Lighthouse on every push. Lighthouse runs on `/`, `/cra`, `/e-invoicing`, `/articles` and
one article, and fails the build below 95 in any category, above 1.8 s LCP or above 0.02 CLS. If
the article in `lighthouserc.json` is ever renamed or unpublished, `npm run test:built` says so
before Lighthouse does.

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

| File                     | What it holds                                                                |
| ------------------------ | ---------------------------------------------------------------------------- |
| `content/site.ts`        | Company facts, contact address, co-founder's first name, nav and footer      |
| `content/home.ts`        | Hero, status strip, focus areas, how we work, about, contact, home page meta |
| `content/timeline.ts`    | Timeline range, lanes and events                                             |
| `content/scope.ts`       | The in-scope check: three statements and all eight outcomes                  |
| `content/cra.ts`         | The `/cra` page                                                              |
| `content/e-invoicing.ts` | The `/e-invoicing` page                                                      |
| `content/about.ts`       | The `/about` page                                                            |
| `content/writing.ts`     | `/articles`, the topic pages, and the lines every article page shares        |
| `content/articles/`      | One module per article, listed in `content/articles/index.ts`                |
| `content/not-found.ts`   | The 404 page                                                                 |
| `content/types.ts`       | Shared types                                                                 |

`npm test` checks that every title is under 60 characters, every description under 155, that all
eight in-scope outcomes exist, that timeline events sit inside the range, and that the copy keeps to
the voice rules (`content/voice.test.ts`): the site speaks as a company with a founder, never states
a headcount, never mentions the framework or a version, uses no marketing adjectives, and does not
name the product until the Stage 2 go-ahead (PROMPT-04; delete that rule then). Drafts are checked
too.

**The co-founder's name.** Set `cofounderFirstName` in `content/site.ts`. While it is `null`, the site names
the founder only. When set, it appears in the About copy, the company facts and `humans.txt`. If the
name needs a letter outside Latin-1, see "Fonts" below.

**Inline markup.** Strings typed `Rich` accept `[text](/url)`, `*emphasis*`, `` `code` `` and
`{verify: note}`. Dates written like `11 September 2026`, `1 Jan 2027` or `December 2027` are
wrapped in `<time datetime>` automatically (`src/lib/rich.ts`).

**Verify markers.** `{verify: Art. 14(2)}` renders as `<!-- verify: Art. 14(2) -->` in the built HTML.
The long-form pages are a first draft, and every sentence that goes beyond the original brief
carries one. After a build, `grep -rho "<!-- verify[^>]*-->" out/` lists what still needs a legal
read. Delete a marker in `content/` once the sentence is checked. `docs/source-check.md` records
what was checked against which primary source, and when.

Dates of record: bump `lastModified` in a page's `meta` when its copy changes. It feeds
`sitemap.xml` and the Article structured data.

## How to add an article

1. Copy an existing module in `content/articles/` to `<slug>.ts`. The slug is the file name and the
   URL: `/articles/<slug>`.
2. Add it to the list in `content/articles/index.ts`. The test fails if a file is missing there.
3. Write it. The blocks are the long-form ones plus `code` (a command or a file), `output` (what the
   command before it printed) and `table`. A table with an `id` can also be offered as a CSV: add
   `{ name: 'x.csv', table: '<id>' }` to `files`, and it is served at `/articles/<slug>/x.csv`,
   generated from the same rows as the page.
4. Set `readingMinutes`, run `npm test`, and correct it to what the test says (words / 220, within a
   minute). The same run checks the rest of the brief's rules: title of 60 characters at most and
   the H1 equal to it, description of 155 at most, at least one source, two related links that
   exist, one link to `/cra` on "Cyber Resilience Act" in the first third, a link to the regulation's
   text on EUR-Lex, and "What you have now" as the last section of a how-to.
5. `draft: true` keeps it off the site, the feed and the sitemap. `npm run dev` still shows drafts,
   at their URL, so they can be read before they go out. Delete the line to publish.

On publishing, nothing else needs touching: the index, the topic pages, the home page section, the
feed, the sitemap, the OG image and "Further reading" on `/cra` (from two articles up) all follow
from the module. When a revision is material, set `updated` and make `meta.lastModified` the same
date; the page shows "Updated" and the sitemap carries it.

Titles: the `<title>` of an article is its title plus " — Zyven Labs", and the H1 is the title alone.

## How to add a timeline event

1. Open `content/timeline.ts`.
2. Append an object to `events`: an ISO `date` inside `range`, a `lane` (`cra`, `de`, `be`, `fr`),
   a one-line `label`, two or three sentences of `detail`, and the `href` for "Read more".
3. That is all. Events are sorted by date at build time. The trace for that lane gains a step at
   the new date, and the dot is filled or hollow depending on whether the date has passed.

To add a lane (another country, say), add it to `lanes` first. The section grows by one row. To
extend the time span, change `range`; the scale, ticks and year labels follow. A lane can hold about
three events before its trace runs out of headroom: see `BASELINE` and `STEP` in
`src/components/Timeline.astro`.

"Today" is the calendar date in Brussels. It is computed at build time and corrected in the browser,
so a build that is a week old still shows the right day count.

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

Literata (roman and italic) and Martian Mono, self-hosted from `src/assets/fonts/`, 84 kB in total.
They are Latin subsets with a single weight, produced by `scripts/build-fonts.py`, which also
generates `src/styles/font-fallbacks.css`: size-adjusted Georgia and Courier New fallbacks, so the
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

None, and no cookies, so no banner. A commented-out Plausible snippet is in `src/layouts/Base.astro`.
To turn it on, uncomment it and add `https://plausible.io` to `script-src` and `connect-src` in
`scripts/postbuild.mjs`.

## Adding a React island later

Nothing on the site needs one today. If a component ever does:

```sh
npx astro add react
```

Then import the component in an `.astro` file with a client directive, preferably `client:visible`,
so React loads only when the component scrolls into view. React adds roughly 60 kB gzipped to any
page that uses it. `npm run size` and the Lighthouse step in CI will tell you whether the page still
fits.

## Project structure

```
content/              all copy, as typed objects
src/
  assets/fonts/       shipped woff2 files and their licenses
  assets/og-fonts/    static font instances for build-time OG images (not shipped)
  components/         one .astro file per section
  illustrations/      the line drawings, as components (rules in DESIGN.md, "Drawings")
  layouts/            Base (head, header, footer), Longform (/cra, /e-invoicing, articles),
                      ArticleIndex (/articles, topic pages)
  lib/                pure, tested logic: dates, status, timeline and drawing geometry, markup, SEO
  pages/              routes, plus endpoints for sitemap, robots, humans.txt, icons, OG images
  scripts/            browser scripts: theme, header, copy, draw-in, status, timeline, scope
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
