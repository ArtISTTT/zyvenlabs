# PROMPT-05 — Product landing: Zyven Watch, new design, CRA only

**For:** the agent working on `zyvenlabs-fe`
**Date:** 2026-10-01
**Supersedes:** the visual system in `DESIGN.md` and `PROMPT-03-visuals.md`, the home page content of `PROMPT.md` / `PROMPT-02-changes.md`, and section 6 ("Stage 2") of `PROMPT-04-content-seo.md`. Everything about articles in `PROMPT-04` (structure, URLs, feed, syndication) still holds.
**Portal:** `../cralabs` (read it; do not edit it). Production app: `https://app.zyvenlabs.com`.

---

## 0. What changed and why

1. **We have a product.** Zyven Watch is live at `app.zyvenlabs.com`: SBOM upload, daily matching against OSV and CISA KEV, automatic applicability decisions with a confidence gate, a review queue, VEX (CycloneDX + CSAF), CRA report drafts with 24h / 72h / 14-day timers, Stripe billing with a 14-day trial without a card. The site still says "we are researching". It must now sell the product and send people into the app.
2. **CRA only.** E-invoicing is dropped. Remove it from the site entirely (section 7).
3. **The design is too heavy.** Serif-only type, one weight, navy on grey, blueprint dark theme, scroll-scrubbed timeline, drafting drawings: it reads as a dense legal document. Replace it with a light, clean, product-led design that matches the portal (section 2). This is a redesign, not a re-skin.
4. **A free SBOM check** becomes the main entry point for people who do not know us yet (section 5). It needs a public endpoint in the portal; that is specified separately in `cralabs/docs/public-sbom-check-brief.md`. Build the page now, behind a flag.

What we learned from the first customer call (Comodule, an e-bike telematics company) shapes the copy: mature teams already have SBOMs and a triage process (one person decides, three review); their pain is the time it takes and **telling their own customers** what a vulnerability means. Smaller teams have neither. The site speaks to both: "stop reading CVEs that don't affect you" and "give your customers an answer".

---

## 1. Hard rules (keep from before)

- Static Astro site, no client framework. JS only where a page needs it (theme toggle, mobile menu, the SBOM check, the pricing switch).
- Lighthouse ≥ 95 in every category on every page; keep `lhci` and the bundle-size budget (raise the font budget only as section 2 allows).
- Accessibility: WCAG 2.2 AA, keyboard everywhere, visible focus, `prefers-reduced-motion` honoured.
- CSP stays strict and generated at build (`scripts/postbuild.mjs`). Add only the origins this prompt needs (section 9).
- **Honesty rules for copy:** no customer logos, no testimonials, no accuracy percentages, no "trusted by". We have none of those yet. Features not shipped are labelled "In development" and never shown as available. ENISA submission is manual (the ENISA Single Reporting Platform has no API): say so.
- No URLs to the app are hard-coded in pages: one config module (section 3).
- Content lives in `content/*.ts` modules as now; pages render them.

---

## 2. New design system

Rewrite `DESIGN.md` and `src/styles/tokens.css` from scratch for this system. Delete what no longer applies (blueprint theme, drafting grid, timeline scrub, draw-in drawings, the serif rules, the "no bold" rule, the "nothing centered" rule).

### Direction

Light, open, product-first. Think of modern developer-tool sites: a lot of white space, one clear headline, the product UI shown early, short sections that each say one thing. It must look like the same company as the portal, so it uses the portal's type and colour family (`cralabs/packages/ui/src/styles/theme.css`).

### Type

- **IBM Plex Sans** 400 / 500 / 600 for everything people read. **IBM Plex Mono** 400 for CVE ids, package names, versions, file names, numbers in data, code. Self-hosted woff2, Latin subset, `font-display: swap`. Remove Literata and Martian Mono and their fallbacks.
- Scale (fluid 360 → 1440 px):

| Role | Size | Weight | Line height | Tracking |
| --- | --- | --- | --- | --- |
| Hero H1 | 36 → 60 px | 600 | 1.08 | −0.02em |
| H2 | 28 → 40 px | 600 | 1.15 | −0.015em |
| H3 | 18 → 20 px | 600 | 1.35 | 0 |
| Lead | 18 → 20 px | 400 | 1.55 | 0 |
| Body | 16 → 17 px | 400 | 1.6 | 0 |
| Small / labels | 13 → 14 px | 500 | 1.45 | 0 |
| Eyebrow | 13 px | 500, uppercase | 1.4 | 0.06em |

### Colour

Light is the default. Dark follows `prefers-color-scheme` and the toggle, using the portal's dark values.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `bg` | `#ffffff` | `#121a26` | Page |
| `subtle` | `#f6f8fa` | `#162031` | Alternate section background, code blocks |
| `surface` | `#ffffff` | `#182234` | Cards, product previews |
| `line` | `#e3e8ee` | `#26334a` | Borders, dividers |
| `ink` | `#0f1b2d` | `#e7ebf0` | Text |
| `muted` | `#5b6673` | `#94a0b0` | Secondary text |
| `brand` | `#287580` | `#4fa9b5` | Primary buttons, links, active states |
| `brand-strong` | `#1f5f68` | `#6bbcc7` | Hover |
| `on-brand` | `#ffffff` | `#121a26` | Text on brand |
| `signal` | `#9a6412` | `#e9b44c` | Only urgency: KEV badge, deadline, timers |
| `ok` / `bad` / `review` | portal values | portal values | Status chips in product previews only |

Check every text pair for AA (4.5:1 body, 3:1 large). The logo mark keeps its own teal.

### Space, shape, depth

- Container 1120 px max, side gutter 20 → 32 px. Section padding 72 → 120 px vertical. Alternate `bg` / `subtle` between sections to separate them; no hairline-only separation.
- Radius: 8 px buttons and inputs, 12 px cards and previews, 999 px chips.
- Shadows: one soft shadow for the product preview only (`0 1px 2px rgb(15 27 45 / 0.04), 0 8px 24px rgb(15 27 45 / 0.06)`). Cards use a border, not a shadow.
- Buttons: primary = solid `brand`, 44 px high, 600 weight; secondary = `surface` with `line` border. Max two buttons side by side.
- Centered layouts are allowed (hero, CTA bands). Grids: 2 or 3 columns of cards, stacking to one on phones.
- Icons: `@lucide/astro`, 20 px, 1.75 stroke, `brand` or `muted`. No illustrations, no drawings.

### Motion

A 200 ms fade-up on load for the hero only. Hover transitions 120 ms. Nothing tied to scroll, nothing looping. Reduced motion turns it off.

### Product previews (the main visual)

The product is the picture. Build **HTML/CSS previews** of the real app (crisp, themeable, light on bytes), styled after `@zw/ui` and filled with real public data, not invented customers:

1. **Review queue**: a table of 5–6 findings for a product named "Demo — old Java libraries": `CVE-2021-44228` log4j-core 2.14.1 (KEV chip, "Report due in 23 h" in `signal`), a jackson-databind finding, a snakeyaml finding, two rows with "Not affected · auto-closed" and a confidence value, one "Needs review".
2. **Finding card**: Log4Shell with the three questions the model answers (Is the component in the build? Is the vulnerable code used? Can it be exploited?), each with an answer and a confidence bar, and the resulting VEX status with justification.
3. **VEX snippet**: 10–15 lines of CycloneDX VEX JSON in Plex Mono.

Mark previews `aria-hidden` with a text alternative next to them. If Artem drops real screenshots into `public/shots/` (PNG/WebP, 2×), offer them as an alternative in the hero, but ship the HTML previews first.

---

## 3. Links into the app

One module, `content/app.ts`:

```ts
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
```

Every link into the app carries `?ref=site-<place>` (e.g. `ref=site-hero`, `ref=site-pricing-growth`) so we can count which button works. Check that the app ignores unknown query params on `/register` and `/login` (it validates `next` only; confirm nothing breaks).

---

## 4. Information architecture

Header: logo · Product · Free SBOM check · Pricing · Partners · Articles · (right) Log in · **Start free trial**. Mobile: menu sheet with the same items, "Start free trial" as a full-width button.

| Path | Status | Purpose |
| --- | --- | --- |
| `/` | rewrite | Sell Zyven Watch, send to trial or SBOM check |
| `/sbom-check` | new | Free check (section 5) |
| `/pricing` | new | Plans, trial, FAQ |
| `/partners` | new | For CRA consultants and firmware development companies |
| `/security` | new | Where data lives, what we store, what the model sees |
| `/cra` | rewrite | The CRA vulnerability-handling explainer, SEO page, ends with CTA |
| `/articles/**` | restyle | Unchanged URLs and content; end-of-article CTA |
| `/about` | rewrite, short | Who we are, contact |
| `/e-invoicing` | delete | 301 → `/` |
| `/404` | restyle | |

Footer: Product (Product, Free SBOM check, Pricing, Security) · Company (About, Partners, Articles, RSS) · Legal (links from `app.legal`) · "Zyven Labs LLC · Wyoming, USA · Team in Tbilisi, Georgia · EU-hosted" · email.

---

## 5. Home page (`/`)

Copy below is a draft in our voice: plain, specific, no hype. Improve the wording, keep the claims.

**1. Hero** (centered, `bg`)
- Eyebrow: `For the EU Cyber Resilience Act`
- H1: **Know which vulnerabilities actually affect your product.**
- Lead: Zyven Watch checks your product's components against new vulnerabilities every day, decides which ones really apply, and explains why. You review only what's uncertain, and get the VEX and CRA report drafts ready.
- Buttons: **Start free trial** (`app.register`, ref `site-hero`) · **Check your SBOM free** (`/sbom-check`; while the flag is off: "Talk to the founder" → mailto).
- Under the buttons, small `muted`: `14 days free, no card · EU-hosted · No source code needed`
- Below: the review-queue preview, full container width, with the soft shadow.

**2. Deadline strip** (`subtle`, one line, centered)
`24-hour reporting of exploited vulnerabilities: in force since 11 Sep 2026` · `Full CRA application: 11 Dec 2027 — <N> days` (N computed at build, corrected client-side daily; keep the existing `src/lib/status.ts` logic, restyle).

**3. The problem** (H2 + 3 cards)
- H2: Hundreds of new vulnerabilities a week. Most don't affect you. Someone still has to decide.
- Card "Noise": A scanner lists every CVE in every dependency. Your engineers spend hours proving that most of them don't apply.
- Card "The 24-hour clock": Since 11 September 2026, an actively exploited vulnerability in your product must be reported to ENISA within 24 hours.
- Card "Your customers ask": OEMs, distributors and buyers want to know if they're affected, in writing. A VEX document is that answer.

**4. How it works** (4 numbered steps, horizontal on desktop)
1. **Add your product.** Upload an SBOM (CycloneDX or SPDX). Code-context from your CI is in development.
2. **We watch it every day.** Every new advisory from OSV and the CISA KEV list is matched against your components.
3. **Each match gets a decision.** Is the component in the build, is the vulnerable code used, can it be exploited — answered with a confidence level. Sure: closed with a reason. Unsure: it goes to your review queue. Known-exploited: never closed automatically.
4. **You get the paperwork.** VEX in CycloneDX and CSAF, and drafts of the 24h / 72h / 14-day CRA reports with deadline timers. You submit to ENISA yourself; their platform has no API.

**5. Product detail** (two rows, text + preview, alternating sides)
- Row A, finding card preview: "Decisions you can check" — every decision shows the three answers, the confidence and the justification that goes into the VEX. Override with one key and a comment.
- Row B, VEX snippet preview: "An answer for your customers" — VEX in CycloneDX and CSAF, per product version. Trust page and customer notices: **In development** chip (portal spec `2026-10-01-trust-notices-design.md`; switch the chip off when it ships).

**6. What's included** (grid of 6 small items with icons)
Daily matching (OSV, KEV, EPSS) · Automatic applicability decisions · Review queue with keyboard shortcuts · VEX: CycloneDX + CSAF · CRA report drafts and timers · SBOM quality report with concrete fixes.

**7. Who it's for** (3 cards)
- Hardware and IoT makers — firmware on FreeRTOS, Zephyr, Linux, vendor SDKs.
- Software vendors — desktop, plug-ins, self-hosted and SaaS products sold in the EU.
- CRA consultants and firmware studios → link to `/partners`.

**8. Data and trust** (`subtle`, 3 short points + link to `/security`)
Servers in the EU (Netherlands) · We never need or store your source code · DPA and sub-processor list published.

**9. Pricing teaser**: "From €149 a month. 14 days free, no card." → `/pricing`.

**10. Free SBOM check band** (brand-tinted, centered): "Not ready for a trial? Check one SBOM for free." → `/sbom-check`. Hidden while the flag is off.

**11. Latest articles** (3 cards, existing data).

**12. Founder note** (short, with photo slot optional): "We're two engineers in Tbilisi. If you want a guided pilot for a hardware product, write to me directly." + email + copy button (keep `EmailCopy`).

Page meta: title `Zyven Watch — CRA vulnerability triage, VEX and report drafts`, description ≤ 155 chars. JSON-LD: `Organization` + `SoftwareApplication` (applicationCategory `SecurityApplication`, offers from the pricing module).

---

## 6. Other pages

### `/sbom-check` (new)

Behind `app.sbomCheckEnabled`. When off, the page renders a short "Coming this month" state with a mailto, is `noindex`, and is not in the nav or sitemap.

When on:
- H1 "Check your SBOM for free". Lead: what you get, in one sentence. Privacy line above the drop zone: "The file is processed in memory and deleted right after the check. No sign-up."
- Drop zone + file button. Accept `.json` (CycloneDX 1.4–1.6, SPDX 2.3 JSON), max 5 MB; validate size and JSON client-side before upload.
- `POST app.sbomCheckApi` (multipart, field `file`). Response schema in `cralabs/docs/public-sbom-check-brief.md`. Show a progress state; handle 400 (unreadable file — show the parser's message), 413, 429 ("Too many checks from your network, try again in an hour"), 5xx.
- Results, in this order:
  1. Summary row: components · ecosystems · matchable components (have purl + version) as "x of y" · known vulnerabilities · of which KEV.
  2. **SBOM quality**: each issue with count and the concrete fix (the API returns them).
  3. **Vulnerabilities**: severity counts, then a table of the top 20 (CVE/GHSA id in mono, package@version, severity, KEV chip, fixed version).
  4. CTA card: "{n} of these need a decision. Zyven Watch decides most of them automatically and watches this product every day." → **Start free trial** (`ref=site-sbom-check`).
- Nothing about the file is stored client-side either. No analytics event contains file data.

### `/pricing` (new)

Render from `content/pricing.ts`, values taken from `cralabs/docs/stripe-catalog.md` (check it again before building; it is the source of truth):

| | Starter | Growth | Scale |
| --- | --- | --- | --- |
| Monthly | €149 | €449 | €1,190 |
| Yearly | €1,490 | €4,490 | €11,900 |
| Products | 1 | 5 | 20 |
| Findings / month | 2,000 | 15,000 | 60,000 |
| Seats | 1 | 5 | Unlimited |

- Month / year switch (yearly = "2 months free"). Growth marked "Most teams". Every plan includes everything in section 5 item 6.
- Prices exclude VAT. 14-day trial, no card, on signup; billing starts when the trial ends.
- Buttons go to `app.register?ref=site-pricing-<plan>`.
- Below: "Hardware company? Ask for a guided pilot." → mailto.
- FAQ (6–8): What counts as a product / a finding? What happens after the trial? Can I cancel? Do you need our source code? Where is data stored? Do you submit reports to ENISA for us? Do you offer invoices with VAT ID? What if we exceed the limit?

### `/partners` (new)

For CRA consultants and firmware development companies.
- H1 "Partner with Zyven Watch". Lead: your CRA project ends; vulnerability handling doesn't. Give your clients a tool that keeps it running, and stay in the loop.
- What partners get: their clients on Zyven Watch; partner access to client organisations as a member (exists today); **20% of what each referred client pays, for as long as they pay** (set in `content/partners.ts` as `revenueSharePercent: 20`); early input on the roadmap.
- Who fits: CRA / product-security consultancies, embedded and firmware studios, EU representatives for non-EU makers.
- CTA: email the founder (no form; the site has `form-action 'none'`).

### `/security` (new)

Facts only, each verified against `cralabs` (ARCHITECTURE.md, legal pages, `.env.prod.example` variable names — never read secret values):
- Hosting: application and database in the EU (Netherlands), behind Cloudflare.
- What we store: SBOMs, findings, decisions, VEX documents, account data. Never source code.
- The decision model: accessed through a model API provider; it receives component names, versions and advisory text, never source code. Name the provider exactly as the portal's sub-processor page does.
- Tenant isolation (row-level security), encryption in transit, backups, data deletion on request, security contact. Link DPA and sub-processors.
- If a fact can't be verified in the code or docs, leave it out.

### `/cra` (rewrite)

Keep the URL (it has links and some ranking). Turn it into "The CRA's vulnerability-handling duties, in plain terms": what applies since 11 Sep 2026 (24h / 72h / 14 days), what applies from 11 Dec 2027 (SBOM, vulnerability handling process, security updates, technical file), what a VEX is and who asks for it, where Zyven Watch fits. Keep sources and dates exact (reuse what `content/cra.ts` already verified). Drop the research framing. End with the trial + SBOM-check CTA. Keep "Further reading" from articles.

### `/articles/**`

Restyle with the new system: readable measure (~70ch), Plex Sans body 17–18 px, code in Plex Mono on `subtle`. URLs, slugs, RSS and per-article files unchanged. Add one end-of-article CTA block: "Zyven Watch does this every day for your product." → trial (ref `site-article-<slug>`). Remove e-invoicing topics if any exist.

### `/about` (rewrite, short)

Two engineers in Tbilisi, what we built before (keep the existing facts), why the CRA, contact. Name only Artem; `site.cofounderFirstName` stays `null` (Artem's decision, 2026-10-01).

---

## 7. Remove e-invoicing

Delete `src/pages/e-invoicing.astro`, `content/e-invoicing.ts`, the `InvoiceToData` / `FourCorners` illustrations, e-invoicing lanes and status items, OG image, nav and footer entries, Lighthouse URL, tests. Add `redir /e-invoicing / 301` (and `/e-invoicing.html`) to `deploy/server/Caddyfile` and `public/_redirects`. Remove the timeline component and its scripts if nothing else uses them (the deadline strip replaces it).

---

## 8. SEO

- Titles and descriptions per page, unique. Primary terms: "CRA vulnerability handling", "VEX", "SBOM vulnerability triage", "Cyber Resilience Act reporting 24 hours".
- Regenerate OG images (satori) in the new style: white, Plex Sans, logo, title, teal accent bar.
- Sitemap: add new pages (not `/sbom-check` while flagged off), drop `/e-invoicing`.
- JSON-LD: `SoftwareApplication` with `offers` on `/` and `/pricing`; `FAQPage` on `/pricing`; `Article` on articles (keep).
- Keep `searchVerification` hooks; Artem still has to add Search Console.

---

## 9. CSP and analytics

- `connect-src 'self' https://app.zyvenlabs.com` (for the SBOM check only; scope it to that page if the CSP build supports per-page policies, else site-wide).
- Analytics: **Cloudflare Web Analytics, approved by Artem.** Cookieless, no consent banner. Use the manual JS beacon with a site token kept in `content/site.ts` as `cloudflareAnalyticsToken: string | null`; while it is `null` no script is emitted (Artem creates the site in the Cloudflare dashboard → Web Analytics and pastes the token; do not enable Cloudflare's automatic injection, the CSP would block it). CSP additions: `script-src https://static.cloudflareinsights.com`, `connect-src https://cloudflareinsights.com`. Load the beacon `defer`, after everything else. The `ref` params on app links stay: they count signups by source inside the app, analytics counts visits and clicks.
---

## 10. Tests and checks

- Update `content/voice.test.ts`: the old rule "the site does not describe a product" flips; add rules: no "trusted by", no testimonials, no accuracy percentages, every "In development" feature carries the chip, no hard-coded `app.zyvenlabs.com` outside `content/app.ts`.
- Built-site tests: every page has one H1, a unique title/description, no links to `/e-invoicing`, all app links carry `ref=`.
- Lighthouse on `/`, `/pricing`, `/sbom-check`, `/cra`, `/articles`, one article. ≥ 95 each.
- Screenshots (`npm run shots`) of every page at 1440 × 900 and 390 × 844, light and dark, saved to `docs/visuals/v5/` for Artem to review **before** deploy.

---

## 11. Order of work

1. Design system: tokens, fonts, base components (Button, Card, Chip, Section, Header, Footer, ProductPreview). Rewrite `DESIGN.md`. Screenshot a kitchen-sink page for review.
2. Home.
3. Pricing.
4. Remove e-invoicing + redirects.
5. Security, Partners, About.
6. CRA rewrite, articles restyle + CTA.
7. SBOM check page (flag off), wired to the API contract; test against a local mock.
8. SEO, OG images, CSP, tests, Lighthouse.
9. Screenshots → stop and wait for Artem's review. Deploy only after his go-ahead.

Report at the end: what changed per page, anything you could not verify (left out or marked `TODO(artem)`), the Lighthouse scores, and the one manual step left for Artem (the Cloudflare analytics token).
