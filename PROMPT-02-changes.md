# Промпт 2: правки лендинга (футер, позиционирование, hero)

Как пользоваться: скопируй всё после черты в Claude Code в папке `zyvenlabs-fe`. Промпт ссылается на конкретные файлы проекта, агент их знает.

Одно замечание к пункту «про команду можно и припиздеть». Убрать «два инженера» и говорить о Zyven Labs как о компании, а о тебе как об основателе, это правильно и это в промпте есть. Выдумывать людей, клиентов, логотипы или цифры я в промпт не ставил: аудитория писем это CTO, которые за минуту откроют LinkedIn и увидят два профиля. Формулировка «engineering company» без указания численности решает задачу и ничем не грозит. Если всё же захочешь добавить выдуманных сотрудников, сделай это сам и осознанно, я такое не пишу.

---

# Changes to the Zyven Labs site, round 2

Three things to change. Read all of it first, then do it in the order below. Keep everything in `DESIGN.md` that is not explicitly changed here: the whiteprint/blueprint themes, Literata + Martian Mono, amber's three meanings, one weight, the timing-diagram timeline as the single signature element. Performance, accessibility and no-JS rules from the original brief still apply. Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` and `npm run size` at the end and paste the results.

## 1. Remove the build information from the footer

`src/components/Footer.astro` currently renders `Built with Astro · v0.1.0 · <commit>`. Remove that whole line. The footer's right column keeps only the "Switch theme" control. Delete `src/lib/build-info.ts` and `src/lib/build-info.test.ts`, remove `builtWith` from `content/site.ts`, and remove anything in `scripts/postbuild.mjs` or `astro.config.ts` that exists only to inject the version or commit hash. `humans.txt` stays, but strip the version and commit from it too if they are there. Nothing on the site should mention the framework or a version number.

## 2. Change the voice from "two engineers" to a company with a founder

Today the site says "two engineers" in the hero eyebrow, both meta descriptions, the About page, the company facts list and `humans.txt`. Replace that framing everywhere with this one:

- Zyven Labs is an engineering company based in Tbilisi that builds compliance tooling for product companies in the EU. Artem Gazukin is its founder. The site never states a headcount, never says "two", "small team", "just us" or "we don't have a product yet".
- It also never invents anything: no additional named people, no clients, no logos, no numbers, no testimonials. The rule is "don't count, don't fabricate".

Concrete edits, all copy final:

`content/site.ts`: add `founderTitle: 'Founder'`. Rename `partnerFirstName` to `cofounderFirstName` and its comment to say it is the co-founder's first name; it may stay `null`. Keep `founder`, `email`, `registeredIn`, `teamLocation`, `languages`.

`content/home.ts`:

- `meta.description`: "Zyven Labs builds tooling for product companies facing the EU Cyber Resilience Act and mandatory B2B e-invoicing, and talks to them before writing code."
- `hero.eyebrow`: "Zyven Labs · Tbilisi · Compliance tooling for EU product companies"
- `hero.headline` stays as is (fact roman, answer italic).
- `hero.sub`: "We build tooling for hardware and software makers facing the Cyber Resilience Act and mandatory e-invoicing, and we talk to them before we write code. If we emailed you, this page is why."
- `about.body`: "Zyven Labs is an engineering company in Tbilisi, founded by Artem Gazukin. Before this we built and ran a peer-to-peer delivery marketplace and a Slack-style collaboration tool with an extension system, and worked on customer-messaging and productivity products used by thousands of businesses. We work with companies across the EU in English." If `cofounderFirstName` is set, the first sentence becomes "…founded by Artem Gazukin and {name}."

`content/about.ts`:

- `meta.description`: "Zyven Labs is an engineering company in Tbilisi building tooling for the EU Cyber Resilience Act and mandatory e-invoicing."
- `meta.ogTitle`: "Zyven Labs. Compliance tooling for EU product companies."
- `now.body`: "We are working with small and mid-sized product companies in Europe on two new regulatory obligations, the [Cyber Resilience Act](/cra) and [mandatory B2B e-invoicing](/e-invoicing). The first tools are in development, and we validate every piece of them with the companies they are for."
- `company.facts`: replace the `Team` row with `{ term: 'Founder', detail: site.founder }` as the first row, then `Legal name`, `Registered in`, `Based in` (teamLocation), `Contact`. Drop the old `Founder` row so it is not duplicated. If `cofounderFirstName` is set, add `{ term: 'Co-founder', detail: name }` after Founder.

`src/pages/humans.txt.ts`: lines become `Founder: Artem Gazukin`, then `Co-founder: {name}` only if set, then location and contact. No "Engineer:" lines.

Long-form pages `content/cra.ts` and `content/e-invoicing.ts`: search for "two", "engineers", "we don't have", "no product" and rewrite those sentences in the same voice. Keep every regulatory fact and date untouched.

Update `content/content.test.ts` and any other test that asserts on the old wording. Update the "Two readers" paragraph in `DESIGN.md` only if it references the two-engineers copy; otherwise leave the design doc alone.

## 3. Make the hero worth looking at

The current hero (`src/components/Hero.astro`) is eyebrow, headline, sub, two actions, status strip. It reads well and looks like a well-set page of text. It does not make anyone stop. Fix that with one visual anchor that belongs to this site's system, not with more effects.

Build two variants behind a query parameter (`?hero=a`, `?hero=b`; default stays the current one until I choose), screenshot both with Playwright at 1440×900 and 390×844 in both themes, put the eight PNGs in `docs/hero-variants/`, and tell me which you'd ship and why. Then I pick, you remove the switch and the losing variant.

Variant A, "The dimension". The hero's anchor is the number of days until full CRA application (11 Dec 2027), set in Martian Mono at a very large size (clamp between roughly 5rem on phones and 16rem at 1440 px), tabular, weight 400, in `graphite` so it sits behind the headline in hierarchy even though it is the biggest thing on the page. Under it, in the data size, the dimension label: "days until full CRA application · 11 Dec 2027", and to its left a short amber tick, the same cursor mark the timeline uses for today. Layout: headline top-left as now, the number bottom-right, overlapping the headline's bottom edge by a line or so on desktop, stacked on mobile. On load the digits count from 0 to the value over 900 ms with the site's ease-out (odometer feel, digits only, no blur), once, and only when `prefers-reduced-motion` is not set; otherwise the final value renders immediately from the build-time number. The number updates client-side once per day using the existing `status.ts` logic; no new dependencies. The status strip stays but loses the "Full CRA application" item, since the hero now owns it.

Variant B, "The trace". Pull a fragment of the signature into the hero: the CRA lane of the timing diagram runs full-bleed behind the headline as a single SVG trace in `rule` color, with its steps at the real event positions and the amber today-cursor at the real position, and the trace continues visually into the timeline section below (same horizontal scale, same baseline offset, so scrolling feels like the diagram unrolling). On load the trace draws in left to right over 1200 ms with `stroke-dashoffset`, once, reduced-motion renders it static. A `film`-colored band sits behind the text block so the headline stays at full contrast over the trace. The strip stays as is. Keep the added SVG under 4 kB and the script under 1.5 kB gzipped; reuse `lib/timeline.ts` for positions rather than duplicating math.

Both variants: raise the headline's top size so it reaches about 96 px at 1440 px (currently 68), tighten its leading to 1.0, keep `text-wrap: balance`. Keep the eyebrow, sub and actions where they are. Do not add a third typeface, a gradient, a photo, particles or a second accent. Amber stays a mark, never text. The whole hero must still be readable with JavaScript disabled and must not shift layout when the number or trace appears (reserve the space).

## 4. When done

Paste: lint, typecheck, test and build output, `npm run size` numbers for `/`, the list of files you changed, and the hero recommendation with the screenshots' paths. Do not deploy.
