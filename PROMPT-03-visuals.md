# Промпт 3: визуальный слой (иллюстрации, анимации, интерактив)

Как пользоваться: запускай после того, как агент закончит PROMPT-02 и ты выберешь hero. Скопируй всё после черты в Claude Code в папке `zyvenlabs-fe`.

Что здесь и почему именно это. Сейчас сайт это текст, и ты прав, что глазу не за что зацепиться. Но картинки «для красоты» (стоковые фото, абстрактные 3D-блобы, партиклы) на сайте про регуляторику выглядят чужими и дешёвыми. Зато у этой темы есть свой визуальный язык, который инженеры узнают и уважают: чертежи с выносками, таблицы данных, диаграммы сигналов, разобранные устройства, XML рядом с PDF. Промпт просит агента построить именно такой слой: шесть конкретных визуальных элементов, каждый рисуется в SVG в палитре сайта, анимируется при появлении, работает без JS и на телефоне. Это и есть эффекты, только со смыслом, поэтому они впечатляют, а не раздражают.

---

# Visual layer for the Zyven Labs site, round 3

The site reads well and looks empty. Every screen is text. Build a visual layer that gives each section one thing to look at, in the language this subject already has: engineering drawings, datasheets, timing diagrams, exploded views, structured documents. Nothing decorative; every visual explains something the reader is about to read.

Use the `frontend-design` skill for the plan first. Before writing code, produce: an inventory of the six visuals below with a one-line concept and an ASCII sketch each, the shared drawing rules (stroke widths, label style, callout numbering, how each animates), and a self-critique against "does this look like generic AI illustration". Wait for my approval on the plan, then build.

## Drawing rules (apply to every visual)

- Medium: inline SVG authored by hand in the repo (`src/illustrations/*.svg` or `.astro` components), never raster, never AI-generated images, never stock. Each SVG under 12 kB after optimization, under 40 kB total for the home page.
- Style: patent drawing meets datasheet. Single stroke width at 1.25 px (0.9 px for hatching), round caps and joins, no fills except `film` for panels and `amber` for the one meaningful mark per drawing. Numbered callouts in small circles connected by leader lines, labels set in Martian Mono at the data size. Hatching, dimension lines with arrowheads, section markers where they make sense. Everything uses the CSS color tokens (`currentColor` and `var(--rule)`, `var(--film)`, `var(--amber)`) so drawings switch with the theme automatically; in the blueprint theme they must look like white line on blue, which the tokens already give you.
- Motion: one draw-in per visual when it enters the viewport (stroke-dashoffset for paths, opacity for labels, staggered 60 ms), 800 to 1400 ms with the site's ease-out, once. Prefer CSS scroll-driven animations with `animation-timeline: view()` and a tiny IntersectionObserver fallback. Under `prefers-reduced-motion: reduce`, everything renders complete and still. Total added client JS for this round under 6 kB gzipped.
- No JS gating: every SVG is in the HTML and visible complete before any script runs; the animation only hides and reveals.
- Accessibility: each drawing has a `<title>` and `<desc>` describing what it shows in one sentence, callout numbers map to a visually hidden list, and drawings are `aria-hidden` when the same information is in adjacent text.
- Every fact inside a drawing must be true or clearly an example. Sample data (a device name, an invoice number, a company) is marked "example" in the drawing itself.

## The six visuals

### V1. Hero: keep whichever variant I chose in round 2. Do not add more to the hero.

### V2. Focus area, Cyber Resilience Act: exploded view of a connected device

An exploded isometric line drawing of a generic connected device, drawn like a patent figure: enclosure, PCB, microcontroller, radio module, a stack of firmware layers floating above the board (bootloader, RTOS, TLS library, application), and a separate sheet labeled "SBOM" listing those layers as components. Numbered callouts 1 to 6 with a legend in text next to the drawing: 1 enclosure, 2 PCB, 3 MCU, 4 radio, 5 firmware layers, 6 SBOM. The amber mark is a single callout on the TLS library with the label "CVE reported: 24 h to ENISA", tying the drawing to the obligation. Draw-in order: enclosure, board, parts, firmware stack, SBOM sheet, callouts. Sits to the right of the CRA text on desktop (5 columns), above it on mobile.

### V3. Focus area, e-invoicing: the document becomes data

A split figure. Left: a plain invoice sheet drawn as a wireframe (header, seller, buyer, three line items, total). Right: the same invoice as an XML tree with real EN 16931 business term codes as labels: BT-1 Invoice number, BT-2 Issue date, BT-27 Seller name, BT-44 Buyer name, BT-112 Invoice total with VAT. Leader lines connect each field on the left to its node on the right. The amber mark is on the XML root labeled "XRechnung / Factur-X". On scroll the leader lines draw from the sheet to the tree, in order, so the eye reads the transformation. Verify the BT codes against EN 16931 before shipping and leave a `<!-- verify -->` comment if unsure of any.

### V4. Timeline: keep as is, but add the two lane illustrations

At the left edge of each lane, a small icon-sized drawing in the same style (a chip for CRA, an invoice sheet for e-invoicing), so the lanes are identifiable at overview zoom. 24×24, one stroke width, no fill.

### V5. How we work: a single line that connects the five steps

Replace the numbered list's static layout with the same list plus one continuous SVG path running down the left, from step 01 to step 05, drawn as a dimension line with small tick marks at each step. The line draws in as the section scrolls into view, and the current step's tick turns amber as it crosses the viewport center (scroll-driven, CSS only where supported). On mobile the line is vertical and thinner; on desktop it can run diagonally across the grid if the plan makes that work. Content unchanged.

### V6. In-scope check: a result drawing instead of a result sentence only

When the three toggles produce a result, keep the sentence and add a small schematic next to it that reflects the answer: for CRA yes, a chip with an amber "in scope" tag; for e-invoicing yes, an invoice sheet with the tag; for both, both; for none, an empty ruled panel with "out of scope". Four small SVGs, swapped by the existing `scope.ts`, no new logic. Reduced-motion: instant swap; otherwise a 200 ms crossfade.

### V7. Page background, blueprint theme only: a drafting grid

In the dark (blueprint) theme, add a fixed 8 px minor / 64 px major grid at 4 percent opacity behind the content, rendered with two CSS gradients, no image. It fades out under the hero text block and under the timeline band so it never competes with the signature. In the light theme the paper stays plain. This is the one atmospheric element and it costs zero bytes.

## Long-form pages

`/cra` and `/e-invoicing` each get two of the drawings reused at a larger size where the text explains the same thing (V2 and a new "reporting clock" figure on `/cra`: a 24 h / 72 h / 14 d dimension chain drawn as a datasheet timing diagram; V3 and a "who issues, who receives" flow on `/e-invoicing`: seller, platform (PDP or Peppol access point), buyer, drawn as three boxes with a signal path). Same rules, same style.

## What not to do

No photos, no 3D, no particles, no cursor effects, no gradients, no glow, no blur except the header's, no icons from icon packs inside the drawings, no emoji, no more than one amber mark per drawing, no illustration that could sit on any other company's site.

## Done means

Plan approved, all seven visuals shipped, `npm run lint`, `typecheck`, `test`, `build` and `size` green with the budgets above, Lighthouse mobile still at or above 95 on `/`, screenshots of every section in both themes at 1440 and 390 in `docs/visuals/`, and a list of the drawings' `<!-- verify -->` comments for me.
