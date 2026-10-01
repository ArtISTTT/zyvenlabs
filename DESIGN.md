# Design

The rules that keep this site looking like one thing, and like the same company as the app at
app.zyvenlabs.com. Values live in `src/styles/tokens.css`; this file says how to use them and why.
Written for PROMPT-05 (1 October 2026); it replaces the serif, blueprint and drawings system.

## The idea

**The product is the picture.** No illustrations, no stock imagery. The main visuals are HTML/CSS
previews of the real app (`src/components/previews/`), filled with real public advisories for a
demo product. They are crisp at any size, follow the theme, and weigh almost nothing.

**One trick, shown once.** The hero's review queue plays the product's job on load: findings
arrive "deciding", each resolves to a decision, the ones the model is sure about close themselves
and step back, and Log4Shell is left as the one amber row that needs a person, its 24-hour clock
running. Everything else on the page is quieter than that.

**Short sections that each say one thing.** A lot of white space, one headline per section, and
`bg` / `subtle` alternating to separate sections, never a hairline alone.

## Colour

Light is the default. Dark follows `prefers-color-scheme` and the toggle, with the portal's values.

| Token          | Light     | Dark      | Use                                                 |
| -------------- | --------- | --------- | --------------------------------------------------- |
| `bg`           | `#ffffff` | `#121a26` | Page                                                |
| `subtle`       | `#f6f8fa` | `#162031` | Alternate section background, code blocks           |
| `surface`      | `#ffffff` | `#182234` | Cards, product previews                             |
| `line`         | `#e3e8ee` | `#26334a` | Borders, dividers                                   |
| `ink`          | `#0f1b2d` | `#e7ebf0` | Text (17.3:1 / 14.6:1)                              |
| `muted`        | `#5b6673` | `#94a0b0` | Secondary text (5.8:1 / 6.6:1)                      |
| `brand`        | `#287580` | `#4fa9b5` | Primary buttons, links, active states (5.3 / 6.4:1) |
| `brand-strong` | `#1f5f68` | `#6bbcc7` | Hover                                               |
| `on-brand`     | `#ffffff` | `#121a26` | Text on brand                                       |
| `signal`       | `#9a6412` | `#e9b44c` | Urgency only (5.0:1 / 9.2:1)                        |
| `ok`           | `#1b7a5a` | `#4fb596` | Status, inside previews                             |
| `bad`          | `#c0392b` | `#e2635b` | Status, inside previews                             |
| `review`       | `#6b52c8` | `#a995e8` | Status, inside previews                             |

Rules:

1. **`signal` means urgency and nothing else:** the KEV badge, a deadline, a timer, the "in force"
   dot in the deadline strip. Never decoration, never a second accent.
2. **`ok`, `bad`, `review` live inside product previews** (and the SBOM check results), where they
   mean what they mean in the app. Page chrome never uses them.
3. **Tints** (`brand-tint`, `signal-tint`, …) are mixed from the base colours, so they follow the
   theme. They are chip and band backgrounds only.
4. The logo mark keeps its own teal (`--mark-accent`).

Every text pair is AA: 4.5:1 for body text, 3:1 for large text.

## Type

**IBM Plex Sans** 400 / 500 / 600 for everything people read. **IBM Plex Mono** 400 for CVE ids,
package names, versions, file names, numbers in data and code. Self-hosted woff2, Latin subset,
`font-display: swap`, with size-adjusted Arial / Courier New fallbacks so the swap does not shift
layout (`scripts/build-fonts.py`). Sans 400 and 600 are preloaded on every page.

| Role           | Size, 360 → 1440 px | Weight         | Line height | Tracking |
| -------------- | ------------------- | -------------- | ----------- | -------- |
| Hero H1        | 36 → 60 px          | 600            | 1.08        | −0.02em  |
| H2             | 28 → 40 px          | 600            | 1.15        | −0.015em |
| H3             | 18 → 20 px          | 600            | 1.35        | 0        |
| Lead           | 18 → 20 px          | 400            | 1.55        | 0        |
| Body           | 16 → 17 px          | 400            | 1.6         | 0        |
| Small / labels | 13 → 14 px          | 500            | 1.45        | 0        |
| Eyebrow        | 13 px               | 500, uppercase | 1.4         | 0.06em   |

Utilities: `t-hero`, `t-h2`, `t-h3`, `t-lead`, `t-small`, `t-eyebrow`, `mono`. The eyebrow is used
once, over the home headline. Long-form prose is 17 → 18 px at about 70 characters a line.

## Space, shape, depth

- Container 1120 px (`wrap`), side gutter 20 → 32 px. Section padding 72 → 120 px (`section`).
- Radius: 8 px buttons and inputs, 12 px cards and previews, 999 px chips. Inside previews, badges
  use the app's 4 px.
- One shadow, `--shadow-preview`, for product previews only. Cards use a border.
- Buttons: `btn btn-primary` (solid brand) and `btn btn-secondary` (surface, line border), 44 px
  high, weight 600. At most two side by side.
- Centered layouts for the hero and call-to-action bands; everything else is left-aligned. Grids
  are two or three columns, one on phones.
- Icons: `src/components/Icon.astro` (Lucide), 20 px, 1.75 stroke, `brand` or `muted`.

## Honesty in the interface

- Anything not shipped carries `<DevChip />` ("In development", dashed). `content/features.ts`
  holds the status of each feature; `voice.test.ts` checks the ones known not to have shipped.
- Previews say "Demo" in their title bar, use real public advisories, and invent no customers.
- No logos, testimonials, accuracy figures or "trusted by".

## Motion

Motion shows the product working, or answers what the reader did. All of it is CSS, except the
demo countdown's seconds (`src/scripts/home.ts`).

| Moment                                  | Trigger           | Notes                                     |
| --------------------------------------- | ----------------- | ----------------------------------------- |
| Hero text rises, headline settles       | Load, once        | The H1 never fades: it is the LCP element |
| Review queue resolves                   | Load, once        | About 4 s; needs `html.js`                |
| Hero preview tilts in, then lies flat   | Load, then scroll | `animation-timeline: view()`              |
| Noise card: CVEs struck through         | Scroll into view  | Scroll-driven                             |
| How it works: the track fills           | Scroll            | Scroll-driven                             |
| Finding card bars fill, VEX lines enter | Scroll into view  | Scroll-driven                             |
| Hover                                   | Pointer           | 120 ms                                    |

Rules:

1. **The finished state is the default state.** Every animation runs from a start keyframe to the
   element's normal style, so with reduced motion, without scroll-driven animation support, or
   without JavaScript, the page shows the result.
2. `prefers-reduced-motion: reduce` turns everything off (global rule in `global.css`, and every
   sequence is also inside `no-preference`).
3. Only `transform`, `opacity`, `background-size` and colours animate. Nothing moves layout.
4. The only loops are tiny and meaningful: the 24-hour clock's blinking colon and the "in force"
   ping in the deadline strip.

## Product previews

- `PreviewWindow` is the frame: title bar, "Demo" tag, one shadow. Decorative, `aria-hidden`; each
  use has a text alternative beside it (`sr-only`).
- `ReviewQueue` (hero), `FindingCard` (decisions), `VexSnippet` (VEX). Data in `content/demo.ts`.
- They are styled after `@zw/ui`: state as a dot plus label, bordered 4 px badges, square
  confidence tracks with a threshold tick, Plex Mono for identifiers.
- Screenshots of the real app may go in `public/shots/` (PNG/WebP, 2×) as a hero alternative later.

## Implementation notes

- Tailwind v4 supplies the theme tokens and a few utilities. Component styles are scoped. Do not
  give an element a class that is also a Tailwind utility name (`table`, `block`, `contents`,
  `hidden`, …): the utility applies too.
- Links into the app come from `content/app.ts` through `appLink(url, place)`, which adds
  `?ref=site-<place>`.
