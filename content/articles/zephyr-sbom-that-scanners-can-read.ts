import type { Article } from '../types';

const CRA = 'https://eur-lex.europa.eu/eli/reg/2024/2847/oj';

/**
 * 4.3 in PROMPT-04. A DRAFT: not built, listed or fed until `draft` is deleted.
 *
 * The brief's premise was that `west spdx` writes no purls or CPEs. That stopped being true in
 * Zephyr 3.7 (commit 0d05318c96). The piece is reframed around what is true in September 2026:
 * identifiers exist, they are sparse and partly malformed, osv-scanner still reads none of them, and
 * OSV can only be asked by upstream repository and tag. Research notes: docs/source-check.md.
 *
 * Blocked on one real run: a Zephyr v4.4.2 build, `west spdx`, the script, osv-scanner and grype.
 * Every {verify: run ...} marks a place where that run's output goes. Do not publish before.
 */
export const article: Article = {
  draft: true,
  slug: 'zephyr-sbom-that-scanners-can-read',
  kind: 'howto',
  topics: ['sbom', 'embedded'],
  readingMinutes: 5,
  meta: {
    path: '/articles/zephyr-sbom-that-scanners-can-read',
    title: 'A Zephyr SBOM your vulnerability scanner can actually read',
    description:
      'What west spdx writes, why scanners read almost none of it, and how to turn it into a CycloneDX SBOM that OSV and NVD matching can use.',
    ogTitle: 'A Zephyr SBOM your vulnerability scanner can actually read',
    lastModified: '2026-10-04',
  },
  published: '2026-10-04',
  h1: 'A Zephyr SBOM your vulnerability scanner can actually read',
  lead: '`west spdx` writes an SBOM for a Zephyr build, and since Zephyr 3.7 it carries identifiers: a CPE and a purl for Zephyr, and whatever each module declares. Point a vulnerability scanner at it and very little happens. osv-scanner matches nothing. grype matches Zephyr’s CPE, and through it every Zephyr advisory, including those in subsystems your build never compiled. This guide shows what `west spdx` gives you, why scanners read so little of it, and how to turn it into a CycloneDX SBOM that a scanner and OSV can use, with a script we publish and the counts before and after.',
  sections: [
    {
      id: 'what-it-writes',
      heading: 'What `west spdx` gives you',
      blocks: [
        {
          type: 'p',
          text: `The [Cyber Resilience Act](/cra) asks for an SBOM “in a commonly used and machine-readable format covering at the very least the top-level dependencies” ([Annex I, Part II, point 1](${CRA})).{verify: Annex I Part II(1)} For Zephyr, the tool is built in. It needs a meta file from the build, so it runs in three steps.`,
        },
        {
          type: 'code',
          label: 'Shell',
          code: 'west spdx --init -d build\nwest build -d build -b <board> <app> -- -DCONFIG_BUILD_OUTPUT_META=y\nwest spdx -d build',
        },
        {
          type: 'p',
          text: 'In Zephyr 4.4.2 that writes four SPDX 2.3 tag-value documents to `build/spdx`: `app.spdx` for your application’s sources, `zephyr.spdx` for Zephyr’s and the modules’ sources, `build.spdx` for what was built from them, and `modules-deps.spdx` for the identifiers. `--include-sdk` adds `sdk.spdx`. There is no JSON output in 4.4; the next release adds SPDX 3 JSON-LD and deprecates `--init`.{verify: re-check against the Zephyr release that is current on publication}',
        },
        {
          type: 'p',
          text: 'Here is `modules-deps.spdx` from our build, trimmed to three packages.{verify: run: real excerpt from a v4.4.2 build, board and sample named}',
        },
      ],
    },
    {
      id: 'why-scanners-miss',
      heading: 'Why a scanner reads almost nothing in it',
      blocks: [
        {
          type: 'p',
          text: 'Identifiers came in with Zephyr 3.7. Zephyr gets a CPE and a purl when the tree is on a release tag; each module gets the external references its `zephyr/module.yml` declares, copied as they are. Three things keep them from being useful.',
        },
        { type: 'h3', text: 'Few modules declare any' },
        {
          type: 'p',
          text: 'In Zephyr 4.4.2, six of about 79 projects in the manifest do: Mbed TLS (two branches), TF-PSA-Crypto, Trusted Firmware-M, hostap and nanopb. None of the HALs does, and neither do LVGL, littlefs, OpenThread, zcbor, MCUboot, picolibc, CMSIS or FatFs.{verify: count again against the release current on publication}',
        },
        { type: 'h3', text: 'Some of what is written cannot be read' },
        {
          type: 'table',
          id: 'versions',
          caption: 'What `west spdx` writes, by Zephyr version.',
          head: ['Zephyr', 'Identifiers', 'What goes wrong'],
          rows: [
            ['3.6 and earlier', 'None', 'Nothing to match on.'],
            [
              '3.7 to 4.1',
              'CPE and purl for Zephyr, module.yml references',
              'The purl type is `github.com`, which no scanner reads. The category is spelled `PACKAGE_MANAGER`.',
            ],
            ['4.2', 'The same', 'The purl type is fixed. The category is still `PACKAGE_MANAGER`.'],
            [
              '4.3 and 4.4',
              'The same; a CPE also renames the package',
              'Readable. GitHub purls keep mixed case (`Mbed-TLS`), which the purl spec says to lowercase.',
            ],
          ],
        },
        { type: 'h3', text: 'The scanners read different halves' },
        {
          type: 'p',
          text: 'osv-scanner reads SPDX tag-value, and it matches C and C++ only by commit. It reads a `pkg:github` purl as a GitHub Action, drops `pkg:generic`, and ignores CPEs, so nothing in a Zephyr SBOM matches. grype reads the CPEs and matches them against NVD. That finds Zephyr’s advisories, but NVD has no CPE at all for littlefs, LVGL, MCUboot, picolibc or zcbor, and recent Zephyr CVEs waiting for NVD analysis carry no CPE configuration yet.{verify: run: osv-scanner and grype on the raw output; re-check NVD on publication}',
        },
      ],
    },
    {
      id: 'identifiers',
      heading: 'Adding identifiers: from the module’s commit to the upstream release',
      blocks: [
        {
          type: 'p',
          text: 'Most Zephyr modules are forks: `zephyrproject-rtos/mbedtls`, not `Mbed-TLS/mbedtls`. The commit in the SBOM is the fork’s, usually a release with a few Zephyr patches on top, and OSV knows nothing about it. What OSV does know is the upstream repository and its release tags. `git describe` in the module’s checkout finds the release the commit is based on.',
        },
        {
          type: 'p',
          text: 'Our script, [zephyr-sbom-enrich](https://github.com/zyvenlabs/zephyr-sbom-enrich), does that for every module, adds a purl for the upstream project at that release and a CPE where NVD has one, corrects the version-specific spellings above, and drops modules that had no file in the build. It uses the standard library only.{verify: repository URL once it exists}',
        },
        {
          type: 'code',
          label: 'Shell',
          code: 'python3 zephyr_sbom_enrich.py build/spdx -o sbom.cdx.json --workspace ~/zephyrproject --osv',
        },
        {
          type: 'p',
          text: 'Its summary for our build.{verify: run: real summary output}',
        },
        {
          type: 'p',
          text: 'Two details it takes care of. NVD files Mbed TLS under two vendors, `arm` and `trustedfirmware`, depending on the version and the CVE, so both CPEs are written. And a CPE is never written without a version: a wildcard version matches every CVE the product ever had.',
        },
      ],
    },
    {
      id: 'cyclonedx',
      heading: 'Converting to CycloneDX and validating',
      blocks: [
        {
          type: 'p',
          text: 'The usual converters do not help here. `cyclonedx convert` reads SPDX 2.3 JSON, not tag-value, and keeps only the first purl or CPE of a package. The script writes CycloneDX 1.6 JSON itself: the application as the firmware component, Zephyr as the operating system, each compiled module as a library, with the commit and the release it is based on as properties.',
        },
        {
          type: 'code',
          label: 'Shell',
          code: '# The CycloneDX result against the 1.6 schema\ncyclonedx validate --input-file sbom.cdx.json --input-version v1_6 --fail-on-errors\n\n# The SPDX documents west spdx wrote, against SPDX 2.3\npyspdxtools -i build/spdx/modules-deps.spdx',
        },
        {
          type: 'p',
          text: 'Both should finish without errors.{verify: run: both validators on the real files}',
        },
      ],
    },
    {
      id: 'osv',
      heading: 'Running it against OSV: before and after',
      blocks: [
        {
          type: 'p',
          text: 'OSV answers a query by repository and tag in its `GIT` ecosystem. On 27 September 2026 it returned one advisory for Mbed TLS v3.6.0 (`CVE-2024-45158`), and only when the repository URL was written in lowercase: `Mbed-TLS` returned nothing. The script asks with both spellings.',
        },
        {
          type: 'p',
          text: 'The same day, Zephyr v4.4.0 returned 92 advisories and Zephyr v4.4.2 returned none. OSV’s ranges for Zephyr list mainline tags only, and patch releases are made on release branches, so v4.4.2 is invisible to it, including to an advisory whose own text says it affects v4.4.2. For a patch release, read an empty answer as *unknown*, not *clean*.',
        },
        {
          type: 'table',
          id: 'counts',
          caption:
            'Matches for one build, before and after.{verify: run: fill from the real build}',
          head: ['Tool', 'Raw `west spdx` output', 'After the script'],
          rows: [
            ['osv-scanner', '(run)', '(run)'],
            ['grype', '(run)', '(run)'],
            ['OSV, by repository and tag', 'n/a', '(run)'],
          ],
        },
      ],
    },
    {
      id: 'missing',
      heading: 'What is still missing',
      blocks: [
        {
          type: 'ul',
          items: [
            '*Code your build left out.* Zephyr’s CPE covers all of Zephyr, whatever Kconfig turned off. Advisories in 2026 for the OCPP library, WireGuard and the HL7800 modem driver each sit behind a Kconfig option (`CONFIG_OCPP`, `CONFIG_WIREGUARD`, `CONFIG_MODEM_HL7800`), and every one matches a build that has none of them. That is not an SBOM problem; it is a VEX decision, and [which justification applies](/articles/vex-justification-which-one) is the other half of this work.',
            '*Vendor binary blobs.* BLE controller libraries and Wi-Fi blobs do not appear in `west spdx` output up to Zephyr 4.4.2. List them by hand until they do.',
            '*Your application and the toolchain.* `app-sources` and `sdk` carry no version, purl or CPE.',
          ],
        },
      ],
    },
    {
      id: 'what-you-have-now',
      heading: 'What you have now',
      blocks: [
        {
          type: 'p',
          text: 'Four SPDX documents from `west spdx`, validated. A CycloneDX 1.6 SBOM with an identifier for every compiled module that has an upstream release, validated against the schema. The list of advisories OSV knows for each of them. And the list of what no tool matched, which is where manual review starts.',
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Does the CRA require SPDX or CycloneDX?',
      a: `Neither by name. It asks for “a commonly used and machine-readable format” ([Annex I, Part II, point 1](${CRA})).{verify: Annex I Part II(1)} Both qualify. Produce the one your customers’ tools read, and keep the other a conversion away.`,
    },
    {
      q: 'Why not generate the SBOM with a generic tool instead?',
      a: 'Generic SBOM tools find components through package managers and lock files, and a Zephyr build has neither. `west spdx` knows which files of which module went into the image, and nothing else does.',
    },
  ],
  sources: [
    {
      label: 'Software bill of materials: west spdx',
      publisher: 'Zephyr Project documentation',
      url: 'https://docs.zephyrproject.org/latest/develop/west/zephyr-cmds.html',
    },
    {
      label: 'Modules: security external references',
      publisher: 'Zephyr Project documentation',
      url: 'https://docs.zephyrproject.org/latest/develop/modules.html',
    },
    {
      label: 'Scanning an SBOM',
      publisher: 'OSV-Scanner documentation',
      url: 'https://google.github.io/osv-scanner/',
    },
    {
      label: 'OSV API: querying by package and version',
      publisher: 'OSV',
      url: 'https://google.github.io/osv.dev/post-v1-query/',
    },
    {
      label: 'grype',
      publisher: 'Anchore',
      url: 'https://github.com/anchore/grype',
    },
    {
      label: 'purl type definition: github',
      publisher: 'Package URL specification',
      url: 'https://github.com/package-url/purl-spec',
    },
    {
      label: 'CycloneDX CLI',
      publisher: 'CycloneDX',
      url: 'https://github.com/CycloneDX/cyclonedx-cli',
    },
    {
      label: 'Security advisories',
      publisher: 'Zephyr Project',
      url: 'https://github.com/zephyrproject-rtos/zephyr/security/advisories',
    },
  ],
  related: [
    { text: 'Which VEX justification applies?', href: '/articles/vex-justification-which-one' },
    { text: 'The Cyber Resilience Act for small manufacturers', href: '/cra' },
  ],
};
