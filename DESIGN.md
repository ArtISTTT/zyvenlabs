# Design

The rules that keep this site looking like one thing. Values live in `src/styles/tokens.css`;
this file says how to use them and why they are what they are.

## The idea

**Two readers.** Every rule in this field exists twice: as legal prose for people, and as a data
field for machines. The serif sets everything a person reads. The mono sets only what a machine
reads: dates in data displays, day counts, the commit hash, the email address, code.

**Whiteprint and blueprint.** The two themes are the two ways engineering drawings were
reproduced: blue line on white paper (light), white line on Prussian blue (dark). Ink in one theme
is close to paper in the other.

**One signature element.** The Regulation Timeline is drawn as a datasheet timing diagram. It is
the only full-bleed, interactive, scroll-driven piece on the site.

**A quiet layer of drawings.** Every other section has one thing to look at, in the language the
subject already has: an exploded view, a document turning into data, a dimensioned time axis. They
are line drawings, not showpieces. They explain what the text next to them is about to say, draw
themselves in once, and then hold still. See "Drawings" below.

## Color

Six named colors per theme. Contrast is measured against Paper.

| Token      | Light (whiteprint) | Dark (blueprint)   | Use                                        |
| ---------- | ------------------ | ------------------ | ------------------------------------------ |
| `paper`    | `#f2f4f7`          | `#0d2748`          | Page background                            |
| `film`     | `#e6eaf0`          | `#12305a`          | The timeline band, nowhere else            |
| `ink`      | `#0b2545` (14.0:1) | `#eaf0f8` (13.1:1) | Text, traces, control borders, focus rings |
| `graphite` | `#475872` (6.6:1)  | `#a3b5cf` (7.2:1)  | Secondary text, scale ticks                |
| `rule`     | `#b9c3d2`          | `#36527a`          | Hairlines. Decorative only                 |
| `amber`    | `#b26a00` (3.9:1)  | `#ffbf47` (9.1:1)  | The accent                                 |

Rules:

1. **Amber means three things and nothing else:** a link (as its underline), "in force now" (the
   status dot, and the one mark in each drawing), and the cursor (today on the timeline, the day
   count's tick in the hero, the current step in "How we work"). Do not use it for decoration,
   headings or buttons.
2. **Amber is never a text color.** In the light theme it is 3.9:1 on paper, enough for a mark, not
   for text. Link text stays ink; the underline is amber. Links therefore never rely on color alone.
3. Borders that define a control (buttons, the yes/no switch) use ink or graphite, not rule. Rule is
   too faint to count as a component boundary.
4. No gradients on text, no glass, no shadows. The header's 8 px backdrop blur is the one exception
   and comes from the brief.
5. The dark ground is visibly blue. If it ever drifts toward near-black, it has become a different
   design.

Theme follows the system. The toggle writes `light` or `dark` to `localStorage` and sets
`data-theme` on `<html>`; an inline script applies it before first paint.

## Type

Two typefaces, both under the SIL Open Font License, self-hosted.

| Role          | Face                         | Used for                                              |
| ------------- | ---------------------------- | ----------------------------------------------------- |
| Display, body | Literata, roman and italic   | Everything a person reads, nav and buttons included   |
| Data          | Martian Mono, condensed (80) | Status strip, timeline dates, day counts, hash, email |

There is no sans-serif anywhere. That is deliberate: navy on cool grey with a sans reads as fintech.

**One weight.** Every file ships at weight 400 only, and `font-synthesis` is off, so there is no
bold, real or faked. This is a rule, and it is also why the fonts total 84 kB. Hierarchy comes from
size, color (ink against graphite) and position. Emphasis is _italic_. Strong emphasis, and every
`<dt>`, is small caps.

**Italic is structural in the hero.** The headline is two sentences. The fact is roman; our answer
is italic. It is not a one-word accent, and it should not become one.

**Small caps are real.** Literata has true small caps (`smcp`), which is why it was chosen over
Newsreader, which has none. They are used for the hero eyebrow, `<dt>` and `<strong>`. Never fake them
with a smaller font size, and never set labels in full capitals.

**Figures.** Old-style proportional in running text (the `html` default). Lining in headings.
Lining tabular (`tnum` utility) wherever numbers align: the numerals in "How we work", question
numbers. The mono is tabular by nature.

**Optical size** is on (`font-optical-sizing: auto`, axis range 12 to 72). The hero at 68 px and a
footnote at 14 px are different cuts of the same face. Do not pin the axis.

### Scale

Fluid between a 320 px and a 1440 px viewport. Ratio 1.2 on small screens, 1.333 on large.

| Token         | Small   | Large   | Role                                            |
| ------------- | ------- | ------- | ----------------------------------------------- |
| `--step--2`   | 12 px   | 12.5 px | Mono data (`t-data`)                            |
| `--step--1`   | 14 px   | 14.5 px | Small text, timeline labels, footer (`t-small`) |
| `--step-0`    | 17 px   | 18 px   | Body                                            |
| `--step-1`    | 20.4 px | 24 px   | Lead paragraphs, steps, outcomes (`t-lead`)     |
| `--step-2`    | 24.5 px | 32 px   | Long-form h2, timeline title (`t-h3`)           |
| `--step-3`    | 29.4 px | 42.6 px | Section headings (`t-h2`), timeline years       |
| `--step-4`    | 35.3 px | 56.8 px | Page titles, numerals, mobile menu              |
| `--step-hero` | 36 px   | 88 px   | The home headline only (`t-hero`), leading 1.0  |

Line height: 1.06 to 1.08 for display, 1.6 for body, 1.65 for long-form. Headings use
`text-wrap: balance`, paragraphs `text-wrap: pretty`.

**Measure.** `--measure` (62ch) sets about 66 characters; `--measure-long` (64ch) about 68, for the
long-form pages. `ch` is the width of a zero, and Literata's zero is wider than its average letter,
so the numbers look low. They were calibrated by counting characters in rendered lines.

## Space and layout

- Page: 1200 px maximum (`--page-max`) plus a fluid side gutter of 16 to 48 px (`--gutter`). Use `wrap`.
- Grid: 12 columns, fluid gap of 16 to 32 px. Use `grid-page`.
- **Margin column and text column.** The legal-document convention: labels, headings and numerals
  sit in columns 1 to 4 (`col-margin`), text in columns 5 to 12 (`col-text`). Below 1024 px both
  collapse to full width, heading first.
- Everything is left-aligned, ragged right. Nothing is centered.
- Between sections: `--section-gap`, 80 to 176 px. Use `section-gap`.
- Inside components: Tailwind's 4 px grid (`p-4` is 16 px). Do not invent values between steps.
- **One asymmetric moment:** the hero. The headline runs the full width in four lines. Under it
  the text block sits bottom-left and the day count to full CRA application sits bottom-right, in
  the mono, in graphite so that the largest thing on the page is still second in rank. A short
  amber tick and a one-line label sit under it. On small screens the number follows the headline
  directly, so it is on the first screen.
- **The hero fits the first screen.** The headline and the number are sized by width but capped by
  height (`10svh` and `22svh`), and the hero's paddings are in `svh` too. From 1280 x 700 up, the
  headline, the text, the actions, the number and the status strip are all above the fold. Keep it
  that way: check at 1440 x 780, which is a 13-inch laptop with the browser's bars. The number
  does not overlap the headline: at four lines the last line is long, and the digits ran into it.
- Focus areas: text in columns 1 to 6, the drawing in columns 8 to 12, both areas the same way
  round. On small screens the drawing comes first.
- **One full-bleed moment:** the timeline band, the only place `film` appears.
- Sections are type on a page. No cards, with one exception the brief asks for: the note that opens
  on a timeline event. It is paper on film with a hairline, no shadow, 2 px radius.
- Corners: 2 px on controls and notes. Nothing rounder.

## Motion

Three durations, two easings. Nothing bounces, nothing loops except the status dot.

| Token           | Value                          | For                             |
| --------------- | ------------------------------ | ------------------------------- |
| `--dur-1`       | 120 ms                         | Hover and press                 |
| `--dur-2`       | 240 ms                         | Overlay, header, timeline notes |
| `--dur-3`       | 600 ms                         | The two reveals                 |
| `--ease-out`    | `cubic-bezier(0.2, 0, 0, 1)`   | Things arriving                 |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | The status dot                  |

What moves without the reader causing it, each of them once:

1. The hero assembles on load (`.rise`: opacity and 6 px, staggered 80 ms), and the day count runs
   up from zero in 900 ms. The count is pure CSS: a registered `--days` integer drives a counter.
2. The solid timeline traces draw in from 2025 to today when the band first scrolls into view.
3. Each drawing draws itself when it scrolls into view: strokes by `stroke-dashoffset`, labels by
   opacity 60 ms apart, 1.4 s at most. It happens once and the drawing then stays still.

One thing follows scroll instead of time: the line through "How we work" draws as the steps come up
the screen, and the tick of the step at the middle of the viewport turns amber. It uses
`animation-timeline: view()`. Where that is missing the line is simply there.

**Text never animates on scroll.** Only drawings do. Hover effects stay under 6 px and 200 ms. The
status dot pulses on a 2 s cycle.

`prefers-reduced-motion: reduce` turns all of it off: no reveals, no pulse, no smooth scrolling, and
the timeline becomes a plain sideways-scrolling strip instead of a scroll-scrubbed one.

Nothing that animates is hidden in the HTML. The draw-in script hides only drawings that start
below the fold, then reveals them on arrival, so a script that never runs hides nothing.

There is no animation library. The hero is CSS, and the timeline's spring is a forty-line
`requestAnimationFrame` loop (an exponential approach with a 110 ms time constant, so it cannot
overshoot).

## The timeline

Drawn after a datasheet timing diagram.

- One lane per regime: CRA, DE, BE, FR. A lane's trace steps up each time an obligation takes
  effect. Lanes are functional: 1 Sep and 11 Sep 2026 are ten days apart and would collide on one axis.
- Left of today the trace is solid (in force). Right of today it is dotted (scheduled).
- A filled dot is in force. A hollow dot is pending.
- Today is the amber cursor. One dimension line runs from it to the next CRA date and carries the
  day count, the same number as the status strip.
- For thirty days after an event, its label moves to the far side of the cursor so the cursor never
  cuts through text.
- Years are set in the serif, dates in the mono, labels in the serif: people read labels, machines
  read dates.

Underneath it is one chronological `<ol>` with `<time>` elements; lanes are CSS positions, the traces
are an `aria-hidden` SVG generated at build time. Three modes, same markup:

| Mode  | When                                                         | Behavior                                        |
| ----- | ------------------------------------------------------------ | ----------------------------------------------- |
| Scrub | Fine pointer, hover, at least 1024 by 704 px, motion allowed | Sticky for 250 vh; scroll drives a sprung shift |
| Strip | Touch, small or short screens, reduced motion                | Native horizontal scroll with snap points       |
| Plain | No JavaScript                                                | Strip, with every note open                     |

Keyboard: Tab reaches every event and its "Read more". Left and Right move between events in date
order, Home and End jump to the ends, Escape closes a note.

## Drawings

Patent drawing meets datasheet. Components live in `src/illustrations/`, geometry is computed at
build time with `src/lib/draw.ts` (isometric projection, visible box edges, path helpers), and the
shared look is in `src/styles/drawings.css`.

| Drawing                | Where                                     | Its one amber mark                 |
| ---------------------- | ----------------------------------------- | ---------------------------------- |
| `DeviceExploded`       | Home (CRA), `/cra` Fig. 2                 | The SBOM entry for the TLS library |
| `InvoiceToData`        | Home (e-invoicing), `/e-invoicing` Fig. 1 | The root: XRechnung / Factur-X     |
| `ReportingClock`       | `/cra` Fig. 1                             | The 24-hour tick                   |
| `FourCorners`          | `/e-invoicing` Fig. 2                     | The structured invoice in transit  |
| `ScopeFigures`         | Home, in-scope result                     | The "in scope" tag                 |
| `LaneIcon`             | Timeline lanes                            | None                               |
| The "How we work" line | Home, `/about` (CSS only, in `HowWeWork`) | The tick at the viewport's middle  |

Rules:

1. **One line weight** (1.25 px) and a hairline (0.9 px) for hatching, leaders and secondary lines.
   Round caps and joins. Secondary lines are graphite, dashed for hidden or projected edges.
2. **No fills**, except `film` for panels (the firmware layers) and `amber` for the mark.
3. **One amber mark per drawing**, and it means what amber means everywhere: the obligation that is
   live. Its label is ink, never amber.
4. **Labels are the mono** at the data size, in sentence case. Numbered callouts are 8.5-unit
   circles with a leader that stops at the rim, and the legend is visible text under the drawing.
5. **Every fact in a drawing is true, or marked "example"** inside the drawing. The EN 16931 codes
   and the reporting deadlines were checked (`docs/source-check.md`).
6. **All drawings share a 400-unit-wide viewBox**, so type and line weight match between them and
   stay legible on a phone. Design to that width; do not scale a wider drawing down.
7. **Everything is a `<path>`** with `pathLength="1"`, so it can be drawn in. Dashed paths must not
   carry `pathLength`, or their dash pattern is read in path-length units and turns solid.
8. Tokens only (`currentColor`, `--graphite`, `--film`, `--amber`), so the blueprint theme needs no
   second copy: white line on blue comes for free.
9. `<title>` and `<desc>` on every drawing. `aria-hidden` where the adjacent text says the same.
10. Budget: under 12 kB per drawing, under 40 kB of SVG on the home page.

To add a drawing: write the component, add its name to `FigureName` in `content/types.ts` and to
`src/illustrations/Figure.astro`, then ask for it from content with `figure: 'name'` (home focus
areas) or a `{ type: 'figure', name, caption }` block (long-form pages).

**The drafting grid.** In the blueprint theme only, `main` carries an 8 px / 64 px grid at 3% and
6% of ink (`--drafting-grid`). It scrolls with the page, like paper. The hero and the timeline band
are opaque, so it never runs under the headline or the signature. The whiteprint paper stays plain.

## Articles

Articles use the long-form layout and add four things. None of them is a new color, face or weight.

- **The title block.** A breadcrumb (Home → Articles → topic) in small text, then one line of data
  in the mono, graphite: topic labels, published and updated dates, reading time. Then the H1. It
  reads like the title block of a drawing: what, when, how long.
- **Code.** A command in one block, what it printed in the next. The mono at the data size, no
  syntax colors, no background (film belongs to the timeline). A command hangs off a 1.25 px ink
  rule at its left edge; output off a dashed graphite one, the drawings' sign for something derived,
  and it is labelled "Output" in graphite. A file carries its name as the label. Long lines scroll
  sideways, and the block can be focused so the keyboard can scroll it too.
- **Tables.** Hairlines between rows, column heads in small caps and graphite, row heads in the
  serif, left-aligned, top-aligned. Under 36rem they scroll sideways instead of squeezing. The
  caption says what the table is for. A table offered as CSV is generated from the same rows.
- **Inline code wraps after underscores**, so `vulnerable_code_not_in_execute_path` fits a phone.

At most one drawing per article, and most have none. Terminal output is a `<pre>`, never a
screenshot. No embeds.

The index and topic pages are type on a page like the rest: topics as plain links in the margin
column with their counts in the mono, articles in the text column separated by hairlines.

## Accessibility floor

WCAG 2.2 AA. One `h1` per page and no skipped heading levels. Focus is a 2 px ink outline with a
3 px offset, on everything. Hit targets are at least 40 px. The in-scope check is native radio
inputs, chooses its outcome in CSS with `:has()`, and announces it through a live region. Everything
that depends on JavaScript is hidden when JavaScript is off (`js-only`), and nothing that carries
copy depends on it.

## The rules from the brief, as a checklist

- One signature element. If a second showpiece appears, cut it. The drawings are not showpieces:
  if one starts to compete with the timeline, quiet it down.
- The look comes from the subject: deadlines, datasheets, machine-readable formats, legal text.
- 4 to 6 named colors per theme, exactly one accent, and the accent carries meaning.
- No more than two typefaces. No gradient text, glass or heavy shadows.
- Motion from the token set only. Reveals happen once and never bounce. No parallax on text.
- No sections the brief did not ask for. No fake logos, metrics, testimonials or placeholder text.
- Before shipping a section, remove one accessory.

## One technical rule

Astro's scoped `<style>` blocks are unlayered CSS, so they always beat Tailwind utilities, which
live in `@layer utilities`. A property therefore has **one owner** per element: if a scoped style
sets `display`, breakpoint changes to `display` go in that scoped style too, not in a `md:hidden`
class. The first build showed the mobile menu button on desktop because of this.

## Tried and dropped

- **Hero variant B, "the trace"**: the CRA lane of the timing diagram behind the headline. A
  full-bleed line needs an empty horizontal band and the hero is wall-to-wall type, so the film
  band behind the text turned the headline into a card and the trace survived only as stray lines.
  It was also a weaker copy of the timeline directly below. Screenshots of both variants are in
  `docs/hero-variants/`.
- **A lid on the exploded device.** No part may overlap another in an exploded view, so the lid had
  to float a full device-depth above the firmware stack and made the figure a third taller for
  nothing. The tray alone reads as an enclosure.
- **A diagonal line through "How we work".** A line across text is decoration. A dimension line is
  orthogonal.
- **A fixed (viewport-attached) drafting grid.** A grid that stays put while the text slides over it
  feels like glass, not paper.
- **`animation-timeline: view()` for the draw-ins.** A view timeline scrubs back and forth with
  scroll; "draw once in about a second" is a timed animation. An IntersectionObserver starts it.

Notes for whoever works on this next, so the same ground is not covered twice.

- **Newsreader** for the serif: no true small caps in the font file. Instrument Serif and Fraunces:
  rejected as the default faces of generated pages.
- **A WebGL hero texture.** Allowed by the brief, cut as the accessory. The hero is type and a live
  strip of dates.
- **Motion (the library).** Nothing needed it.
- **Dots on a single axis** for the timeline. Collides in September 2026 and says nothing about
  obligations arriving in phases.
- **Two weights.** Bold was used in a handful of `<dt>`s. Small caps do the job better, and the
  single-weight files with trimmed OpenType features took the fonts from 131 kB to 84 kB.
- **An external stylesheet.** All CSS is about 9 kB gzipped and is inlined. Together with the lighter
  fonts, that took Lighthouse's slow-4G LCP on the home page from 1.95 s to 1.5 s.
- **`:target-current`** to mark the current section in the long-form table of contents. The CSS
  minifier warns on the selector, and the build must be warning-free. Try again when tooling catches up.
- **Middle dots in the status strip.** The strip is a four-column table on desktop instead: it wraps
  cleanly and the separators were never content.
