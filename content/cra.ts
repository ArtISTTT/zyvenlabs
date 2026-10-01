import type { Longform } from './types';

/**
 * /cra. The CRA's vulnerability-handling duties, written from the regulation text. Rewritten for the
 * product site on 1 October 2026; the verified facts are unchanged.
 *
 * Every sentence that goes beyond the brief carries a {verify: ...} marker naming the article
 * or page it came from. Markers render as <!-- verify: ... --> comments in the built HTML, so
 * `grep -rn "verify" out/` lists what still needs a legal read. Delete a marker once checked.
 */
export const cra: Longform = {
  meta: {
    path: '/cra',
    title: 'CRA vulnerability handling and reporting, in plain terms',
    description:
      'The Cyber Resilience Act’s vulnerability duties: 24-hour reporting since September 2026, SBOM and vulnerability handling from December 2027, and VEX.',
    ogTitle: 'The CRA’s vulnerability-handling duties, in plain terms',
    lastModified: '2026-10-01',
  },
  published: '2026-09-17',
  h1: 'The CRA’s vulnerability-handling duties, in plain terms',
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
      heading: 'Since 11 September 2026: report exploited vulnerabilities in 24 hours',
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
      heading: 'From 11 December 2027: SBOM, vulnerability handling and the rest',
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
          type: 'p',
          text: 'Most products can be assessed by the manufacturer itself. Products listed as “important” or “critical”, such as password managers, VPNs, routers and operating systems, face stricter routes, in some cases with a third party.{verify: Art. 32, Annex III, Annex IV}',
        },
      ],
    },
    {
      id: 'vex',
      heading: 'What a VEX is, and who asks for one',
      blocks: [
        {
          type: 'p',
          text: 'A vulnerability scanner reads your SBOM and lists every published vulnerability in every component. Most of those do not affect the product: the vulnerable function is never called, the feature is compiled out, the attack needs access nobody has. A VEX (Vulnerability Exploitability eXchange) document says so, per vulnerability and per product version, in a machine-readable form: *not affected*, *affected*, *fixed* or *under investigation*, and for “not affected”, the reason.',
        },
        {
          type: 'p',
          text: 'The CRA does not use the word VEX. What it asks for is the work behind one: you have to know which vulnerabilities in your components actually affect the product, handle them without delay, and tell users about the ones that do.{verify: Annex I Part II(2) and (4), Art. 14(8)}',
        },
        {
          type: 'p',
          text: 'The people who ask for VEX are your customers. OEMs that build your module into their product, distributors and importers who have to check your conformity, and enterprise buyers whose own scanners flag your firmware. A VEX in CycloneDX or CSAF answers them in a format their tools read, so the same question doesn’t come back with every scan.',
        },
        {
          type: 'p',
          text: 'More detail: [which VEX justification applies](/articles/vex-justification-which-one).',
        },
      ],
    },
    {
      id: 'zyven-watch',
      heading: 'Where Zyven Watch fits',
      blocks: [
        {
          type: 'p',
          text: 'Zyven Watch does the daily part of this. You upload an SBOM; every day it matches new advisories from OSV and the CISA Known Exploited Vulnerabilities list against your components, decides for each match whether it applies, and explains why. Decisions it is sure about are closed with a justification; the rest wait in your review queue. Known-exploited vulnerabilities are never closed automatically and get a 24-hour timer.',
        },
        {
          type: 'p',
          text: 'The result is a CycloneDX VEX per product version. CSAF VEX and drafts of the 24-hour, 72-hour and final reports are in development. Reports are filed by you, on ENISA’s platform, which has no API.',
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
  related: [],
  furtherReading: ['cra', 'sbom', 'vex', 'reporting'],
};
