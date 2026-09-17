# Source check, 17 September 2026

What the first draft of `/cra` and `/e-invoicing` was checked against, how, and what came out
different from the original brief. Done with a script and a research pass, not by a lawyer. The
`{verify: ...}` markers in `content/cra.ts` and `content/e-invoicing.ts` point at the article or
page behind each sentence.

## Links

All 19 external links were requested with a browser user agent on 17 September 2026. Eighteen
returned 200. One did not:

- `https://eur-lex.europa.eu/eli/reg/2024/2847/oj` returns 202 with an AWS WAF JavaScript challenge
  to anything that is not a browser. The page exists (confirmed through a search index, and the text
  was read from the Publications Office copy at `http://publications.europa.eu/resource/celex/32024R2847`).
  Open it once in a browser.

Not linked, on purpose:

- The BMF letter of 15 October 2024. Its old URL now returns 404. The site links the FAQ and the
  amending letter of 15 October 2025 instead.
- FPS Finance (finance.belgium.be). Both relevant pages sit behind a CAPTCHA for scripts, so the
  site links einvoice.belgium.be, which says the same and can be checked.

## Where the brief and the sources differ

1. **"Report to ENISA" is shorthand.** Reports are filed once through the Single Reporting Platform
   that ENISA runs, and go to the CSIRT designated as coordinator in the manufacturer's member state
   and to ENISA at the same time (Art. 14(1), 14(7), 16). The home page keeps the brief's wording;
   `/cra` explains it.
2. **"14 days final report"** runs from the moment a corrective or mitigating measure is available,
   not from the incident (Art. 14(2)(c)). For severe incidents it is one month after the 72-hour
   notification (Art. 14(4)(c)).
3. **France renamed PDP to "plateforme agréée" (PA).** In DGFiP use since 2025, written into law by
   Law 2026-103, Art. 123, and Decree 2026-677 of 27 July 2026. The timeline label keeps the brief's
   "via a PDP"; its note and `/e-invoicing` give both names. Consider changing the label.
4. **Germany, "for everyone" from 2028** has exceptions: Kleinunternehmer (§ 34a UStDV), invoices up
   to EUR 250 gross, passenger tickets, some tax-exempt supplies.
5. **The mandates bind established businesses.** Germany: both parties established in Germany, which
   includes a fixed establishment that takes part in the supply; a foreign company that is merely
   VAT-registered is outside (UStG § 14(2), BMF FAQ question 3). France and Belgium are drawn the same
   way. The brief's in-scope statement 2, "You invoice businesses in Germany, France or Belgium", is
   therefore broader than the law. Every outcome with a yes on 2 now says so and links to the country
   sections. Consider rewording the statement itself.
6. **Paddle and Lemon Squeezy are merchants of record.** They issue the invoice to the end customer,
   so the e-invoicing duty for that invoice is arguably theirs, not the SaaS vendor's. Both only
   document PDF invoices. Lemon Squeezy announced on 28 January 2026 that it is moving users to Stripe
   Managed Payments, so date anything said about it. The home page sentence "Stripe, Paddle and most
   SaaS billing stacks don't produce these formats" is accurate as written.
7. **Stripe** confirms the claim in its own words: Stripe Invoicing "doesn't generate or transmit
   legally compliant e-invoice files on its own" (docs.stripe.com/invoicing/e-invoicing).

## Confirmed as written in the brief

CRA dates (entry into force 10 Dec 2024, Art. 14 from 11 Sep 2026, full application 11 Dec 2027,
Art. 71(2)); the reporting duty covers products placed on the market earlier (Art. 69(3)); pure SaaS
out of scope, remote data processing in (Art. 3(2), Recital 12); open source only when commercial,
stewards get a light regime (Recitals 18, 19); SBOM machine-readable, at least top-level dependencies
(Annex I Part II(1)); support period of at least five years (Art. 13(8)); fines up to EUR 15 million
or 2.5% (Art. 64(2)), with micro and small enterprises not fined for missing the 24-hour early
warning only (Art. 64(10)(a)). Germany: receive from 1 Jan 2025, issue from 1 Jan 2027 above
EUR 800,000 prior-year turnover, 1 Jan 2028 otherwise (UStG § 27(38)); XRechnung and ZUGFeRD from
2.0.1 except MINIMUM and BASIC-WL. France: live since 1 Sep 2026 with no postponement; SMEs and
micro-enterprises issue from 1 Sep 2027. Belgium: since 1 Jan 2026 over Peppol; the three-month
tolerance ended 31 March 2026 and was never a postponement. No change to any CRA date was found in
official sources up to September 2026.

## Could not verify

- Whether the Digital Omnibus (COM(2025) 837) has been adopted. It proposes a single entry point
  for incident reporting and does not move CRA dates.
- Any official French tolerance on sanctions in 2026. It appears in press coverage only, so the site
  does not mention it.
- "Peppol BIS as default, other EN 16931 formats by mutual agreement" in Belgium comes from an FPS
  Finance page that could only be read through a search snippet.

## Drawings (round 3), checked 17 September 2026

- **Invoice figure, EN 16931 codes.** BT-1 invoice number, BT-2 issue date, BG-4 seller, BT-27 seller
  name, BG-7 buyer, BT-44 buyer name, BG-25 invoice line, BG-22 document totals and BT-112 total with
  VAT were each confirmed on the matching element page of the Peppol BIS Billing 3.0 syntax
  documentation (`docs.peppol.eu/poacc/billing/3.0/syntax/ubl-invoice/...`), which names the business
  term for every element. EN 16931 itself is paywalled; Peppol BIS is a specification of it.
- **Device figure, amber label.** The brief for the drawing said "CVE reported: 24 h to ENISA". A CVE
  alone does not start the clock: the trigger is an actively exploited vulnerability (Art. 14(1)). The
  drawing says "exploited vulnerability: early warning within 24 h".
- **Reporting clock.** 24 h and 72 h both run from awareness (Art. 14(2)(a), (b)); the 14 days run from
  the availability of a corrective or mitigating measure (Art. 14(2)(c)). Two origins, so the axis is
  drawn with a break.
- **Four-corner figure.** Four corners is the Peppol model and also how French approved platforms
  exchange invoices. "France: platforms also report to the tax authority" and "DE: direct" carry a
  verify marker in the figure caption on `/e-invoicing`.
