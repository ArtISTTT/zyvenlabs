# PROMPT-04 — Articles, SEO and the landing update

**For:** the agent working on `zyvenlabs-fe`
**Date:** 2026-09-27
**Depends on:** `PROMPT.md`, `PROMPT-02-changes.md`, `PROMPT-03-visuals.md`, `DESIGN.md`, `README.md`. Everything in those still holds unless this file says otherwise.

---

## 0. What changed since PROMPT-03

Zyven Labs is now building a product. Working name **Zyven Watch**: continuous vulnerability triage for products under the EU Cyber Resilience Act. A customer uploads or connects the composition of their product (SBOM); the service matches every new advisory against it, auto-dismisses the non-applicable ones with a calibrated decision model, queues the rest for an engineer, publishes a VEX document (CycloneDX and CSAF), and prepares the 24h / 72h / final CRA report drafts. Submission to ENISA stays manual because the ENISA platform has no API.

The site's job changes in two stages, and this prompt covers both:

- **Stage 1 (now):** add an articles section and start publishing. The home page keeps its discovery voice; it only gains an articles entry point. Do **not** describe the product on the site yet.
- **Stage 2 (after the pilot, on a separate go-ahead):** reframe the home page around Zyven Watch, add a product page and a pricing page. Section 6 describes it so the article work does not paint us into a corner, but do not build Stage 2 until told.

Two things are worth more than the rest of this document: **the articles must be technically deeper than what already ranks**, and **everything built here must survive the Stage 2 reframe without rework**.

---

## 1. Why articles, and what kind

Cold email converts roughly one paying customer per 80–100 emails. Search brings people who already have the problem. "Cyber Resilience Act" is heavily searched, but the ranking content is legal summaries and vendor checklists. The engineer who has to *do* the work — build the SBOM, decide whether a CVE applies, fill in the 24-hour form — finds thin material.

Competitors already publish "how to generate an SBOM" pieces (Stack Canary, CRA Evidence, complycra.eu, sbom-management.de; 3,000–4,500 words each, with commands and CI templates). We do not win by writing the fifth one. We win on three things they do not have:

1. **The step after the SBOM.** Daily triage, applicability decisions, VEX justifications, reachability in embedded code. This is the product's territory and nobody writes it well.
2. **Original data.** We will run twelve months of advisories against Zephyr and other open firmware and publish what came out: how many matches, how many were real, why the rest were not. Numbers nobody else has.
3. **Public artifacts.** A maintained, downloadable VEX for Zephyr releases. People will link to a file long before they link to an opinion.

Every article therefore has one of three shapes: a **how-to** that ends in a working artifact (a command that ran, a file that validates), a **decision guide** (how to choose between concrete options, with the wrong choices named), or a **data piece** (what we measured, with the method). No "what is the CRA" explainers — `/cra` already covers that and it stays the pillar.

---

## 2. Constraints (unchanged rules, restated where they bite)

- **Voice.** Same as the site: plain, specific, no marketing adjectives, no "we're excited". First person plural. Claims that go beyond what we verified carry a `{verify: …}` marker. `content/voice.test.ts` stays green and gains the article modules.
- **No product pitch inside articles.** An article may end with one sentence and a link ("We built Zyven Watch to do this continuously — try it on your SBOM"), only after Stage 2. Until then the CTA is the existing contact block and the RSS/email subscribe (see 3.4).
- **Performance budget stays.** Articles are text and line drawings. No embeds, no third-party scripts, no images that are screenshots of terminals — terminal output is a `<pre>` block. Lighthouse thresholds in `lighthouserc.json` apply to `/articles` and to one article page (add both to the LHCI URL list).
- **CSP.** No new inline scripts beyond what `scripts/postbuild.mjs` already hashes. If an article needs interactivity, it does not.
- **Fonts and drawings.** Same typefaces; figures follow "Drawings" in `DESIGN.md`. Each article may have at most one drawing; most have none.
- **Design tokens** are unchanged; the new mark from the brand set is out of scope for this prompt (the logo swap is a separate task).

---

## 3. Build: the articles section

### 3.1 Content model

Extend the content system rather than adding a Markdown collection: the `Longform` type, the rich inline markup, the `verify` markers and the tests are the reason the site reads the way it does.

```ts
// content/types.ts — additions
export interface Article extends Longform {
  slug: string;                // "zephyr-sbom-that-scanners-can-read"
  kind: 'howto' | 'guide' | 'data';
  topics: Topic[];             // 1–3 from a fixed list
  readingMinutes: number;      // computed in a test, asserted against the copy
  updated?: ISODate;           // set on material revision; shown as "Updated"
  canonical?: string;          // only when the piece was first published elsewhere
  series?: { id: string; part: number };
  faq?: { q: string; a: Rich }[];   // renders as a section and as FAQPage JSON-LD
}
export type Topic = 'cra' | 'sbom' | 'vex' | 'reporting' | 'embedded' | 'data';
```

Articles live in `content/articles/<slug>.ts`, one module each, exported through `content/articles/index.ts` which sorts by `published` descending. Add an `articles.test.ts` that checks: slug matches filename, `meta.path === '/articles/' + slug`, title ≤ 60, description ≤ 155, at least one source, `readingMinutes` within ±1 of words/220, no two articles share a title.

### 3.2 Routes

| Route | What |
| --- | --- |
| `/articles` | Index. Title, one-line description, date, reading time, topic labels. Newest first. Filter by topic via plain links (`/articles?topic=vex` is fine as static filter pages: build `/articles/topic/<topic>`). |
| `/articles/<slug>` | The article, on `Longform.astro`, with additions from 3.3. |
| `/articles/rss.xml` | RSS 2.0 with full text (`content:encoded`). Also `<link rel="alternate" type="application/rss+xml">` in `Base.astro`. |
| `/og/articles/<slug>.png` | OG image via the existing generator; the large line is `meta.ogTitle`, the small line is the topic labels. |

Sitemap gains every article with `lastmod = updated ?? published`; the index page gets `lastmod` of the newest article.

### 3.3 Article page anatomy (top to bottom)

1. Breadcrumb: Home → Articles → topic. `BreadcrumbList` JSON-LD.
2. Topic labels, `published`, `updated` if set, reading time. Mono, as data.
3. H1, lead paragraph with drop cap (existing).
4. Table of contents for articles with ≥ 4 sections: a plain list of anchors, no script.
5. Body. Code blocks in mono, no syntax highlighting library; commands in one block, output in the next, labelled "Output" in graphite.
6. FAQ section if `faq` is set (H2 "Questions people ask", each Q as H3). Emits `FAQPage` JSON-LD.
7. Sources (existing block).
8. Author line: "Written by Artem Gazukin, founder of Zyven Labs" with a link to `/about`. Adds `author: { '@type': 'Person', name, url }` to the `Article` node — search engines weigh a named author; the organization stays as `publisher`.
9. Related: two links chosen in content, not computed.
10. Subscribe row (3.4) and the existing contact block.

### 3.4 Subscribe

No mailing-list vendor yet. Ship two things: the RSS link, and a `mailto:` line "Email us the word *articles* and we'll send new ones" — it fits the site's voice and costs nothing. Replace with a real form when a mailer exists (the product will have one).

### 3.5 Home and navigation (Stage 1)

- `nav` gains `{ label: 'Articles', href: '/articles' }` between E-invoicing and About. Footer likewise.
- Home gains one section between "How we work" and "About": heading "What we're writing", the three newest articles as title + one line, a link to `/articles`. No drawing.
- `/cra` and `/e-invoicing` gain a "Further reading" list under Sources with the relevant articles, once at least two exist per page.

### 3.6 SEO mechanics checklist

- Canonical on every page (exists); article `canonical` override when set.
- `hreflang`: prepare `Base.astro` to emit `hreflang` pairs from a `translations` field on `PageMeta`; leave empty until `/de/` exists (section 7).
- Titles: `<Article title> — Zyven Labs`; the H1 is the title without the suffix.
- One H1, H2s for sections, H3s inside. No skipped levels (there is a test for the built HTML's heading order; add it).
- Every internal link uses the site-relative path; every external link to a source opens in the same tab with `rel="noopener"`; no `nofollow` on sources.
- Images: none except drawings (inline SVG) and the OG image. If a drawing carries meaning, the caption says it in words.
- `robots.txt` unchanged; the articles index is linked from the home page so it is crawled without a submission.
- After launch: register the site in Google Search Console and Bing Webmaster Tools, submit the sitemap, and note the verification token in `README.md` under a new "Search" heading. (Artem does the registration; the agent adds the meta tag when given it.)

---

## 4. The article program

Twelve pieces in publication order. The order matters: the first three are writable today from public sources, the middle ones need the pilot's tooling, the data pieces need the pilot's results. One per week is the cadence; two in the first week to make the index look alive.

Target queries are what an engineer types, checked against what currently ranks. "Why we win" says what the piece has that the ranking pages lack.

### 4.1 `vex-justification-which-one` — *guide* — topics: vex, cra

**Title:** Which VEX justification applies? A decision guide for "not affected"
**Queries:** vex justification, vex not_affected justification, cyclonedx vex justification examples, vulnerable_code_not_in_execute_path
**Why we win:** ranking pages list the enum; none show how to pick between `vulnerable_code_not_present` and `vulnerable_code_not_in_execute_path` on a real case, or what evidence each one needs to hold up in an audit.
**Outline:** Why the status alone is not enough → The five justifications, each with: what it claims, what evidence supports it, a real advisory where it applied, the mistake people make → `under_investigation` is a status, not an excuse: how long is acceptable → A one-page decision table → How this maps to CSAF 2.0 (`flags` and `product_status`) → FAQ: "Can I say not affected if I just never call the function?", "Does a compiler flag count as an inline mitigation?"
**Artifact:** a downloadable decision table (HTML table on the page; also linked as CSV).
**Related:** 4.2, 4.5.

### 4.2 `cra-24-hour-early-warning-what-to-write` — *how-to* — topics: reporting, cra

**Title:** The CRA 24-hour early warning: what to write, field by field
**Queries:** cra early warning 24 hours, enisa single reporting platform, cra article 14 early warning template, actively exploited vulnerability report
**Why we win:** the law firms explain the deadlines; nobody walks through the actual form. We will have filed test entries and know the fields.
**Outline:** What triggers the clock (and what does not) → The three submissions and what each needs to contain → The early warning, field by field, with a filled example for a fictional sensor firmware → What "becoming aware" means in practice and how to timestamp it → The EU Login prerequisite: set it up now, not at hour 20 → Who else you have to tell (users, downstream) → A checklist to print → FAQ.
**Artifact:** the filled example as a downloadable text file.
**Note:** everything about the platform's fields carries `{verify: …}` until we have filed in it ourselves. Publish only once verified.

### 4.3 `zephyr-sbom-that-scanners-can-read` — *how-to* — topics: sbom, embedded

**Title:** A Zephyr SBOM your vulnerability scanner can actually read
**Queries:** zephyr sbom, west spdx, zephyr cyclonedx, zephyr sbom cra
**Why we win:** the existing 4,500-word posts explain `west spdx` and stop where it gets hard: the SPDX output lacks PURLs and CPEs, so scanners match nothing. We show the enrichment end to end with real output, and the matching numbers before and after.
**Outline:** What `west spdx` gives you (real output, trimmed) → Why a scanner finds zero vulnerabilities in it → Adding identifiers: module manifests → PURLs, with a script we publish → Converting to CycloneDX and validating → Running it against OSV: before/after counts → What is still missing (vendor HAL blobs, Kconfig-pruned code) and what to do → FAQ.
**Artifact:** the enrichment script in a public repository under Zyven Labs (`zephyr-sbom-enrich`), MIT.
**Drawing:** one — the enrichment pipeline as a datasheet-style flow.

### 4.4 `does-this-cve-affect-my-firmware` — *guide* — topics: vex, embedded

**Title:** Does this CVE affect my firmware? Four questions before you answer
**Queries:** cve affects my product, vulnerability applicability firmware, vulnerable function not called, reachability embedded
**Why we win:** search results are academic papers and product pages. We give the working engineer a four-question procedure (component present → vulnerable code compiled in → reachable at runtime → preconditions met) and show how each question is answered from the build, with Kconfig and the linker map as evidence.
**Outline:** The four questions → Evidence per question, with commands → Worked example on a real Zephyr advisory → When to stop and say "affected" → Recording the answer so it survives an audit → FAQ.
**Related:** 4.1, 4.3. This is the product's core logic, written as a manual method.

### 4.5 `csaf-vs-cyclonedx-vex-for-cra` — *guide* — topics: vex, cra

**Title:** CSAF or CycloneDX VEX? What to publish for the CRA, and to whom
**Queries:** csaf vs cyclonedx vex, csaf vex cra, cyclonedx vex vs openvex, vex format cra
**Why we win:** comparison posts compare features; we say who asks for which (German public buyers and BSI expect CSAF; supply-chain tooling expects CycloneDX), how to produce both from one source, and how to host a CSAF provider (`provider-metadata.json`).
**Artifact:** the same statement rendered in both formats, downloadable.

### 4.6 `platformio-and-cmake-sbom` — *how-to* — topics: sbom, embedded

**Title:** SBOMs for PlatformIO and plain CMake firmware, where no tool exists
**Queries:** platformio sbom, cmake sbom firmware, sbom without package manager, embedded c sbom
**Why we win:** nothing ranks for PlatformIO SBOM at all. Most small manufacturers are here, not on Yocto.
**Outline:** What "component" means when there is no package manager → PlatformIO: `platformio.ini` and `lib_deps` → a CycloneDX list, with versions pinned → CMake with `FetchContent` and vendored `lib/` folders: what you can and cannot recover → A manifest convention we recommend for vendored code → Validation → FAQ.
**Artifact:** a small script, same repository as 4.3.

### 4.7 `twelve-months-of-advisories-vs-zephyr` — *data* — topics: data, embedded, vex

**Title:** We matched twelve months of advisories against Zephyr. Here is what was real.
**Queries:** (this is a link magnet, not a query target) zephyr vulnerabilities 2026, firmware vulnerability false positives
**Why we win:** original numbers. How many advisories matched a component in a Zephyr release, how many were actually applicable, the distribution of justifications, the median time from advisory to a decision. Method published in full.
**Needs:** the pilot's pipeline and the labelled set from phase 0.
**Syndication:** this is the piece to submit to Hacker News, Zephyr's community channels and Hackaday.

### 4.8 `public-vex-for-zephyr` — *data* — topics: vex, embedded, data

**Title:** A maintained VEX for Zephyr releases, free to use
**Why:** the artifact is the point. A page explaining what it is, how it is produced, how often it is updated, and the stable URLs (`vex.zyvenlabs.com/...`). Every manufacturer building on Zephyr can cite it.
**Needs:** the pilot's publishing path.

### 4.9 `how-calibrated-is-automatic-triage` — *data* — topics: data, vex

**Title:** How often is automatic triage right? Our calibration numbers
**Why:** the trust argument for the product, written as a measurement: stated confidence vs observed accuracy on human-reviewed cases, the error rate in the dangerous direction, and what we refuse to automate (KEV, CVSS ≥ 9). Publish the honest number even if it is unflattering; that is the credibility.
**Needs:** phase 0 results.

### 4.10 `cra-vulnerability-handling-process-that-fits-on-one-page` — *guide* — topics: cra, reporting

**Title:** A CRA vulnerability handling process that fits on one page
**Queries:** cra vulnerability handling process, cra annex I part II, coordinated vulnerability disclosure policy template
**Why we win:** the requirement (Annex I Part II) is a list; we turn it into a one-page process with owners, timers and the documents each step produces, sized for a company without a security team.
**Artifact:** the one-page process as a downloadable document.

### 4.11 `sbom-for-desktop-software-installers` — *how-to* — topics: sbom, cra

**Title:** The CRA covers your desktop app too: an SBOM for Electron, Qt and .NET installers
**Queries:** cra desktop software, electron sbom, cra software product sbom
**Why we win:** the embedded crowd is served; the desktop-software makers on our outreach list (audio plug-ins, developer tools) are not. Short, tool-specific.

### 4.12 `vulnerability-monitoring-without-a-security-team` — *guide* — topics: cra, vex

**Title:** Monitoring vulnerabilities in your product without a security team
**Queries:** vulnerability monitoring small manufacturer, cra small company, dependency-track vs
**Why we win:** honest comparison of doing it by hand, Dependency-Track, and a service; what each costs in hours per week. Written from the interview answers ("who does this at your company since September 11, and how many hours a week").
**Needs:** at least ten interview answers. This is the last piece and the first one that may mention the product plainly (Stage 2).

### Cross-cutting rules for the program

- Each article links to `/cra` once, in the first third, on the phrase "Cyber Resilience Act".
- Each how-to ends with a "What you have now" paragraph listing the artifacts the reader produced.
- Each piece names the specific article/annex of the regulation it relies on, with a link to the official text, and a `{verify}` marker until legal review.
- Word count is whatever the topic needs; the test is that nothing in it is padding. Expect 1,500–3,000.
- Dates and figures in mono, as everywhere on the site.

---

## 5. Publishing elsewhere

Two different things, handled differently.

### 5.1 Syndication (same text, elsewhere)

Republish the full text 7–14 days after it goes live on zyvenlabs.com, always with a canonical pointing back:

| Venue | How | Canonical |
| --- | --- | --- |
| dev.to | Repost with `canonical_url` in front matter; tags `embedded`, `security`, `cra` | supported |
| Medium | Import tool sets canonical automatically | supported |
| Hashnode | `canonical` field | supported |
| LinkedIn article (Artem's profile) | Excerpt of 300 words + link, not full text | n/a |

Pieces 4.1, 4.3, 4.4, 4.6 are the syndication candidates. Data pieces are not syndicated; they are submitted (5.3).

### 5.2 Contributed articles (original text, their site)

Editorial outlets do not accept republished text and do not link a canonical. Write a distinct piece per venue, 800–1,500 words, one link back to the relevant zyvenlabs.com article in the body and one in the bio. Pitch first; each has a written process:

| Venue | Audience | Process | Pitch |
| --- | --- | --- | --- |
| embedded.com | embedded engineers, global | "Contributing an article" page; pitch the editor | 4.4 as "Four questions before you mark a CVE not-affected" |
| Embedded Computing Design | same, more industrial | Content submission guidelines page | 4.6 |
| Elektor (EN/DE) | makers to professionals | editorial pitch | 4.3, later in German |
| all-electronics.de, elektroniknet.de | German industrial electronics | editorial pitch, German text | 4.2 in German, once verified |
| Heise Developer / iX | German developers | editorial pitch; hard to get, high value | 4.7 (data piece) |
| Golem.de | German tech press | news desk; pitch the data piece | 4.7 |
| The Embedded Kit, Interrupt (Memfault) | Zephyr-heavy audiences | guest post request | 4.3 |
| Open Regulatory Compliance WG (Eclipse ORC) | the people writing CRA guidance | join the working group, contribute to their SBOM/VEX guidance, be listed | ongoing |

### 5.3 Submissions and listings (no text, a link)

- Hacker News: "Show HN" for the public VEX (4.8) and the enrichment tool (4.3); the data piece (4.7) as a plain submission.
- Hackaday: tips line with 4.7 and 4.8.
- Zephyr: post 4.3 and 4.8 in the Zephyr Discord `#sbom` / security channels and the mailing list; propose 4.8 to the Zephyr security working group.
- r/embedded, r/netsec (data pieces only; read each subreddit's self-promotion rule first).
- Tool directories to be listed in, once Stage 2 is live: complycra.eu "CRA tools", distr.sh "CRA compliance tooling map", cyberresilienceact.eu free tools list.

### 5.4 Rules

- Never post the same text on two editorial venues.
- Everything under 5.2 and 5.3 is done by Artem by hand, with the text prepared by the content work here; the agent's job is the on-site piece and the syndication copies.
- Track each placement in `docs/placements.md`: venue, date, URL, canonical status.

---

## 6. Stage 2: the landing reframe (do not build yet)

So the article work does not conflict with it, this is the shape:

- **Home.** The hero states what Zyven Watch does in one sentence of fact and one of what the reader gets; the countdown stays. "Focus areas" becomes one product section and one "still researching" section for e-invoicing. "How we work" stays, shortened. Articles section stays.
- **`/watch`** (product page): the pipeline as a drawing in the site's datasheet style, the review queue described, the trust page linked, the honest limits stated (no ENISA auto-submission; US-hosted decision model with an EU fallback option).
- **`/pricing`**: the three plans from Stripe (Starter €149, Growth €449, Scale €1,190 per month, yearly at ten months), trial 14 days without a card, VAT note. Rendered from a content module, not hard-coded in the page.
- **`/trust`**: links to the calibration piece (4.9) and the public VEX (4.8).
- Articles gain the one-line product CTA at the end.
- The voice test rule about "not having a product" flips: the site then states that it has one.

The reframe waits for a working pilot and a first live screen to show; a product page with no product behind it is what the current site was built to avoid.

---

## 7. German

After six English pieces are live and indexed:

- Add `/de/` with `hreflang` pairs; translate `/cra`, then 4.1, 4.2, 4.4 and 4.10 — the four that German search actually asks for ("VEX Begründung", "CRA Frühwarnung 24 Stunden", "Schwachstelle betrifft Produkt", "Schwachstellenmanagement CRA Prozess").
- Translations are separate content modules under `content/de/`, not machine output pasted in; the agent drafts, Artem or a native reviewer edits, and the module carries `reviewedBy`.
- Site-level strings (nav, footer, contact) get a `de` variant in `content/site.ts`.

---

## 8. Cadence and measurement

- Week 1: build 3.1–3.6, publish 4.1 and 4.3 (4.3 needs the enrichment script to exist and run; if it does not yet, publish 4.1 and 4.2 with `verify` markers resolved).
- Then one article per week in the order of section 4, skipping pieces whose prerequisites are not met and returning to them.
- Search Console from day one. Report monthly in `docs/search.md`: impressions and clicks per article, queries we rank for that we did not target, pages with high impressions and low clicks (fix the title/description).
- Success in 90 days is not traffic; it is ten inbound emails from people with the problem, and three articles on page one for their target query.

---

## 9. Deliverables, in order

1. `content/types.ts` additions, `content/articles/` with `index.ts`, `articles.test.ts`; voice tests extended.
2. `/articles`, `/articles/<slug>`, topic pages, RSS, OG images, sitemap, JSON-LD (`Article` with Person author, `BreadcrumbList`, `FAQPage`), heading-order test.
3. Nav, footer, home section, "Further reading" on `/cra` and `/e-invoicing`.
4. LHCI URLs and the size budget covering the new pages; CI green.
5. Article 4.1 written and published. Article 4.3 drafted with the script; published when the script runs on a real Zephyr tree.
6. Syndication copies for 4.1 (dev.to front matter with canonical) in `docs/syndication/`.
7. `docs/placements.md` and `docs/search.md` created, empty but with headings.

Stop after 7 and report: what was built, what was published, what is blocked on verification, and the exact list of `{verify}` markers still open.
