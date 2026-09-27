import { site } from './site';
import type { Longform } from './types';

/**
 * /e-invoicing. First draft, written from the facts in the brief plus official guidance.
 *
 * Every sentence that goes beyond the brief carries a {verify: ...} marker naming its source.
 * Markers render as <!-- verify: ... --> comments in the built HTML, so `grep -rn "verify" out/`
 * lists what still needs a read by someone who knows the law. Delete a marker once checked.
 */
export const eInvoicing: Longform = {
  meta: {
    path: '/e-invoicing',
    title: 'E-invoicing mandates for SaaS: XRechnung, Factur-X, Peppol',
    description:
      'Germany from 2027, France and Belgium now: what mandatory B2B e-invoicing means for SaaS companies on Stripe or Paddle. XRechnung, Factur-X, Peppol.',
    ogTitle: 'Mandatory e-invoicing for SaaS: Germany, France and Belgium',
    lastModified: '2026-09-17',
  },
  published: '2026-09-17',
  h1: 'Mandatory e-invoicing for SaaS: Germany, France and Belgium',
  lead: 'Three EU countries now require structured electronic invoices between businesses, and a PDF attached to an email is not one. Belgium has required Peppol e-invoicing since 1 January 2026. In France, every business has had to receive e-invoices since 1 September 2026, and small and medium-sized companies must issue them from 1 September 2027. In Germany, issuing becomes mandatory on 1 January 2027 for companies above EUR 800,000 in turnover, and on 1 January 2028 for the rest. Stripe, Paddle and most SaaS billing stacks do not produce XRechnung, ZUGFeRD, Factur-X or Peppol invoices on their own.',
  sections: [
    {
      id: 'formats',
      heading: 'What counts as an e-invoice',
      blocks: [
        {
          type: 'p',
          text: 'In all three countries an e-invoice is structured data that software can read without a person, following the European standard EN 16931. A PDF is a picture of an invoice. It does not qualify.{verify: BMF FAQ; EN 16931}',
        },
        {
          type: 'figure',
          name: 'invoice',
          caption:
            'Fig. 1. The same invoice as a document and as data. BT and BG are the business terms and groups of EN 16931; every accepted format carries these same fields.',
        },
        {
          type: 'dl',
          items: [
            {
              term: 'XRechnung',
              detail:
                'Germany’s profile of EN 16931. Pure XML, with no visual part.{verify: xeinkauf.de}',
            },
            {
              term: 'ZUGFeRD',
              detail:
                'A PDF with the structured XML embedded in it, so a person and a machine read the same file. Germany accepts it from version 2.0.1, except the MINIMUM and BASIC-WL profiles.{verify: BMF FAQ}',
            },
            {
              term: 'Factur-X',
              detail:
                'The French name for the same hybrid format. Factur-X and ZUGFeRD are published jointly and are technically identical.{verify: FNFE-MPE and FeRD}',
            },
            {
              term: 'Peppol BIS Billing 3.0',
              detail:
                'A UBL XML invoice exchanged over the Peppol network, where sender and receiver each connect through an access point.{verify: docs.peppol.eu}',
            },
          ],
        },
      ],
    },
    {
      id: 'germany',
      heading: 'Germany: issuing from January 2027',
      blocks: [
        {
          type: 'p',
          text: 'Since 1 January 2025, every business established in Germany must be able to receive e-invoices. There are no exceptions to receiving.{verify: BMF FAQ, question 12}',
        },
        {
          type: 'p',
          text: 'Issuing becomes mandatory on 1 January 2027 for companies whose turnover in the previous calendar year was above EUR 800,000, and on 1 January 2028 for everyone else.{verify: UStG § 27(38)}',
        },
        {
          type: 'p',
          text: '“Everyone” has limits. Invoices up to EUR 250 gross, passenger tickets, some tax-exempt supplies and small businesses under the Kleinunternehmer scheme are exempt from issuing.{verify: UStDV § 33, § 34, § 34a; BMF letter of 15 October 2025}',
        },
        {
          type: 'p',
          text: 'The mandate covers supplies between businesses established in Germany. Established means a seat, a place of management, or a fixed establishment that takes part in the supply. A foreign company that is only registered for VAT in Germany is outside it.{verify: UStG § 14(2); BMF FAQ, question 3}',
        },
        {
          type: 'p',
          text: 'Accepted formats are XRechnung, ZUGFeRD from 2.0.1, and any other format that complies with EN 16931. There is no central platform to send through.{verify: BMF FAQ}',
        },
      ],
    },
    {
      id: 'france',
      heading: 'France: receiving since September 2026, SMEs issue from 2027',
      blocks: [
        {
          type: 'p',
          text: 'The French reform went live on 1 September 2026. From that date every business must be able to receive e-invoices, and large and mid-sized companies must issue them. Small and medium-sized businesses and micro-enterprises must issue from 1 September 2027.',
        },
        {
          type: 'p',
          text: 'Invoices do not travel by email. Each business picks an approved platform, a *plateforme agréée* (PA), which exchanges invoices with the other party’s platform and passes the data to the tax administration. Until 2025 these were called PDPs, *plateformes de dématérialisation partenaires*, and the older name is still in wide use.{verify: DGFiP; Law 2026-103, Art. 123; Decree 2026-677}',
        },
        {
          type: 'figure',
          name: 'corners',
          caption:
            'Fig. 2. The four-corner model. France (approved platforms) and Belgium (Peppol access points) both work this way. Germany requires no platform: the file may go straight from seller to buyer.{verify: DGFiP for the French reporting flow; BMF FAQ for Germany}',
        },
        {
          type: 'p',
          text: 'The mandate covers transactions between businesses established in France and subject to French VAT. Sales to consumers and cross-border sales fall under a separate duty, e-reporting.{verify: DGFiP}',
        },
        {
          type: 'p',
          text: 'Accepted formats are UBL, CII, and a mixed format that pairs structured data with a readable PDF, which in practice is Factur-X.{verify: DGFiP; AFNOR XP Z12-012}',
        },
      ],
    },
    {
      id: 'belgium',
      heading: 'Belgium: Peppol since January 2026',
      blocks: [
        {
          type: 'p',
          text: 'Since 1 January 2026, Belgian businesses subject to VAT must send each other structured e-invoices. The invoices travel over the Peppol network, and Peppol BIS is the default format. Other EN 16931 formats are allowed if both parties agree.{verify: einvoice.belgium.be; FPS Finance}',
        },
        {
          type: 'p',
          text: 'The tax authority applied a tolerance period for the first three months of 2026, for companies that could show they had taken reasonable steps in time. It ended on 31 March 2026 and was never a postponement.{verify: FPS Finance news of 18 December 2025}',
        },
      ],
    },
    {
      id: 'billing-tools',
      heading: 'Stripe, Paddle and XRechnung: where billing tools stand',
      blocks: [
        {
          type: 'p',
          text: 'Stripe’s documentation is direct about it: Stripe Invoicing “doesn’t generate or transmit legally compliant e-invoice files on its own.” The supported routes are a third-party app from the Stripe App Marketplace, or a custom integration built on webhooks. There is no native XRechnung, ZUGFeRD, Factur-X or Peppol output.{verify: docs.stripe.com/invoicing/e-invoicing, read on 17 September 2026}',
        },
        {
          type: 'p',
          text: 'Paddle and Lemon Squeezy are merchants of record. They are the seller on the invoice your customer receives, so the format of that invoice is theirs to fix, not yours. Their documentation describes PDF invoices and mentions none of the structured formats.{verify: Paddle and Lemon Squeezy docs, read on 17 September 2026}',
        },
        {
          type: 'p',
          text: 'If billing runs on your own code, the formats are open standards with public specifications. In France and Belgium you also need a route onto the network: an approved platform, or a Peppol access point.{verify}',
        },
      ],
    },
    {
      id: 'misconceptions',
      heading: 'Misconceptions we hear',
      blocks: [
        {
          type: 'myth',
          claim: 'Stripe handles e-invoicing.',
          answer:
            'It does not. Stripe says so in its own documentation and points to third-party apps instead.',
        },
        {
          type: 'myth',
          claim: 'A PDF is an e-invoice.',
          answer:
            'Not under these rules. An e-invoice is structured data under EN 16931. A PDF only qualifies as the readable half of a hybrid format such as ZUGFeRD or Factur-X.{verify: BMF FAQ}',
        },
        {
          type: 'myth',
          claim: 'It only starts in 2027.',
          answer:
            'Receiving is already mandatory in Germany, since 1 January 2025, and in France, since 1 September 2026. Belgium has been fully in force since 1 January 2026.',
        },
        {
          type: 'myth',
          claim: 'We sell into Germany, so the German mandate applies to us.',
          answer:
            'Only if you are established there. The German mandate covers supplies between businesses established in Germany, and the French and Belgian mandates are drawn the same way. Selling into a country from abroad does not by itself put you under its mandate.{verify: UStG § 14(2); DGFiP; FPS Finance}',
        },
      ],
    },
  ],
  questions: {
    intro:
      'We are asking SaaS companies and online sellers what they will do about it. Three questions.',
    items: [
      'How are your invoices to business customers generated today, and does that tool have a plan for XRechnung, ZUGFeRD, Factur-X or Peppol?',
      'Has a customer already asked for a structured e-invoice, and what did you send them?',
      'When the mandate applies to you, would you rather add a layer on top of your current billing, switch tools, or hand it to your accountant?',
    ],
    outro: `If this is on your desk and you can spare twenty minutes, write to [${site.email}](mailto:${site.email}). Everyone who talks to us gets the summary of what we heard from everyone else. Not sure this applies to you? [Check whether you are in scope](/#in-scope).`,
  },
  sources: [
    {
      label: 'FAQ on the mandatory e-invoice (E-Rechnung)',
      publisher: 'Bundesministerium der Finanzen',
      url: 'https://www.bundesfinanzministerium.de/Content/DE/FAQ/e-rechnung.html',
    },
    {
      label: 'BMF letter of 15 October 2025 on the mandatory e-invoice',
      publisher: 'Bundesministerium der Finanzen',
      url: 'https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Steuerarten/Umsatzsteuer/Umsatzsteuer-Anwendungserlass/2025-10-15-einfuehrung-obligatorische-e-rechnung.html',
    },
    {
      label: 'Umsatzsteuergesetz § 14, invoicing',
      publisher: 'Gesetze im Internet',
      url: 'https://www.gesetze-im-internet.de/ustg_1980/__14.html',
    },
    {
      label: 'Je passe à la facturation électronique',
      publisher: 'impots.gouv.fr (DGFiP)',
      url: 'https://www.impots.gouv.fr/professionnel/je-passe-la-facturation-electronique',
    },
    {
      label: 'List of approved platforms (plateformes agréées)',
      publisher: 'impots.gouv.fr (DGFiP)',
      url: 'https://www.impots.gouv.fr/je-consulte-la-liste-des-plateformes-agreees',
    },
    {
      label: 'Structured electronic invoices between companies are compulsory from 2026',
      publisher: 'einvoice.belgium.be',
      url: 'https://einvoice.belgium.be/en/article/structured-electronic-invoices-between-companies-are-compulsory-2026',
    },
    {
      label: 'Period of tolerance during the first three months of 2026',
      publisher: 'einvoice.belgium.be',
      url: 'https://einvoice.belgium.be/en/news/period-tolerance-during-first-three-months-2026',
    },
    { label: 'XRechnung', publisher: 'KoSIT', url: 'https://xeinkauf.de/xrechnung/' },
    { label: 'ZUGFeRD', publisher: 'FeRD', url: 'https://www.ferd-net.de/standards/zugferd' },
    {
      label: 'Factur-X',
      publisher: 'FNFE-MPE',
      url: 'https://fnfe-mpe.org/factur-x/factur-x_en/',
    },
    {
      label: 'Peppol BIS Billing 3.0',
      publisher: 'OpenPeppol',
      url: 'https://docs.peppol.eu/poacc/billing/3.0/',
    },
    {
      label: 'E-invoicing with Stripe Invoicing',
      publisher: 'Stripe documentation',
      url: 'https://docs.stripe.com/invoicing/e-invoicing',
    },
    {
      label: 'How Paddle handles VAT on your behalf',
      publisher: 'Paddle',
      url: 'https://www.paddle.com/help/sell/tax/how-paddle-handles-vat-on-your-behalf',
    },
    {
      label: 'Merchant of record',
      publisher: 'Lemon Squeezy documentation',
      url: 'https://docs.lemonsqueezy.com/help/payments/merchant-of-record',
    },
  ],
  related: [
    { text: 'What we’re learning about the CRA', href: '/cra' },
    { text: 'Are you in scope?', href: '/#in-scope' },
  ],
  // No "Further reading" yet: none of the planned articles is about e-invoicing, and `Topic` has no
  // e-invoicing topic. When one is planned, add the topic and list it here as `furtherReading`.
};
