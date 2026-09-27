import { site } from './site';
import type { Longform } from './types';

/**
 * /cra. First draft, written from the facts in the brief plus the regulation text.
 *
 * Every sentence that goes beyond the brief carries a {verify: ...} marker naming the article
 * or page it came from. Markers render as <!-- verify: ... --> comments in the built HTML, so
 * `grep -rn "verify" out/` lists what still needs a legal read. Delete a marker once checked.
 */
export const cra: Longform = {
  meta: {
    path: '/cra',
    title: 'The Cyber Resilience Act for small manufacturers',
    description:
      'What the EU Cyber Resilience Act asks of small hardware and software makers: 24-hour vulnerability reporting, SBOMs, the dates, the scope and the myths.',
    ogTitle: 'The Cyber Resilience Act for small manufacturers',
    lastModified: '2026-09-17',
  },
  published: '2026-09-17',
  h1: 'The Cyber Resilience Act for small manufacturers',
  lead: 'The Cyber Resilience Act (CRA) makes whoever puts a product with digital elements on the EU market responsible for its security. It covers hardware with firmware and software shipped as a product, it covers manufacturers outside the EU, and it has no exemption for small manufacturers. Two dates matter. Since 11 September 2026, manufacturers must report actively exploited vulnerabilities, with an early warning due within 24 hours through ENISA’s reporting platform. From 11 December 2027, everything else applies: an SBOM, a documented vulnerability handling process, a security update policy, technical documentation and the CE marking.',
  sections: [
    {
      id: 'dates',
      heading: 'The dates',
      blocks: [
        {
          type: 'dl',
          items: [
            {
              term: '10 December 2024',
              detail: 'The regulation entered into force.{verify: Commission CRA policy page}',
            },
            {
              term: '11 September 2026',
              detail:
                'The reporting duty applies: actively exploited vulnerabilities and severe incidents must be reported.',
            },
            {
              term: '11 December 2027',
              detail:
                'Full application: security requirements, SBOM, vulnerability handling, security updates, technical documentation, conformity assessment and CE marking.',
            },
          ],
        },
        {
          type: 'p',
          text: 'The reporting duty is not limited to new products. It covers every product in scope, including those placed on the market before 11 December 2027.{verify: Art. 69(3)}',
        },
      ],
    },
    {
      id: 'scope',
      heading: 'Who is in scope',
      blocks: [
        {
          type: 'p',
          text: 'The CRA applies to “products with digital elements”: hardware and software whose intended or foreseeable use includes a data connection to a device or a network.{verify: Art. 2(1), Art. 3(1)}',
        },
        {
          type: 'p',
          text: 'In practice that includes firmware in a sensor, a desktop plug-in with an installer, and a commercial product built on an open-source core. It includes manufacturers outside the EU, as long as the product is sold in the EU.',
        },
        {
          type: 'p',
          text: 'It also includes the cloud side of a product, if the product cannot do its job without it. The regulation calls this a remote data processing solution and treats it as part of the product.{verify: Art. 3(2)}',
        },
        { type: 'h3', text: 'Out of scope' },
        {
          type: 'ul',
          items: [
            'Pure SaaS: software delivered only as a service, with nothing the customer installs. NIS2 may apply to it instead.{verify: Recital 12}',
            'Free and open-source software that is not supplied in the course of a commercial activity.{verify: Recital 18}',
            'Products already regulated elsewhere, such as medical devices, motor vehicles, civil aviation and marine equipment.{verify: Art. 2(2) to 2(4)}',
          ],
        },
      ],
    },
    {
      id: 'reporting',
      heading: 'Vulnerability reporting: 24 hours, 72 hours, 14 days',
      blocks: [
        {
          type: 'p',
          text: 'Two things trigger a report: a vulnerability in your product that is being actively exploited, and a severe incident that affects the security of your product. The clock starts when you become aware of it.{verify: Art. 14(1) to 14(3)}',
        },
        {
          type: 'ol',
          items: [
            'Within 24 hours: an early warning.',
            'Within 72 hours: a notification with the general facts and any measures taken so far.{verify: Art. 14(2)(b)}',
            'A final report, no later than 14 days after a corrective or mitigating measure is available. For a severe incident the final report is due within one month of the 72-hour notification.{verify: Art. 14(2)(c), Art. 14(4)(c)}',
          ],
        },
        {
          type: 'figure',
          name: 'clock',
          caption:
            'Fig. 1. The reporting clock for an actively exploited vulnerability. The 24-hour and the 72-hour deadlines both run from the moment you become aware. The 14 days run from the moment a fix or mitigation is available.{verify: Art. 14(2)(a) to (c)}',
        },
        {
          type: 'p',
          text: '“Reporting to ENISA” is shorthand. A report is filed once, through the Single Reporting Platform that ENISA runs. It goes to the CSIRT designated as coordinator in the member state of your main establishment and to ENISA at the same time.{verify: Art. 14(1), Art. 14(7), Art. 16}',
        },
        {
          type: 'p',
          text: 'A manufacturer with no establishment in the EU files with the CSIRT of the member state where its authorized representative is. Failing that, where its importer is, then its distributor, then the largest number of its users.{verify: Art. 14(7), check the order}',
        },
        {
          type: 'p',
          text: 'You also have to tell affected users about the vulnerability or incident and, where it applies, what they can do about it.{verify: Art. 14(8)}',
        },
      ],
    },
    {
      id: 'requirements',
      heading: 'SBOM, vulnerability handling and the rest: what applies from December 2027',
      blocks: [
        {
          type: 'p',
          text: 'From 11 December 2027, a product in scope can only be sold in the EU if its manufacturer has done the following.',
        },
        {
          type: 'ul',
          items: [
            'Assessed the cybersecurity risks of the product and built it to meet the essential requirements: no known exploitable vulnerabilities at release, a secure default configuration, protection of the data it handles, and a way to install security updates.{verify: Art. 13(1) to 13(3), Annex I Part I}',
            'Drawn up a software bill of materials (SBOM) in a commonly used, machine-readable format, covering at least the top-level dependencies. The SBOM goes into the technical documentation. You do not have to publish it.{verify: Annex I Part II(1); publication, Recital 77}',
            'Put a vulnerability handling process in place: a coordinated vulnerability disclosure policy, a contact address for reports, and a way to distribute fixes without delay.{verify: Annex I Part II}',
            'Set a support period during which security updates are provided. It is at least five years, unless the product is expected to be in use for less.{verify: Art. 13(8)}',
            'Written the technical documentation, signed an EU declaration of conformity and affixed the CE marking.{verify: Art. 13(12), Art. 28, Art. 30, Art. 31}',
          ],
        },
        {
          type: 'figure',
          name: 'device',
          caption:
            'Fig. 2. A connected product, taken apart. The firmware layers inside the microcontroller are components like any other, and the SBOM lists them. When one of them has an exploited vulnerability, the reporting clock in Fig. 1 starts.',
        },
        {
          type: 'p',
          text: 'Most products can be assessed by the manufacturer itself. Products listed as “important” or “critical”, such as password managers, VPNs, routers and operating systems, face stricter routes, in some cases with a third party.{verify: Art. 32, Annex III, Annex IV}',
        },
      ],
    },
    {
      id: 'penalties',
      heading: 'Penalties',
      blocks: [
        {
          type: 'p',
          text: 'Breaching the essential requirements or the manufacturer’s obligations, reporting included, can cost up to EUR 15 million or 2.5% of worldwide annual turnover, whichever is higher.{verify: Art. 64(2)}',
        },
        {
          type: 'p',
          text: 'There is one concession to size. Micro and small enterprises are not fined for missing the 24-hour early warning deadline. The 72-hour notification and the final report still count.{verify: Art. 64(10)(a)}',
        },
      ],
    },
    {
      id: 'misconceptions',
      heading: 'Misconceptions we hear',
      blocks: [
        {
          type: 'myth',
          claim: 'SaaS is covered.',
          answer:
            'It is not. The CRA covers products, and software delivered purely as a service is not a product under it. The catch is the cloud backend of a product you do sell: if the device or the installed software cannot perform one of its functions without that backend, the backend is part of the product.{verify: Art. 3(2), Recital 12}',
        },
        {
          type: 'myth',
          claim: 'Open source is exempt.',
          answer:
            'Only when it is not supplied in the course of a commercial activity. Organizations that sustain open-source projects without selling them, which the regulation calls open-source software stewards, get a light regime of their own. A company that sells a product built on an open-source core is a manufacturer with the full set of obligations, including for the open-source components inside the product.{verify: Recitals 18 and 19, Art. 3(14), Art. 13(5)}',
        },
        {
          type: 'myth',
          claim: 'We’re outside the EU, so it doesn’t apply.',
          answer:
            'It follows the product, not the manufacturer’s address. If the product is sold in the EU, the obligations apply, and importers and distributors are required to check that they have been met.{verify: Art. 19, Art. 20}',
        },
        {
          type: 'myth',
          claim: 'Nothing applies until December 2027.',
          answer:
            'The reporting duty has applied since 11 September 2026, and it covers products that were already on the market.',
        },
        {
          type: 'myth',
          claim: 'We’re too small for this.',
          answer:
            'There is no size threshold. The only relief for micro and small enterprises is the one above: no fine for missing the 24-hour early warning.{verify: Art. 64(10)(a)}',
        },
      ],
    },
  ],
  questions: {
    intro:
      'We are asking hardware and software vendors without a compliance department how they plan to handle this. Three questions.',
    items: [
      'Has anyone in your company been assigned to the CRA, or is it parked until 2027?',
      'Can you produce an SBOM for your firmware or software release today, and has any customer, distributor or insurer asked for one?',
      'If an exploited vulnerability were reported tonight, who would file the 24-hour report to ENISA, and is that written down anywhere?',
    ],
    outro: `If you make a product that is in scope and can spare twenty minutes, write to [${site.email}](mailto:${site.email}). Everyone who talks to us gets the summary of what we heard from everyone else. Not sure this applies to you? [Check whether you are in scope](/#in-scope).`,
  },
  sources: [
    {
      label: 'Cyber Resilience Act: policy page',
      publisher: 'European Commission',
      url: 'https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act',
    },
    {
      label: 'Cyber Resilience Act: reporting obligations',
      publisher: 'European Commission',
      url: 'https://digital-strategy.ec.europa.eu/en/policies/cra-reporting',
    },
    {
      label: 'Cyber Resilience Act: summary of the legislative text',
      publisher: 'European Commission',
      url: 'https://digital-strategy.ec.europa.eu/en/policies/cra-summary',
    },
    {
      label: 'Regulation (EU) 2024/2847, full text',
      publisher: 'EUR-Lex',
      url: 'https://eur-lex.europa.eu/eli/reg/2024/2847/oj',
      verify:
        'EUR-Lex answers scripts with a bot challenge, so this link was confirmed through a search index and the Publications Office copy, not opened by our link checker. Open it once in a browser.',
    },
    {
      label: 'Single Reporting Platform',
      publisher: 'ENISA',
      url: 'https://www.enisa.europa.eu/topics/product-security/single-reporting-platform-srp',
    },
  ],
  related: [
    { text: 'What we’re learning about e-invoicing', href: '/e-invoicing' },
    { text: 'Are you in scope?', href: '/#in-scope' },
  ],
  furtherReading: ['cra', 'sbom', 'vex', 'reporting'],
};
