# zyvenlabs.com

The public website of Zyven Labs LLC. Five static pages: `/`, `/cra`, `/e-invoicing`, `/about` and a 404.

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
| `npm run size`          | JavaScript per page, gzipped. Fails if the home page exceeds 120 kB |
| `npm run lhci`          | Lighthouse CI, mobile, on `/`, `/cra`, `/e-invoicing`. Needs Chrome |
| `npm run shots visuals` | Screenshots of the built site into `docs/`, using the local Chrome  |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests, build, the size budget and Lighthouse
on every push. Lighthouse fails the build below 95 in any category, above 1.8 s LCP or above 0.02 CLS.

## Build

`npm run build` runs `astro build` and then `scripts/postbuild.mjs`, which writes `out/_headers`.
The Content-Security-Policy allows scripts from this origin only. The inline scripts the site needs
are allowed by SHA-256 hash, and the hashes are computed from the built HTML on every build, so
the policy cannot go stale. Do not edit `out/_headers`; edit the script.

## Deploy to Cloudflare Pages

No Wrangler needed.

1. Cloudflare dashboard, Workers & Pages, Create, Pages, Connect to Git. Pick this repository.
2. Build command: `npm run build`. Build output directory: `out`. Framework preset: none.
3. Environment variable: `NODE_VERSION` = `22`.
4. Deploy, then add `zyvenlabs.com` and `www.zyvenlabs.com` under Custom domains.

`public/_headers` does not exist on purpose: the file is generated into `out/`. `public/_redirects`
holds path redirects only.

### Redirect www to the apex domain

This cannot be done in `_redirects`. Cloudflare Pages ignores domain-level rules in that file
(see "Advanced redirects" in the Pages docs). Set it up once in the dashboard:

1. Account Home, Bulk Redirects, Create a list. Add one entry: source `www.zyvenlabs.com`, target
   `https://zyvenlabs.com`, status 301, with "Preserve query string", "Subpath matching" and
   "Preserve path suffix" enabled.
2. Create a Bulk Redirect rule from that list and enable it.
3. DNS: add a proxied `A` record for `www` pointing to `192.0.2.1`.

Source: https://developers.cloudflare.com/pages/how-to/www-redirect/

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
| `content/not-found.ts`   | The 404 page                                                                 |
| `content/types.ts`       | Shared types                                                                 |

`npm test` checks that every title is under 60 characters, every description under 155, that all
eight in-scope outcomes exist, that timeline events sit inside the range, and that the copy keeps to
the voice rules (`content/voice.test.ts`): the site speaks as a company with a founder, never states
a headcount, and never mentions the framework or a version.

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
  layouts/            Base (head, header, footer), Longform (/cra, /e-invoicing)
  lib/                pure, tested logic: dates, status, timeline and drawing geometry, markup, SEO
  pages/              routes, plus endpoints for sitemap, robots, humans.txt, icons, OG images
  scripts/            browser scripts: theme, header, copy, draw-in, status, timeline, scope
  styles/             tokens.css, global.css, font-fallbacks.css (generated)
scripts/              build-fonts.py, postbuild.mjs, bundle-size.mjs
docs/source-check.md  what was verified against which official source
DESIGN.md             the design system and its rules
```
