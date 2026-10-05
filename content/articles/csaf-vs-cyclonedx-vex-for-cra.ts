import type { Article } from '../types';

const CRA = 'https://eur-lex.europa.eu/eli/reg/2024/2847/oj';
const SLUG = 'csaf-vs-cyclonedx-vex-for-cra';

/**
 * 4.5 in PROMPT-04. A decision guide: which VEX format to publish for whom, how to keep one
 * decision record and render both, and what hosting CSAF takes. Artifact: one "not affected"
 * statement as a complete CSAF 2.0 VEX document and a complete CycloneDX 1.6 VEX document, both
 * validated (docs/source-check.md).
 *
 * The brief's title ("CSAF or CycloneDX VEX? What to publish for the CRA, and to whom") is 63
 * characters; titles are capped at 60, so "and to whom" moved into the description.
 */
const CSAF_FILE = `{
  "document": {
    "category": "csaf_vex",
    "csaf_version": "2.0",
    "distribution": {
      "tlp": {
        "label": "WHITE",
        "url": "https://www.first.org/tlp/"
      }
    },
    "lang": "en",
    "publisher": {
      "category": "vendor",
      "name": "Example Sensor Works",
      "namespace": "https://sensor.example"
    },
    "references": [
      {
        "category": "self",
        "summary": "This document",
        "url": "https://sensor.example/.well-known/csaf/white/2026/esw-vex-2026-0001.json"
      }
    ],
    "title": "Sensor Gateway firmware 2.4.0: not affected by CVE-2022-37434 (zlib)",
    "tracking": {
      "current_release_date": "2026-10-03T00:00:00Z",
      "generator": {
        "engine": {
          "name": "by hand",
          "version": "1"
        }
      },
      "id": "ESW-VEX-2026-0001",
      "initial_release_date": "2026-10-03T00:00:00Z",
      "revision_history": [
        {
          "date": "2026-10-03T00:00:00Z",
          "number": "1",
          "summary": "Initial version"
        }
      ],
      "status": "final",
      "version": "1"
    }
  },
  "product_tree": {
    "branches": [
      {
        "branches": [
          {
            "branches": [
              {
                "category": "product_version",
                "name": "2.4.0",
                "product": {
                  "name": "Example Sensor Works Sensor Gateway firmware 2.4.0",
                  "product_id": "CSAFPID-0001",
                  "product_identification_helper": {
                    "purl": "pkg:generic/sensor-gateway-firmware@2.4.0"
                  }
                }
              }
            ],
            "category": "product_name",
            "name": "Sensor Gateway firmware"
          }
        ],
        "category": "vendor",
        "name": "Example Sensor Works"
      }
    ]
  },
  "vulnerabilities": [
    {
      "cve": "CVE-2022-37434",
      "flags": [
        {
          "date": "2026-10-03T00:00:00Z",
          "label": "vulnerable_code_not_in_execute_path",
          "product_ids": [
            "CSAFPID-0001"
          ]
        }
      ],
      "notes": [
        {
          "category": "description",
          "text": "zlib through 1.2.12 has a heap-based buffer over-read or buffer overflow in inflate in inflate.c via a large gzip header extra field. Only applications that call inflateGetHeader are affected.",
          "title": "Vulnerability description"
        }
      ],
      "product_status": {
        "known_not_affected": [
          "CSAFPID-0001"
        ]
      },
      "references": [
        {
          "category": "external",
          "summary": "CVE-2022-37434 in the NVD",
          "url": "https://nvd.nist.gov/vuln/detail/CVE-2022-37434"
        }
      ],
      "threats": [
        {
          "category": "impact",
          "date": "2026-10-03T00:00:00Z",
          "details": "Sensor Gateway firmware 2.4.0 uses zlib 1.2.12 to unpack update images and never calls inflateGetHeader(). The overflow is in a branch of inflate() that runs only after that call, because it writes into the header structure that only inflateGetHeader() sets up. inflateGetHeader is not in the symbol table of the 2.4.0 release build (zephyr.elf, build 2.4.0-417). Evidence kept with the release: build/zephyr/.config, zephyr.map, the output of arm-zephyr-eabi-nm.",
          "product_ids": [
            "CSAFPID-0001"
          ]
        }
      ],
      "title": "zlib: heap buffer overflow in inflate() via a large gzip header extra field"
    }
  ]
}`;

const CDX_FILE = `{
  "bomFormat": "CycloneDX",
  "specVersion": "1.6",
  "serialNumber": "urn:uuid:7f6c3f8e-1d2a-4b4e-9c0f-2e8d1a5b7c90",
  "version": 1,
  "metadata": {
    "timestamp": "2026-10-03T00:00:00Z",
    "supplier": {
      "name": "Example Sensor Works",
      "url": [
        "https://sensor.example"
      ]
    },
    "component": {
      "type": "firmware",
      "bom-ref": "firmware",
      "name": "Sensor Gateway firmware",
      "version": "2.4.0",
      "supplier": {
        "name": "Example Sensor Works"
      },
      "purl": "pkg:generic/sensor-gateway-firmware@2.4.0"
    }
  },
  "vulnerabilities": [
    {
      "bom-ref": "vex-cve-2022-37434",
      "id": "CVE-2022-37434",
      "source": {
        "name": "NVD",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2022-37434"
      },
      "description": "zlib through 1.2.12 has a heap-based buffer over-read or buffer overflow in inflate in inflate.c via a large gzip header extra field. Only applications that call inflateGetHeader are affected.",
      "published": "2022-08-05T07:15:00Z",
      "analysis": {
        "state": "not_affected",
        "justification": "code_not_reachable",
        "detail": "Sensor Gateway firmware 2.4.0 uses zlib 1.2.12 to unpack update images and never calls inflateGetHeader(). The overflow is in a branch of inflate() that runs only after that call, because it writes into the header structure that only inflateGetHeader() sets up. inflateGetHeader is not in the symbol table of the 2.4.0 release build (zephyr.elf, build 2.4.0-417). Evidence kept with the release: build/zephyr/.config, zephyr.map, the output of arm-zephyr-eabi-nm.",
        "firstIssued": "2026-10-03T00:00:00Z",
        "lastUpdated": "2026-10-03T00:00:00Z"
      },
      "affects": [
        {
          "ref": "urn:cdx:3e671687-395b-41f5-a30f-a58921a69b79/1#zlib",
          "versions": [
            {
              "version": "1.2.12",
              "status": "unaffected"
            }
          ]
        }
      ]
    }
  ]
}`;

export const article: Article = {
  slug: SLUG,
  kind: 'guide',
  topics: ['vex', 'cra'],
  readingMinutes: 12,
  meta: {
    path: `/articles/${SLUG}`,
    title: 'CSAF or CycloneDX VEX: what to publish for the CRA',
    description:
      'Who asks for which VEX format, what the CRA actually requires, how to keep one decision and render both, and what hosting CSAF takes. With both files.',
    ogTitle: 'CSAF or CycloneDX VEX: what to publish for the CRA',
    lastModified: '2026-10-05',
  },
  published: '2026-10-05',
  h1: 'CSAF or CycloneDX VEX: what to publish for the CRA',
  summary: [
    'Decide by reader, not by taste. Germany’s BSI requires CSAF in its technical guidelines and lists CSAF providers; Dependency-Track reads CycloneDX VEX, grype reads OpenVEX and CSAF, Trivy reads all three; the CRA names no format at all.',
    'Keep one decision record per product and vulnerability (status, justification, the evidence in words, dates) and render it into whichever formats your readers need. Converting one format into the other loses fields.',
    'Publishing CSAF is a hosting job as much as a writing job: `provider-metadata.json` under `/.well-known/csaf/`, a `security.txt` entry, hashes and signatures. Publishing CycloneDX VEX is a file next to the SBOM.',
    'The same statement in both formats is [below](#the-same-statement-twice), validated against the schemas and, for CSAF, against every mandatory and optional test of the standard.',
  ],
  lead: 'A customer’s security team wants to know whether a CVE in one of your components affects your product, in a form their tools can read. One asks for CSAF. Another uploads your SBOM to Dependency-Track and wants CycloneDX. A third runs Trivy in CI and would take OpenVEX. Under the [Cyber Resilience Act](/cra) you have to document your vulnerabilities and tell users about the ones you fix, but the regulation does not say in which format. This guide says who reads which format and why, how to produce both from one decision without writing it twice, and what it takes to host CSAF so that the tools built for it find your files.',
  sections: [
    {
      id: 'two-formats',
      heading: 'Two formats, two kinds of reader',
      blocks: [
        {
          type: 'p',
          text: 'CSAF, the Common Security Advisory Framework, is an OASIS standard for security advisories as a whole: a document from a publisher about one or more vulnerabilities and the products they concern, with a product tree, a revision history and rules for how the documents are found on a website. VEX is one of its profiles, `csaf_vex`. Since February 2025 it is also ISO/IEC 20153.',
        },
        {
          type: 'p',
          text: 'CycloneDX VEX is the same information shaped like a bill of materials: a document that names the product in `metadata.component` and lists vulnerabilities, each with an `analysis` block (state, justification, detail, dates) and the components it concerns. It is meant to sit next to the CycloneDX SBOM it refers to and to be read by whatever reads the SBOM. OpenVEX is a third, smaller format from the same community as vexctl and Trivy; it carries CISA’s five justifications and little else.',
        },
        {
          type: 'p',
          text: 'The difference that matters is who the reader is. CSAF is read by people and by tools built for advisories: the BSI’s lister and its downloader, Secvisogram, the feeds of the big vendors. CycloneDX VEX is read by the tools that already hold your SBOM. Each scanner reads its own subset, so a single format never covers everyone.',
        },
        {
          type: 'table',
          id: 'readers',
          caption: 'Who reads what. From each tool’s own documentation, checked on 5 October 2026.',
          head: ['Reader', 'Reads', 'Notes'],
          rows: [
            [
              'Dependency-Track',
              'CycloneDX VEX',
              'Imports it against a project’s SBOM and exports it. CSAF and OpenVEX are open requests.',
            ],
            [
              'Trivy',
              'OpenVEX, CycloneDX VEX, CSAF',
              'Any of the three from a file (`--vex`), or from a VEX repository. Both marked experimental.',
            ],
            [
              'grype',
              'OpenVEX, CSAF',
              'Applied with `--vex`; drops `not_affected` and `fixed`. CycloneDX VEX is an open request.',
            ],
            ['osv-scanner', 'None', 'No VEX input; findings are muted in its own config file.'],
            [
              'The BSI’s CSAF lister (CERT-Bund)',
              'CSAF',
              'Lists CSAF providers that meet the distribution rules: fourteen today, from Siemens and ABB to Red Hat and CISA.',
            ],
            [
              'Red Hat, SUSE',
              'Publish CSAF VEX',
              'One `csaf_vex` document per CVE, signed, with hashes, index and change log.',
            ],
            [
              'Oracle, Siemens, Cisco, CISA',
              'Publish CSAF advisories',
              'Oracle’s carry the VEX justification flags; Cisco issues a VEX per CVE on request.',
            ],
          ],
        },
      ],
    },
    {
      id: 'what-the-cra-asks',
      heading: 'What the CRA asks for, and what it does not',
      blocks: [
        {
          type: 'p',
          text: `The regulation never uses the word VEX, and it names no format for advisories. What it requires is in Annex I, Part II: identify and document the vulnerabilities and components in the product (point 1); address and remediate them without delay (point 2); once a security update is out, share and publicly disclose information about the fixed vulnerabilities, with a description, the affected product, the impact, the severity and how to remediate (point 4); and ship security updates with “advisory messages providing users with the relevant information, including on potential action to be taken” (point 8) ([Annex I](${CRA})). The only format words in the regulation are about the SBOM, “a commonly used and machine-readable format”, and the text never mentions CSAF, VEX, CycloneDX or SPDX.`,
        },
        {
          type: 'p',
          text: 'So a VEX document is not something the CRA asks for by name. It is the machine-readable form of two things the CRA does ask for: the record of why a known vulnerability in a component was not fixed (point 1, and [the justification behind it](/articles/vex-justification-which-one)), and the advisory that goes out with a fix (points 4 and 8). CSAF covers both with two profiles, `csaf_vex` for the status and `csaf_security_advisory` for the fix. CycloneDX covers the first and, with `analysis.response` and a `resolved` state, part of the second.',
        },
        {
          type: 'p',
          text: 'Germany has gone further than the regulation, in three technical guidelines of the BSI. TR-03183-2, on SBOMs, says vulnerability information does not belong in the SBOM (“it is required not to include”) and that “the recommended format for distributing vulnerability information is CSAF (including also VEX as a profile)”. TR-03183-3, on vulnerability reports, recommends publishing advisories on the manufacturer’s website as CSAF and asks for a `CSAF:` line in `security.txt`. And TR-03191, the BSI’s guideline on CSAF itself, says vulnerability information “MUST be published as a machine-readable security advisory in accordance with the CSAF profiles ‘Security Advisory’ or ‘VEX’”, under the trusted provider role, and, when the BSI issues an orange or red warning about a product, as a VEX within 48 hours.',
        },
        {
          type: 'p',
          text: 'Whether that reaches a tender is a chain, not a rule. The German federal security law, BSIG, says federal bodies consider the BSI’s technical guidelines as the framework for the requirements they put on contractors and products in procurement (§ 44(4)); the guidelines say CSAF; and the BSI runs the lister, the editor (Secvisogram) and the open-source provider tooling (gocsaf) that make CSAF the path of least resistance for a German security team. We found no tender text that names CSAF, and no obligation on a private buyer. We also found no German security team that would prefer anything else.',
        },
        {
          type: 'p',
          text: 'In the United States, CISA’s minimum requirements for VEX are format-neutral, CISA publishes its own advisories as CSAF and is itself a listed trusted provider, and the 2026 minimum elements for an SBOM, co-sealed by CISA, the NSA, the FBI and the BSI, name VEX and CSAF together as the advisories that “narrow the scope of at-risk software components”. On both sides of the Atlantic the practice is the same: the big vendors publish CSAF; the scanners read CycloneDX, OpenVEX and, increasingly, CSAF.',
        },
      ],
    },
    {
      id: 'who-asks',
      heading: 'Who asks for which',
      blocks: [
        {
          type: 'p',
          text: 'Four readers come up, and each wants a different thing from you.',
        },
        {
          type: 'table',
          id: 'decision',
          caption: 'What to publish, by reader. The record behind all four is the same.',
          head: ['Reader', 'Wants', 'Give them'],
          rows: [
            [
              'A German customer’s security team, or anyone whose tooling follows the BSI',
              'Advisories and VEX they can fetch automatically from your site',
              'CSAF, hosted to the distribution rules below and signed, then listed with the BSI’s lister once you meet them',
            ],
            [
              'A customer who loads your SBOM into Dependency-Track or runs Trivy or grype in CI',
              'A file that silences the false matches in their scanner',
              'CycloneDX VEX next to the SBOM it refers to; OpenVEX or CSAF as well if their scanner is grype',
            ],
            [
              'A manufacturer who builds your component into their product',
              'A statement they can inherit into their own triage under the CRA',
              'Either format, with the justification and the evidence in words. Two of the five justifications can be inherited downstream unchanged; the others depend on their product',
            ],
            [
              'A conformity assessment body or a market surveillance authority',
              'A document, not JSON: what you decided, why, when, on what evidence',
              'The impact statement text of the same record, rendered readably. CSAF documents render to HTML in Secvisogram; keep the rendering with the technical documentation',
            ],
          ],
        },
        {
          type: 'p',
          text: 'The inheritance point is CISA’s: a *not affected* with `component_not_present` or `vulnerable_code_not_present` “could be inherited downstream, unless the vulnerable code is re-introduced elsewhere downstream”. A *not affected* for “not in the execute path” or “cannot be controlled” is about your product’s code paths and threat model, and a customer who links your library into their own firmware has to answer those two again.',
        },
      ],
    },
    {
      id: 'one-source',
      heading: 'One decision, both formats',
      blocks: [
        {
          type: 'p',
          text: 'Do not write the statement twice. Keep one record per product version and vulnerability, and render it. The record has eight fields, and every one of them has a home in both formats.',
        },
        {
          type: 'table',
          id: 'fields',
          caption: 'The decision record and where each field goes.',
          head: ['Field', 'CSAF 2.0', 'CycloneDX 1.6'],
          rows: [
            [
              'The product and version',
              '`product_tree` → `product_id`, with a purl in `product_identification_helper`',
              '`metadata.component`, with `purl`',
            ],
            [
              'The vulnerability',
              '`vulnerabilities[].cve` (or `ids`), `notes`',
              '`vulnerabilities[].id`, `source`, `description`',
            ],
            [
              'Status',
              '`product_status.known_not_affected` (or `known_affected`, `fixed`, `under_investigation`)',
              '`analysis.state`: `not_affected`, `exploitable`, `resolved`, `in_triage`',
            ],
            [
              'Justification',
              '`flags[].label`, one of CISA’s five',
              '`analysis.justification`, one of nine ([mapping](/articles/vex-justification-which-one#formats))',
            ],
            [
              'The evidence, in words',
              '`threats[]` with `category: "impact"`',
              '`analysis.detail`',
            ],
            [
              'What to do, if affected',
              '`remediations[]` (`vendor_fix`, `workaround`, `mitigation`, `none_available`, `no_fix_planned`)',
              '`analysis.response` (`update`, `workaround_available`, `will_not_fix`, `can_not_fix`, `rollback`)',
            ],
            [
              'Dates',
              '`tracking.initial_release_date`, `current_release_date`, `revision_history`',
              '`analysis.firstIssued`, `lastUpdated`; `metadata.timestamp`',
            ],
            [
              'Which component in which SBOM',
              'The product tree; a component can be a product of its own',
              '`affects[].ref` as a bom-link into the SBOM: `urn:cdx:<serialNumber>/<version>#<bom-ref>`',
            ],
          ],
        },
        {
          type: 'p',
          text: 'Two fields do not survive a round trip, which is why the record, not either file, is the source. CycloneDX’s nine justifications are finer than CISA’s five and do not line up one to one; the mapping is a judgment, and [we wrote ours down](/articles/vex-justification-which-one#formats). And CSAF’s product tree can name a product, a version and a component as separate products with relationships, where CycloneDX has one `metadata.component` and bom-links. A converter has to guess at both, and there is no official one: CycloneDX’s own CLI converts between its formats and SPDX, not to CSAF, and the tools that write several formats from one result, such as cve-bin-tool’s `--vex-type csaf|cyclonedx|openvex`, generate from their own record rather than translate.',
        },
        {
          type: 'p',
          text: 'The rendering itself is a few dozen lines in any language: the two files below were produced from one Python dictionary each way. What takes the time is the decision, and that is the part worth keeping in one place.',
        },
      ],
    },
    {
      id: 'the-same-statement-twice',
      heading: 'The same statement, twice',
      blocks: [
        {
          type: 'p',
          text: `One decision, for an example product: the Sensor Gateway firmware 2.4.0 of an example vendor is not affected by \`CVE-2022-37434\` in zlib, because the firmware never calls \`inflateGetHeader()\` and the vulnerable branch in \`inflate()\` runs only after that call. The evidence sentence is the one from [the decision guide](/articles/vex-justification-which-one#vulnerable-code-not-in-execute-path). Both files are complete and valid: [the CSAF 2.0 document](/articles/${SLUG}/vex-statement-csaf.json) passes the JSON schema and every mandatory and optional test of the standard, run with Secvisogram’s validator library; [the CycloneDX 1.6 document](/articles/${SLUG}/vex-statement-cyclonedx.json) passes the CycloneDX schema. The vendor, product and domain are made up; the CVE and the reasoning are real.`,
        },
        {
          type: 'code',
          label: 'vex-statement-csaf.json, excerpt',
          code: `{
  "document": {
    "category": "csaf_vex",
    "publisher": {
      "category": "vendor",
      "name": "Example Sensor Works",
      "namespace": "https://sensor.example"
    },
    "tracking": {
      "id": "ESW-VEX-2026-0001",
      "status": "final",
      "version": "1",
      "current_release_date": "2026-10-03T00:00:00Z"
    }
  },
  "product_tree": "\u2026",
  "vulnerabilities": [
    {
      "cve": "CVE-2022-37434",
      "notes": "\u2026",
      "product_status": {
        "known_not_affected": [
          "CSAFPID-0001"
        ]
      },
      "flags": [
        {
          "label": "vulnerable_code_not_in_execute_path",
          "product_ids": [
            "CSAFPID-0001"
          ]
        }
      ],
      "threats": [
        {
          "category": "impact",
          "details": "Firmware 2.4.0 uses zlib 1.2.12 \u2026 (the full text is in the file)",
          "product_ids": [
            "CSAFPID-0001"
          ]
        }
      ]
    }
  ]
}`,
        },
        {
          type: 'p',
          text: 'What each part does. `document.category` selects the VEX profile, which requires a product tree, `notes` on every vulnerability, an id (`cve` or `ids`), a status, and an impact statement for every product listed as not affected: a flag, an impact threat, or both. OASIS’s own not-affected example carries only the sentence, “Class with vulnerable code was removed before shipping.”; the file here carries both, because a flag is what a tool reads and the sentence is what an auditor reads. `publisher.namespace` is your domain and, with `tracking.id`, makes the document unique worldwide; the id, lowercased, is also the file name. `tracking.version` and `revision_history` are how a reader tells a revised statement from the old one. `product_tree` gives the product an id that the vulnerability refers to, and a purl so tools can match it. In the vulnerability, `product_status` carries the status, `flags` the justification and `threats` the impact statement, each tied to the product id.',
        },
        {
          type: 'code',
          label: 'vex-statement-cyclonedx.json, excerpt',
          code: `{
  "bomFormat": "CycloneDX",
  "specVersion": "1.6",
  "metadata": {
    "component": {
      "type": "firmware",
      "name": "Sensor Gateway firmware",
      "version": "2.4.0"
    }
  },
  "vulnerabilities": [
    {
      "id": "CVE-2022-37434",
      "analysis": {
        "state": "not_affected",
        "justification": "code_not_reachable",
        "detail": "Firmware 2.4.0 uses zlib 1.2.12 \u2026 (the full text is in the file)",
        "firstIssued": "2026-10-03T00:00:00Z",
        "lastUpdated": "2026-10-03T00:00:00Z"
      },
      "affects": [
        {
          "ref": "urn:cdx:3e671687-395b-41f5-a30f-a58921a69b79/1#zlib",
          "versions": [
            {
              "version": "1.2.12",
              "status": "unaffected"
            }
          ]
        }
      ]
    }
  ]
}`,
        },
        {
          type: 'p',
          text: 'Here the product is `metadata.component`, the decision is `analysis`, and `affects[].ref` points into the SBOM with a bom-link: the SBOM’s serial number, its version, and the `bom-ref` of the zlib component in it. A reader that holds that SBOM can tie the statement to the exact component without parsing names. `versions[].status: "unaffected"` says which version of the component the statement covers.',
        },
        {
          type: 'code',
          label: 'Shell',
          code: '# CycloneDX, against the 1.6 schema (cyclonedx-cli)\ncyclonedx validate --input-file vex-statement-cyclonedx.json --input-version v1_6 --fail-on-errors\n\n# CSAF, against the schema (gocsaf); for the mandatory tests, paste the file into Secvisogram\ncsaf_validator vex-statement-csaf.json',
        },
      ],
    },
    {
      id: 'hosting-csaf',
      heading: 'Hosting CSAF: provider-metadata.json and the rest',
      blocks: [
        {
          type: 'p',
          text: 'A CycloneDX VEX is delivered: you hand it to the customer with the SBOM, or put it at a stable URL. CSAF is published, and the standard says how, in section 7. The rules exist so that a tool given only your domain can find every advisory you have ever issued, check that none was tampered with, and come back for changes. The standard names roles by how many of them you meet: the first four make a *CSAF publisher*; the first seven, one way of being found and one way of being listed make a *CSAF provider*; hashes, signatures and a public key on top make a *CSAF trusted provider*, which is the role the BSI’s guideline requires.',
        },
        {
          type: 'ul',
          items: [
            'Requirements 1 to 4: every file is a valid CSAF document, named after its `tracking.id` in lowercase with `.json`, served over TLS, and, for TLP:WHITE, freely accessible.',
            'Requirements 5 to 10: a valid `provider-metadata.json`, no redirects, and one of three ways to be found: the file at `/.well-known/csaf/provider-metadata.json` on your main domain, a `CSAF:` line in `security.txt` pointing to it, or the DNS name `csaf.data.security.<your domain>` serving it.',
            'Requirements 11 to 17: documents in one folder per year of their initial release, under their TLP label, with either directory listings plus `index.txt` and `changes.csv` (newest first), or a ROLIE feed per TLP level, so a client can list and diff them.',
            'Requirements 18 to 20, the trusted provider: a hash file (SHA-512, or SHA-256 as Red Hat and SUSE do) and an OpenPGP signature next to every document, and your public key where the metadata says it is.',
          ],
        },
        {
          type: 'code',
          label: 'provider-metadata.json (example)',
          code: `{
  "canonical_url": "https://sensor.example/.well-known/csaf/provider-metadata.json",
  "last_updated": "2026-10-05T00:00:00Z",
  "list_on_CSAF_aggregators": true,
  "metadata_version": "2.0",
  "mirror_on_CSAF_aggregators": false,
  "publisher": {
    "category": "vendor",
    "name": "Example Sensor Works",
    "namespace": "https://sensor.example"
  },
  "role": "csaf_provider",
  "distributions": [
    { "directory_url": "https://sensor.example/.well-known/csaf/white/" }
  ],
  "public_openpgp_keys": []
}`,
        },
        {
          type: 'p',
          text: 'All of this is static files, so a plain web server or an object store does it. The BSI-funded gocsaf tools do the bookkeeping: `csaf_provider` implements the trusted provider role, taking an uploaded document and writing the folders, index, change log, hashes and signatures; `csaf_checker` tests a domain against section 7 and tells you which requirement number you fail (there is a hosted copy at check.provider.csaf.dev); `csaf_aggregator` is what a lister or a mirror runs on the other side. Run the checker before you tell anyone the feed exists. And publish CSAF 2.0: version 2.1 is a committee draft whose public review closed on 29 September 2026, and the BSI’s guideline says a committee draft must not be used.',
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Can we publish OpenVEX instead of either?',
      a: 'As a third rendering, yes: Trivy and grype read it, it is the smallest of the three, and it carries CISA’s five justifications as they are. Instead of the other two, no. OpenVEX has no distribution rules, so nothing finds it on its own, and it is not what the BSI’s guidelines or the lister ask for.',
    },
    {
      q: 'Do CSAF documents have to be signed?',
      a: 'Not to be valid, and not to be a CSAF publisher or provider. Hashes and OpenPGP signatures are what make a provider a *trusted* provider, and that is the role the BSI’s guideline requires of a manufacturer. If a German customer is the reason you publish CSAF, sign from the start; adding it later means re-signing everything.',
    },
    {
      q: 'Is a VEX the advisory the CRA wants with a security update?',
      a: `Only partly. Annex I, Part II, point 8 wants the update to come with “advisory messages providing users with the relevant information, including on potential action to be taken” ([Annex I](${CRA})). A VEX says whether a product is affected; the advisory for a fix also says what the fix is, which versions carry it and how to install it. In CSAF that is the \`csaf_security_advisory\` profile with \`remediations\`; in CycloneDX it is the \`resolved\` state with \`analysis.response\` set to \`update\`. One record still feeds both: the status changes from affected to fixed, and the response says how.`,
    },
    {
      q: 'What about ENISA’s vulnerability database?',
      a: 'The European Vulnerability Database that ENISA has run since May 2025 collects vulnerabilities from CVE, CISA’s KEV catalog, CSIRTs and vendors, and ENISA says CSAF is the format that makes ingesting vendor advisories simple. It is a place your advisories can end up, not a place to publish them: it does not replace your own feed, and it is not where a customer’s scanner looks for your statement.',
    },
  ],
  sources: [
    {
      label: 'Common Security Advisory Framework (CSAF) Version 2.0',
      publisher: 'OASIS',
      url: 'https://docs.oasis-open.org/csaf/csaf/v2.0/os/csaf-v2.0-os.html',
    },
    {
      label: 'CSAF 2.0 JSON schema',
      publisher: 'OASIS',
      url: 'https://docs.oasis-open.org/csaf/csaf/v2.0/os/schemas/csaf_json_schema.json',
    },
    {
      label: 'VEX examples: standalone VEX and BOM-Link',
      publisher: 'CycloneDX',
      url: 'https://github.com/CycloneDX/bom-examples/blob/master/VEX/README.md',
    },
    {
      label: 'Example VEX document, use case 1: not affected',
      publisher: 'OASIS CSAF TC',
      url: 'https://github.com/oasis-tcs/csaf/blob/master/csaf_2.0/examples/csaf/csaf_vex/2022-evd-uc-01-na-001.json',
    },
    {
      label: 'CycloneDX 1.6 JSON reference',
      publisher: 'CycloneDX',
      url: 'https://cyclonedx.org/docs/1.6/json/',
    },
    {
      label: 'OpenVEX specification',
      publisher: 'OpenVEX',
      url: 'https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md',
    },
    {
      label: 'Minimum Requirements for Vulnerability Exploitability eXchange (VEX)',
      publisher: 'CISA',
      url: 'https://www.cisa.gov/sites/default/files/2023-04/minimum-requirements-for-vex-508c.pdf',
    },
    {
      label: 'When to Issue VEX Information',
      publisher: 'CISA',
      url: 'https://www.cisa.gov/sites/default/files/2023-11/When-to-Issue-a-VEX-508c.pdf',
    },
    {
      label:
        'TR-03183: Cyber Resilience Requirements for Manufacturers and Products (parts 2 and 3)',
      publisher: 'BSI',
      url: 'https://www.bsi.bund.de/EN/Themen/Unternehmen-und-Organisationen/Standards-und-Zertifizierung/Technische-Richtlinien/TR-nach-Thema-sortiert/tr03183/tr-03183.html',
    },
    {
      label: 'TR-03191: Common Security Advisory Framework (CSAF), version 1.0.1',
      publisher: 'BSI',
      url: 'https://www.bsi.bund.de/SharedDocs/Downloads/EN/BSI/Publications/TechGuidelines/TR03191/BSI-TR-03191.pdf',
    },
    {
      label: 'CSAF lister of the BSI',
      publisher: 'CERT-Bund',
      url: 'https://wid.cert-bund.de/.well-known/csaf-aggregator/aggregator.json',
    },
    {
      label: 'BSIG § 44: tasks of the BSI',
      publisher: 'Gesetze im Internet',
      url: 'https://www.gesetze-im-internet.de/bsig_2025/__44.html',
    },
    {
      label: 'ISO/IEC 20153:2025: OASIS Common Security Advisory Framework (CSAF) v2.0',
      publisher: 'IEC Webstore',
      url: 'https://webstore.iec.ch/en/publication/105858',
    },
    {
      label: 'csaf: CSAF provider, checker, aggregator and downloader',
      publisher: 'gocsaf (funded by the BSI)',
      url: 'https://github.com/gocsaf/csaf',
    },
    {
      label: 'csaf-validator-lib',
      publisher: 'Secvisogram',
      url: 'https://github.com/secvisogram/csaf-validator-lib',
    },
    {
      label: 'VEX files: Trivy documentation',
      publisher: 'Aqua Security',
      url: 'https://trivy.dev/latest/docs/supply-chain/vex/file/',
    },
    {
      label: 'Filtering results with VEX: grype documentation',
      publisher: 'Anchore',
      url: 'https://oss.anchore.com/docs/guides/vulnerability/filter-results/',
    },
    {
      label: 'Dependency-Track documentation',
      publisher: 'OWASP Dependency-Track',
      url: 'https://docs.dependencytrack.org/',
    },
    {
      label: 'CSAF VEX documents',
      publisher: 'Red Hat Product Security',
      url: 'https://security.access.redhat.com/data/csaf/v2/vex/',
    },
    {
      label: '2026 Minimum Elements for a Software Bill of Materials (SBOM)',
      publisher: 'CISA',
      url: 'https://www.cisa.gov/sites/default/files/2026-07/2026_cisa_sbom_minimum_elements_508c.pdf',
    },
    {
      label: 'Regulation (EU) 2024/2847 (Cyber Resilience Act), full text',
      publisher: 'EUR-Lex',
      url: CRA,
      verify:
        'EUR-Lex answers scripts with a bot challenge, so this link was confirmed through the Publications Office copy, not opened by a link checker. Open it once in a browser.',
    },
  ],
  related: [
    {
      text: 'Which VEX justification applies? A guide to “not affected”',
      href: '/articles/vex-justification-which-one',
    },
    {
      text: 'Does this CVE affect my firmware? Four questions first',
      href: '/articles/does-this-cve-affect-my-firmware',
    },
  ],
  files: [
    { name: 'vex-statement-csaf.json', body: CSAF_FILE + '\n' },
    { name: 'vex-statement-cyclonedx.json', body: CDX_FILE + '\n' },
  ],
};
