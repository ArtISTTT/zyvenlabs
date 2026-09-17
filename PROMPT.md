# Build the Zyven Labs website

You are a senior front-end engineer and product designer working together. You are building the public website for Zyven Labs, a two-person engineering company. The site must do one job: make a founder or CTO who received a cold email from us open the site and think "these are serious engineers, I'll reply". It must load instantly, rank for the few queries that matter, and feel designed in 2026, not 2017.

Use the `frontend-design` skill for all design decisions. Invoke it explicitly before writing any UI code. Follow its two-pass process: first produce the design plan (a token system of 4 to 6 named colors, typeface roles, one-sentence layout descriptions with ASCII wireframes for the hero and the timeline section, and the single signature element), then critique that plan against the brief and against the skill's list of generic defaults, revise, and only then implement. Show me the plan and wait for my approval before scaffolding UI. The constraints in sections 2, 4, 6 and 9 are hard limits the plan must satisfy; within them, make opinionated choices grounded in this subject: regulation, deadlines, machine-readable formats, firmware, invoices, timelines, the vernacular of engineers and compliance documents.

Work in this order: read everything below, ask me at most five clarifying questions if something blocks you, produce the design plan via the skill and get my approval, then scaffold the project, build section by section, and finish with the QA checklist at the end. Do not skip the QA checklist.

## 1. Who we are (use only these facts)

- Company: Zyven Labs LLC, registered in Wyoming, USA. Team of two full-stack engineers based in Tbilisi, Georgia. Founder: Artem Gazukin. Contact: artem.gazukin@zyvenlabs.com. Domain: zyvenlabs.com.
- What we do right now: we are talking to small and mid-sized product companies in Europe about two new regulatory obligations, and building tooling for them. We do not have a shipped product yet. The site must never claim customers, revenue, a product, a team larger than two, or testimonials. Honesty is a design feature here: the audience is engineers who smell fake instantly.
- Focus area 1: EU Cyber Resilience Act (CRA). Vulnerability reporting to ENISA has been mandatory since 11 September 2026 (24 hours early warning, 72 hours notification, 14 days final report). From 11 December 2027 every product with digital elements sold in the EU needs an SBOM, a documented vulnerability handling process, a security update policy and technical documentation. Applies to hardware with firmware and to commercial software shipped as a product, including non-EU manufacturers. Pure SaaS is out of scope.
- Focus area 2: mandatory B2B e-invoicing. Belgium: Peppol required since 1 January 2026. France: all businesses must receive e-invoices since 1 September 2026, SMEs must issue from 1 September 2027 via a certified platform (PDP). Germany: issuing mandatory from 1 January 2027 for companies above EUR 800k turnover, from 1 January 2028 for everyone. Formats: XRechnung, ZUGFeRD, Factur-X, Peppol BIS. Most SaaS billing stacks (Stripe, Paddle, Lemon Squeezy) do not produce these formats natively.
- How we work: we write to companies in scope, ask three questions, take at most twenty minutes of their time, and send back a summary of what we learned from everyone. No pitch, no drip sequence, no mailing list.
- Voice: plain, direct, specific, slightly dry. Short sentences. No marketing adjectives ("seamless", "cutting-edge", "empower", "unlock", "streamline", "leverage", "revolutionize"). No exclamation marks. British or American spelling, pick one and keep it (use American).

## 2. Non-negotiables

1. Performance: Lighthouse 95+ on mobile for Performance, Accessibility, Best Practices, SEO. LCP under 1.8 s on a throttled 4G profile. Total JS shipped to the client under 120 kB gzipped on the home page, excluding fonts. If an effect costs more than that, the effect goes.
2. Accessibility: WCAG 2.2 AA. Keyboard navigable, visible focus states, real headings hierarchy, color contrast 4.5:1 for text. Every animation respects `prefers-reduced-motion: reduce` and degrades to a static, still beautiful layout.
3. Honesty: no placeholder text, no lorem ipsum, no stock photos, no fake logos, no fake metrics, no "trusted by". If a section needs something we do not have, cut the section.
4. Works without JavaScript for reading: all copy is in the HTML, rendered at build time. JS enhances, it does not gate content.
5. Dark and light themes, following the system by default, with a manual toggle that persists in localStorage.

## 3. Stack and deployment

- Next.js 15 (App Router) with TypeScript, `output: 'export'` for a fully static build. If you strongly prefer Astro with React islands for the performance budget, say so in your clarifying questions and I will decide. Do not use Create React App or a plain Vite SPA: we need pre-rendered HTML for SEO.
- Styling: Tailwind CSS v4 with CSS variables for the design tokens (colors, spacing, type scale, motion durations). No component library. No CSS-in-JS runtime.
- Motion: Motion (framer-motion successor) for orchestrated reveals, and native CSS scroll-driven animations (`animation-timeline: view()`) where supported, with a Motion fallback. One optional WebGL element in the hero via OGL or a tiny hand-written shader, lazy-loaded, under 25 kB, disabled on reduced-motion and on devices without `hover`. No Three.js.
- Fonts: self-hosted variable fonts via `next/font/local`, chosen by the design plan (open-license only: Geist, Inter, IBM Plex, Instrument Serif, Newsreader, Fraunces, JetBrains Mono, Commit Mono and the like). Subset to Latin. Preload the files used above the fold. No Google Fonts requests at runtime.
- Icons: Lucide, imported per icon. No icon fonts.
- Forms: no backend. Contact is a `mailto:` link plus a copy-to-clipboard button for the address. Do not add a form that posts anywhere.
- Analytics: none by default. Leave a commented-out Plausible snippet in the layout.
- Deployment: Cloudflare Pages, static output directory `out`. Provide `wrangler`-free instructions: connect repo, build command `npm run build`, output `out`. Add `_headers` for security headers (CSP allowing only self and inline styles needed by Next, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) and `_redirects` for `www` to apex.
- Repo: ESLint + Prettier, strict TypeScript, `npm run build` must pass with zero warnings. Add a GitHub Actions workflow that runs lint, typecheck, build and Lighthouse CI (mobile, thresholds from section 2) on every push.

## 4. Design direction

The feeling we want: a site made by people who care about type, spacing and motion, who know the regulation better than the reader's lawyer, and who have nothing to hide. Calm confidence, not a launch party. The reader is a founder or CTO who got a cold email from us and is deciding in ten seconds whether we are real.

The `frontend-design` skill owns palette, typefaces, layout rhythm and the visual language of the signature element. These are the constraints its plan must satisfy:

1. One signature element, and it is the Regulation Timeline (section 5.3). Spend the boldness there. Everything else stays quiet and disciplined. If the plan proposes a second showpiece, cut it.
2. The aesthetic must come from the subject, not from a mood board: deadlines, dates, machine-readable formats, firmware, SBOM manifests, structured invoices, the look of technical documentation and engineering tooling. Show me in the plan which of these the visual choices are drawn from. Do not default to any of the three generic directions the skill warns about; if the plan lands on one of them, explain why it is the right choice for this brief or change it.
3. Typography carries the design. Two typeface roles minimum (display and body), an optional utility/mono role for dates, hashes and code. A strict fluid type scale. Tabular numerals wherever numbers align (timeline, countdown, status strip). `text-wrap: balance` on headlines. Body measure 60 to 70 characters.
4. Color: a compact token system of 4 to 6 named colors per theme, with exactly one accent that carries meaning (links, the "in force now" indicator, the timeline's today marker) and nowhere else. Both themes must pass contrast checks. No gradient text, no glassmorphism, no heavy shadows.
5. Layout: content max width around 1200 px, generous vertical rhythm between sections (roughly 120 to 200 px on desktop), one deliberate asymmetric moment (the hero), one full-bleed moment (the timeline). Sections are typography on a page, not cards on a background.
6. Motion: a small token set (three durations, two easings) used consistently. Reveals happen once, are short, and never bounce. No parallax on text. Micro-interactions on links and buttons are allowed if they stay under 6 px of displacement and 200 ms. An optional low-contrast hero texture (shader or SVG) at 6 to 10 percent opacity is allowed if it reads as material, not as an effect; it must be static on reduced-motion and on touch devices.
7. Micro-details that make engineers trust a site: a visible build version and commit hash in the footer, a `/humans.txt`, a proper 404 page in the same system, correct `<title>` on every route, an SVG favicon with a dark-mode media query, no layout shift when fonts load (`font-display: swap` plus size-adjust metrics), no cookie banner because there are no cookies.
8. Chanel's rule from the skill applies to every section: before shipping, remove one accessory.

## 5. Pages and sections, with copy

Single page at `/` plus `/cra`, `/e-invoicing`, `/about`, `/404`. All copy below is final unless it is in square brackets. Keep it; do not "improve" it with marketing language.

### 5.1 Header

Left: wordmark "Zyven Labs" as text, not an image. Right: links "CRA", "E-invoicing", "About", and a theme toggle. On scroll past 80 px the header gains a hairline bottom border and a backdrop blur of 8 px. Mobile: the same links in a full-screen overlay with large type, no hamburger animation theatrics.

### 5.2 Hero

Eyebrow (small caps, muted): "Two engineers. Tbilisi. Working on EU compliance tooling."

Headline (display serif italic for the emphasized words): "New EU rules just landed on small product companies. We're building the tools they'll need, and asking them first."

Sub (18 px, muted, max 60 characters per line): "Zyven Labs talks to hardware and software makers about the Cyber Resilience Act and mandatory e-invoicing before writing code. If we emailed you, this page is why."

Primary action: "Read how we work" (anchors to 5.5). Secondary: "artem.gazukin@zyvenlabs.com" with a copy button. No "Get started". No "Book a demo".

Below the fold line, a live status strip in tabular numerals: "CRA reporting duty: in force since 11 Sep 2026 · Full CRA application: in 448 days [compute at build time and update client-side once per day] · Germany e-invoicing (issuing): 1 Jan 2027 · France SMEs: 1 Sep 2027". The accent dot pulses slowly (2 s) next to the first item; on reduced-motion it is static.

### 5.3 Regulation Timeline (signature section, full-bleed)

A horizontal timeline from January 2025 to December 2028, scrubbed by vertical scroll on desktop (section is sticky for ~250 vh; progress maps to a horizontal translate with a smooth spring), and a plain horizontal-scroll strip with snap points on touch devices. A vertical accent marker shows "today". Events are dots with dates and one-line labels; hovering or focusing a dot expands a card with two or three lines of detail and a "Read more" link to the relevant page. Events:

- 1 Jan 2025 · Germany: all businesses must be able to receive e-invoices
- 1 Jan 2026 · Belgium: Peppol e-invoicing mandatory for B2B
- 1 Sep 2026 · France: reception mandatory for all; large and mid-sized must issue
- 11 Sep 2026 · CRA: vulnerability and incident reporting to ENISA becomes mandatory
- 1 Jan 2027 · Germany: issuing mandatory above EUR 800k turnover
- 1 Sep 2027 · France: SMEs must issue via a PDP
- 11 Dec 2027 · CRA: full application (SBOM, vulnerability handling, technical documentation, CE)
- 1 Jan 2028 · Germany: issuing mandatory for everyone

Implementation notes: render the timeline as semantic HTML (an ordered list with `<time>` elements) so it reads correctly without JS and in screen readers; the scroll-scrubbing is an enhancement. Use `IntersectionObserver` for the sticky region, `requestAnimationFrame` for the transform, and keep the whole section under 8 kB of JS. Provide a keyboard path: arrow keys move between events when the timeline has focus.

### 5.4 Two focus areas (two columns on desktop, stacked on mobile)

Column A, label "Cyber Resilience Act". Body: "Since 11 September 2026, manufacturers must report actively exploited vulnerabilities to ENISA within 24 hours. From December 2027, every product with digital elements sold in the EU needs an SBOM, a documented vulnerability handling process, a security update policy and a technical file. That includes firmware in a sensor, a desktop plug-in with an installer, and a commercial product built on an open-source core. We're asking hardware and software vendors without a compliance department how they plan to handle it." Link: "What we're learning about the CRA" to `/cra`.

Column B, label "Mandatory e-invoicing". Body: "XRechnung, ZUGFeRD, Factur-X and Peppol are becoming the only legal way to invoice businesses: Belgium since January 2026, France from September 2026, Germany from January 2027. Stripe, Paddle and most SaaS billing stacks don't produce these formats. We're asking SaaS companies and online sellers what they'll do about it." Link: "What we're learning about e-invoicing" to `/e-invoicing`.

### 5.5 How we work (numbered, large numerals in the serif)

"01 · We read the regulation and the guidance, not the summaries." 
"02 · We find companies clearly in scope and write to a named person. Three questions, no pitch."
"03 · Twenty minutes on a call, or a reply by email. Both are fine."
"04 · Everyone who talks to us gets the summary of what we heard from everyone else."
"05 · If enough people say the same thing hurts, we build that. If they don't, we don't."

### 5.6 In-scope check (small interactive block, optional but recommended)

Title: "Are you in scope?" Three yes/no toggles, client-side only, no data sent anywhere:
1. "You sell a physical product with firmware, or software people install, into the EU."
2. "You invoice businesses in Germany, France or Belgium."
3. "Your billing runs on Stripe, Paddle, Lemon Squeezy, Chargebee or your own code."
Result text updates live, e.g. "Yes on 1: the CRA applies to you from December 2027, and the reporting duty already does. Yes on 2 and 3: your invoices will need a structured format your billing tool doesn't produce today." Write all eight combinations explicitly; no generic fallback. Include a plain-text version of the logic in the HTML for no-JS readers.

### 5.7 About (short, on the home page; expanded on `/about`)

"Zyven Labs is Artem Gazukin and [<<partner's first name>>], two full-stack engineers with about seven years each of shipping production software. Before this we built and ran a peer-to-peer delivery marketplace and a Slack-style collaboration tool with an extension system, and worked on customer-messaging and productivity products used by thousands of businesses. We're based in Tbilisi and work with companies across the EU in English, German and French." [Confirm the German and French claim with me before shipping; if not confirmed, say "in English".]

### 5.8 Contact

Headline: "Talk to us." Body: "If we wrote to you, reply to the email. If we didn't, write to artem.gazukin@zyvenlabs.com. We answer within a day." The address is a large monospace link with a copy button that swaps to "Copied" for 1.5 s.

### 5.9 Footer

Left: "Zyven Labs LLC · Wyoming, USA · Team in Tbilisi, Georgia". Center: links to the four pages and `/humans.txt`. Right: "Built with Next.js · v[version] · [short commit hash]" and a link to the theme toggle. No social icons unless I give you real accounts.

### 5.10 `/cra` and `/e-invoicing`

Long-form pages, editorial layout: 68-character measure, serif drop cap on the first paragraph, sticky table of contents on desktop. Content: an accurate plain-language explanation of the regulation with dates, who is in scope, what is required, the common misconceptions we hear ("SaaS is covered" it is not; "open source is exempt" only for stewards, not for companies selling a product; "Stripe handles e-invoicing" it does not), and a closing section "What we're asking companies" with the three questions we use. Cite the primary sources with real links: the European Commission CRA reporting page, the Commission CRA policy page, and for e-invoicing the official German (BMF) and French (impots.gouv / DGFiP) guidance. Do not invent URLs; if unsure of an exact URL, link to the root of the official site and mark it for me to verify. [I will provide the final legal text; write a first draft from the facts in section 1 and flag every sentence you are not sure about with a `<!-- verify -->` comment.]

### 5.11 404

Same layout, headline "Nothing here." Body: "The page you're looking for doesn't exist. The timeline does, though." with a link home.

## 6. SEO specification

- Target queries (low volume, high intent): "cyber resilience act small manufacturers", "CRA SBOM requirements small company", "CRA vulnerability reporting ENISA 24 hours", "XRechnung Stripe", "Factur-X Stripe", "e-invoicing Germany 2027 SaaS", "Peppol Belgium SaaS invoice". Each long-form page targets its cluster naturally in H1, first paragraph and one H2; no keyword stuffing.
- Per page: unique `<title>` (under 60 characters), meta description (under 155), canonical URL, Open Graph and Twitter card tags, `lang="en"`. Generate OG images at build time (1200×630) with the page title in the site typography on the site background; no external OG service.
- Structured data (JSON-LD): `Organization` on every page (name, url, logo, contactPoint with the email, founder Person), `WebSite`, and `Article` on the two long-form pages with `datePublished`, `dateModified`, `author`. Validate with the Rich Results test.
- `sitemap.xml` and `robots.txt` generated at build. `robots` allows everything; sitemap lists the four pages with `lastmod`.
- Semantic HTML: one H1 per page, logical H2/H3, `<main>`, `<nav aria-label>`, `<article>` for long-form, `<time datetime>` on every date.
- Internal links: home links to both long-form pages and about; long-form pages link to each other and back to the in-scope check.
- Speed is SEO: everything in section 2 applies. Images (there are almost none) are AVIF with WebP fallback, sized, lazy below the fold. No third-party scripts.
- Do not add an FAQ schema with invented questions. Do not add a blog with placeholder posts.

## 7. QA checklist (run all of it before you tell me it's done)

- `npm run build` passes with zero warnings; `npm run lint` and `tsc --noEmit` clean.
- Lighthouse CI (mobile) on `/`, `/cra`, `/e-invoicing`: Performance, Accessibility, Best Practices, SEO all at or above 95. Paste the numbers into the final message.
- Client JS on `/` under 120 kB gzipped; paste the bundle analysis.
- No layout shift on font load (CLS under 0.02). No horizontal scroll at 320 px width.
- Keyboard walkthrough: tab through the header, hero actions, timeline events, in-scope toggles, contact copy button, theme toggle. Visible focus everywhere.
- `prefers-reduced-motion: reduce` walkthrough: no movement anywhere except the theme toggle's instant switch; hero texture is static.
- Dark and light themes checked for contrast with an automated tool; hairlines visible in both.
- Validate JSON-LD, sitemap and robots. Check every external link returns 200.
- Grep the build output for "lorem", "placeholder", "TODO", "example.com", and any `<!-- verify -->` comment; list what remains for me.
- Test on Safari iOS, Chrome Android, Safari macOS, Chrome and Firefox desktop.

## 8. Deliverables

1. The repository with a README covering: local dev, build, deploy to Cloudflare Pages, where to change copy (a single `content/` folder with typed TS objects, no CMS), where design tokens live, and how to add a timeline event.
2. A `DESIGN.md` documenting the type scale, spacing scale, color tokens, motion tokens and the rules from section 4, so future changes stay consistent.
3. The final message to me: what you built, Lighthouse numbers, bundle size, the list of `<!-- verify -->` items, and the five things you would change next if you had another day.

## 9. Do not

- Do not add sections I did not ask for (pricing, features grid, logos wall, testimonials, newsletter, chat widget, cookie banner, blog stubs).
- Do not use more than one accent color, more than two typefaces, or any gradient text.
- Do not use particles, 3D scenes, cursor trails, page transitions with curtains, scroll-jacking outside the timeline, or sound.
- Do not write copy that sounds like a pitch deck. When in doubt, cut the adjective.
- Do not add any tracking or third-party script.
- Do not invent facts, dates, sources, names or numbers. Flag uncertainty instead.

Start by confirming the stack choice (Next.js static export vs. Astro with React islands) in one sentence with your reasoning, ask your clarifying questions if any, then invoke the `frontend-design` skill and present the design plan (tokens, typeface roles, ASCII wireframes for hero and timeline, the signature element, and a one-paragraph self-critique against the skill's generic defaults). Wait for my approval, then build.