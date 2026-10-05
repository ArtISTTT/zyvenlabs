import type { Article } from '../types';

const CRA = 'https://eur-lex.europa.eu/eli/reg/2024/2847/oj';
const GUIDANCE = 'https://ec.europa.eu/newsroom/dae/redirection/document/131456';

/**
 * 4.1 in PROMPT-04. A decision guide: the five VEX "not affected" justifications, in the order to
 * ask them, with the evidence each one needs. Artifact: the decision table, also as CSV.
 *
 * The brief's title ("Which VEX justification applies? A decision guide for 'not affected'") is
 * 68 characters; titles are capped at 60, so "decision guide for" became "guide to".
 *
 * Technical claims and the citations of the regulation and the Commission guidance were checked
 * against the primary texts on 27 September 2026; see docs/source-check.md.
 */
export const article: Article = {
  slug: 'vex-justification-which-one',
  kind: 'guide',
  topics: ['vex', 'cra'],
  readingMinutes: 15,
  meta: {
    path: '/articles/vex-justification-which-one',
    title: 'Which VEX justification applies? A guide to “not affected”',
    description:
      'The five VEX “not affected” justifications, the evidence each needs to hold up, and how they map to CSAF and CycloneDX. With a decision table.',
    ogTitle: 'Which VEX justification applies? A guide to “not affected”',
    lastModified: '2026-09-27',
  },
  published: '2026-09-27',
  h1: 'Which VEX justification applies? A guide to “not affected”',
  summary: [
    'Ask five questions in order and stop at the first one that holds: is the component there, is the vulnerable code compiled in, can it run, can an attacker control it, does something built in stop the exploit.',
    'Take the evidence from the release build, its configuration and its symbol table, never from the source tree or a library’s default configuration.',
    'Hardening that turns an exploit into a crash is not a mitigation. A crash is a denial of service.',
    'Under the Commission’s CRA guidance, a third-party vulnerability that cannot be exploited in your product is not subject to mandatory reporting. The justification is the reason you do not file.',
    'The whole procedure fits in one [decision table](#decision-table), also as a [CSV file](/articles/vex-justification-which-one/vex-decision-table.csv).',
  ],
  lead: 'A scanner has matched a CVE to a component in your firmware, and you have looked: it does not apply. Writing *not affected* takes a second. Whether the statement holds up, in front of a customer’s security team or a market surveillance authority, depends on the justification next to it. There are five, and each is a different claim that needs different evidence. This guide takes them in the order to ask them, says what each one claims and what to keep on file for it, shows a real advisory where it applied and the mistake that tends to come with it, and ends in a decision table you can download and use as your triage procedure.',
  sections: [
    {
      id: 'status',
      heading: 'Why the status alone is not enough',
      blocks: [
        {
          type: 'p',
          text: 'A VEX statement (Vulnerability Exploitability eXchange) is a supplier’s machine-readable answer to one question: is this product affected by this vulnerability? The answer is one of four statuses. The three formats in use spell them differently, but they are the same four.',
        },
        {
          type: 'table',
          id: 'statuses',
          caption:
            'The four statuses, and what each format calls them. CycloneDX has two more states: `false_positive`, for a match that was wrong in the first place, and `resolved_with_pedigree`.',
          head: ['Status', 'CSAF 2.0', 'CycloneDX', 'OpenVEX'],
          rows: [
            ['Not affected', '`known_not_affected`', '`not_affected`', '`not_affected`'],
            ['Affected', '`known_affected`', '`exploitable`', '`affected`'],
            ['Fixed', '`fixed`', '`resolved`', '`fixed`'],
            [
              'Under investigation',
              '`under_investigation`',
              '`in_triage`',
              '`under_investigation`',
            ],
          ],
        },
        {
          type: 'p',
          text: '*Not affected* needs the most care, because it is the status that makes a scanner go quiet. When a customer loads your VEX next to your SBOM, every vulnerability you marked not affected drops out of their report. If the claim is wrong, you have hidden a real vulnerability from the people running your product. That is why CISA’s minimum requirements do not accept the status on its own: a not-affected statement should carry a justification from a fixed list of five, and if it does not, it must carry an impact statement that explains the decision in words.',
        },
        {
          type: 'p',
          text: `The [Cyber Resilience Act](/cra) does not mention VEX. It requires manufacturers to “identify and document vulnerabilities and components contained in products with digital elements”, and to “address and remediate vulnerabilities without delay” ([Annex I, Part II, points 1 and 2](${CRA})). A not-affected decision is part of that record: it documents why a known vulnerability in one of your components was not fixed. Written with the right justification and the evidence behind it, it answers the question an auditor will ask, and the one your own team will ask the next time an advisory for the same component comes in.`,
        },
        {
          type: 'p',
          text: 'The five justifications are not interchangeable. Each one claims something different about the product, and the wrong one makes the statement false even when the conclusion, not affected, is right.',
        },
      ],
    },
    {
      id: 'five',
      heading: 'The five justifications, in the order to ask them',
      blocks: [
        {
          type: 'p',
          text: 'CISA’s document that defines them lists them in another order. We take them in the order that keeps triage cheap: each question is quicker to answer than the next, and its evidence is harder to argue with. Stop at the first one that holds.',
        },
        {
          type: 'p',
          text: 'For a sense of how they are used in practice: Oracle’s July 2026 Critical Patch Update, published as CSAF, carries 93 justification flags: `vulnerable_code_not_in_execute_path` 33 times, `vulnerable_code_cannot_be_controlled_by_adversary` 24, `vulnerable_code_not_present` 18, `component_not_present` 10 and `inline_mitigations_already_exist` 8. The two hardest to prove come second and fifth.',
        },
        {
          type: 'entry',
          n: 1,
          name: 'component_not_present',
          claim: 'The component is not in the product at all.',
          fields: [
            {
              term: 'Evidence',
              detail:
                'The SBOM of the exact release, and a search showing the component is not in the image under another name. An SBOM lists what your tooling found. A TLS library inside a Wi-Fi vendor’s SDK, or a copy of zlib compiled into a bootloader, is exactly what it misses.',
            },
            {
              term: 'Where it applied',
              detail:
                'Log4Shell, `CVE-2021-44228`. Apache lists `log4j-core` as the affected component and says that “applications using only the log4j-api JAR file without the log4j-core JAR file are not impacted”. A scanner that matches on the project name flags both jars. A product that ships the API jar alone is the textbook case.',
            },
            {
              term: 'The mistake',
              detail:
                'Using it for a component that is present, in a version outside the affected range. That is a matching error, not a VEX case: correct the version in the SBOM and the match goes away. If a customer’s tool keeps matching anyway, this is the justification to answer with, or CycloneDX’s `false_positive` state, but take the version from the build, not from the SBOM that was wrong.',
            },
          ],
        },
        {
          type: 'code',
          label: 'Shell',
          code: "# The component's own symbols, in the image you ship. No lines: it is not linked in.\narm-zephyr-eabi-nm build/zephyr/zephyr.elf | grep -E ' (inflate|deflate)'",
        },
        {
          type: 'entry',
          n: 2,
          name: 'vulnerable_code_not_present',
          claim:
            'The component is in the product, but the code that carries the vulnerability was configured out or never compiled.',
          fields: [
            {
              term: 'Evidence',
              detail:
                'The build configuration of that release, and the image to confirm it. For Zephyr that is `build/zephyr/.config` and the symbol table of `zephyr.elf`. For a library with its own configuration header, such as Mbed TLS, it is the header your build actually used. One of CISA’s own examples is familiar from firmware: the compiler has stripped out the relevant function.',
            },
            {
              term: 'Where it applied',
              detail:
                'Mbed TLS, `CVE-2022-35409`, a buffer overread in DTLS ClientHello parsing, in every version up to 2.28.0 and 3.1.0. The advisory says a DTLS server “with `MBEDTLS_SSL_DTLS_CLIENT_PORT_REUSE` enabled will read past the end of the message”, and that turning the option off avoids the vulnerability. The code behind it is compiled only when the option is defined. Upstream’s default configuration defines it. Zephyr 3.1 and 3.2 shipped Mbed TLS 3.1.0 with their own default header, `config-tls-generic.h`, which turns DTLS on when `CONFIG_MBEDTLS_DTLS` is set and never defines the option. A Zephyr 3.1 DTLS server built from that header has the component, at an affected version, and not the code.',
            },
            {
              term: 'The mistake',
              detail:
                'Reading the wrong configuration. For this CVE the answer is opposite in upstream’s default header and in Zephyr’s, and a vendor SDK may ship a third, perhaps with the buffers cut down to save RAM, which is the advisory’s other condition. Kconfig has the same trap in another form: options are switched on by `select` from other options, by board defaults, and by a `prj.conf` copied from a sample. The only configuration that counts is the one the release build used.',
            },
          ],
        },
        {
          type: 'code',
          label: 'Shell',
          code: "# Which Mbed TLS configuration header the release build used\ngrep '^CONFIG_MBEDTLS_CFG_FILE=' build/zephyr/.config\n\n# For a subsystem behind a Kconfig option: \"is not set\", or no line at all, means off\ngrep -E '^(# )?CONFIG_BT[ =]' build/zephyr/.config\n\n# And the image agrees: no Bluetooth host symbols linked in\narm-zephyr-eabi-nm build/zephyr/zephyr.elf | grep -c ' bt_'",
        },
        {
          type: 'p',
          text: 'With Bluetooth off, the second command prints `# CONFIG_BT is not set`, the form Kconfig uses in `.config` for a boolean that is off, or nothing when the option’s own dependencies were not met either. The third prints `0`. Keep all three outputs with the statement, with the build’s version and commit.',
        },
        {
          type: 'entry',
          n: 3,
          name: 'vulnerable_code_not_in_execute_path',
          claim:
            'The vulnerable code is in the product, but it can never run: nothing calls it, or the branch that holds it is never taken.',
          fields: [
            {
              term: 'Evidence',
              detail:
                'Every way into the vulnerable code, and why none of them is taken. CISA warns that “a single path of execution should not be assumed since the attacker may be able to divert the path of execution”, and CSAF’s definition includes “non-anticipated states of the product”. Direct calls are the easy part. In firmware, functions are also reached through tables: callbacks, driver API structures, and Zephyr’s shell commands and `SYS_INIT` hooks, which register a function by placing a pointer to it in a linker section. Nothing calls such a function by name, and it runs anyway.',
            },
            {
              term: 'Where it applied',
              detail:
                'zlib, `CVE-2022-37434`: a heap buffer overflow in `inflate()` through a large gzip header extra field. The NVD record adds: “only applications that call inflateGetHeader are affected”, and names Node.js as a program that bundles the affected source but cannot make that call. Firmware that uses zlib to unpack an update image calls `inflate()`, so the vulnerable function is present and runs. What never runs is the branch that copies the extra field, because it writes into a header structure that only `inflateGetHeader()` sets up. This justification fits exactly, and *vulnerable code not present* would be false.',
            },
            {
              term: 'The mistake',
              detail:
                'Proving it with a search of your own code. The call can come from a library you link: an update agent, a compression wrapper, a vendor SDK. Search the image, not the repository.',
            },
          ],
        },
        {
          type: 'code',
          label: 'Shell',
          code: "# Every instruction in the image that branches to the function. No lines: no direct calls.\narm-zephyr-eabi-objdump -d build/zephyr/zephyr.elf | grep '<inflateGetHeader>' | grep -v '>:$'",
        },
        {
          type: 'p',
          text: 'This finds direct calls, not a pointer to the function stored in a table. One default works in your favor: Zephyr compiles every function into its own section (`-ffunction-sections`) and links with `--gc-sections`, so a function that nothing refers to is dropped from the image. If `inflateGetHeader` is not in the symbol table at all, nothing in the image can reach it, by name or through a table.',
        },
        {
          type: 'entry',
          n: 4,
          name: 'vulnerable_code_cannot_be_controlled_by_adversary',
          claim:
            'The vulnerable code runs, but an attacker cannot control it to exploit the vulnerability “without exploiting at least one other vulnerability”, in CISA’s words.',
          fields: [
            {
              term: 'Evidence',
              detail: `Where the input comes from, and why an attacker cannot influence it without breaking something else first: it is compiled into the image, it sits in memory an attacker cannot write, or it is signed with a key the attacker does not have and verified before the vulnerable code sees it. The argument rests on the threat model, so cite the part of the product’s cybersecurity risk assessment that rules the attacker out ([Article 13](${CRA})).`,
            },
            {
              term: 'Where it applied',
              detail:
                'OpenSSL, `CVE-2022-4450`: a double free in `PEM_read_bio_ex()`. The advisory says it “could be exploited by an attacker who has the ability to supply malicious PEM files for parsing”. A device that parses only the CA bundle compiled into its own signed firmware never parses a PEM file an attacker wrote, unless the attacker has already defeated the firmware signature.',
            },
            {
              term: 'The mistake',
              detail:
                'Calling input trusted because it is yours. The test is in CISA’s definition: does the attacker need another vulnerability first? A configuration file a user can replace fails it, because replacing a file is not an exploit. So does a message from your companion app, if anyone can write an app that speaks the protocol. Data signed with a key the attacker does not hold, and verified before parsing, passes.',
            },
          ],
        },
        {
          type: 'entry',
          n: 5,
          name: 'inline_mitigations_already_exist',
          claim:
            'An attacker can reach and trigger the vulnerable code, and something built into the product still stops the exploit.',
          fields: [
            {
              term: 'Evidence',
              detail:
                'CISA sets the bar in three parts: the protections “cannot be subverted by the attacker and cannot be configured or disabled by the user”, and they “completely prevent exploitation based on known attack vectors”. So: what the protection is, why it stops each known way of exploiting the flaw, and why no configuration disables it. The clearest case is a check in front of the vulnerable function that rejects every input the exploit needs: your protocol parser caps a length field below what the overflow requires, and there is no other path in.',
            },
            {
              term: 'Where it applied',
              detail:
                'Oracle’s July 2026 CSAF uses it eight times. For `CVE-2025-8869` the impact statement next to the flag is the definition from the CSAF standard, word for word: “Built-in inline controls or mitigations prevent an adversary from leveraging the vulnerability.” That says which justification applies, not why. The OpenVEX specification warns about this one in particular: “History is littered with examples of mitigation bypasses.”',
            },
            {
              term: 'The mistake',
              detail:
                'Counting hardening as a mitigation. Stack canaries, an MPU stack guard and `_FORTIFY_SOURCE` turn many memory-corruption bugs into a reset. A reset is a denial of service: if the advisory’s impact includes availability, the product is affected, and the honest statement is *affected*, with the hardening given as the reason the impact is smaller.',
            },
          ],
        },
        {
          type: 'p',
          text: 'CISA draws the line between the last two itself. Where the code cannot be controlled, there is nothing the attacker can do to influence its execution. Where a mitigation exists, the attacker can trigger the vulnerability, and some other control blocks the malicious execution.',
        },
      ],
    },
    {
      id: 'under-investigation',
      heading: '`under_investigation` is a status, not an excuse',
      blocks: [
        {
          type: 'p',
          text: '*Under investigation* is the honest answer while you do not know yet, and CISA recommends issuing it as soon as a new vulnerability is disclosed, then updating it when the investigation concludes. It stops being honest when it becomes the place advisories go to wait. None of CISA’s VEX documents gives a deadline.',
        },
        {
          type: 'p',
          text: `Neither does the CRA: it asks for vulnerabilities to be addressed and remediated without delay (Annex I, Part II, point 2). One case has a clock, though. A manufacturer must notify an actively exploited vulnerability in its product that it becomes aware of, with an early warning within 24 hours ([Article 14(1) and 14(2)(a)](${CRA})). The Commission’s guidance of July 2026 says a manufacturer is aware once it has “a reasonable degree of certainty” that a vulnerability in its product is being actively exploited ([C(2026) 5252, paragraph 213](${GUIDANCE})). A statement that sat in *under investigation* for a week before it turned into *affected* invites the question of when that certainty arrived. For anything in CISA’s [Known Exploited Vulnerabilities catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) that matches a component in your image, the investigation is measured in hours.`,
        },
        {
          type: 'p',
          text: 'The same guidance makes a correct not-affected decision worth more than tidy paperwork. A vulnerability in a third-party component that cannot be exploited in your product, “e.g. because the vulnerable code is not reachable”, is not an actively exploited vulnerability in your product and is not subject to mandatory reporting, though it still falls under the vulnerability handling requirements, and you still report it to whoever maintains the component (paragraph 218). The justification you pick is the reason you do not file.',
        },
        {
          type: 'p',
          text: 'Outside the exploited case, these are the limits we would hold ourselves to. They are our view, not the law’s.',
        },
        {
          type: 'ul',
          items: [
            'Exploitation reported anywhere, or the advisory is in the KEV catalog: a decision the same working day.',
            'Anything else that matched a component in a released image: a decision within two weeks.',
            'Never past the next release. A statement still under investigation when the next firmware ships is a decision somebody avoided.',
          ],
        },
        {
          type: 'p',
          text: 'Record when the investigation started, and let the statement show it. CycloneDX has `firstIssued` and `lastUpdated` on each analysis; in CSAF, the document’s revision history carries the dates. CISA’s guidance adds that updating the timestamp without changing the status is how an issuer reaffirms that a status is still accurate. A status that shows its own age is hard to leave standing.',
        },
      ],
    },
    {
      id: 'decision-table',
      heading: 'The decision table',
      blocks: [
        {
          type: 'p',
          text: 'The procedure on one page. Ask the questions in order and stop at the first *no*: that row’s justification is your answer, and its last column is what goes into the statement’s free-text detail. If every answer is *yes*, the product is affected.',
        },
        {
          type: 'table',
          id: 'decision',
          caption:
            'Which VEX justification applies. Ask in order, stop at the first “no”. Also as a [CSV file](/articles/vex-justification-which-one/vex-decision-table.csv).',
          head: ['Ask, in order', 'If no, the justification is', 'Keep on file'],
          rows: [
            [
              '1. Is the component in the image you ship, under any name?',
              '`component_not_present`',
              'The SBOM of that release, and the search for vendored or renamed copies.',
            ],
            [
              '2. Is the vulnerable code compiled into that image?',
              '`vulnerable_code_not_present`',
              'The configuration the release build used (Kconfig, the library’s config header), and the symbol table.',
            ],
            [
              '3. Can the vulnerable code run?',
              '`vulnerable_code_not_in_execute_path`',
              'Every reference to the way in, direct and through tables, and why none of them is taken.',
            ],
            [
              '4. Can an attacker control it without exploiting something else first?',
              '`vulnerable_code_cannot_be_controlled_by_adversary`',
              'Where the input comes from, and the part of the threat model that rules the attacker out.',
            ],
            [
              '5. Does the exploit still work against the product’s own protections?',
              '`inline_mitigations_already_exist`',
              'The protection, why it stops every known attack vector, and why the user cannot turn it off.',
            ],
            [
              'Every answer was yes.',
              'None: the status is *affected*.',
              'The fix or workaround, and when it ships. That is the action statement an affected status needs.',
            ],
          ],
        },
      ],
    },
    {
      id: 'formats',
      heading: 'How this maps to CSAF 2.0 and CycloneDX',
      blocks: [
        {
          type: 'p',
          text: 'In CSAF 2.0 the product goes into the vulnerability’s `product_status.known_not_affected`, the justification is a `flags` entry whose `label` is one of the five, and the evidence goes into a `threats` entry of category `impact`. The VEX profile (section 4.5) requires an impact statement for every product listed as not affected, as a flag or as an impact threat, and an action statement in `remediations` for every product listed as affected; mandatory tests 6.1.27.9 and 6.1.27.10 check both. An action statement may be `no_fix_planned` or `none_available`, so *affected, and we will not fix it* is still a valid statement. A product can carry at most one justification flag per vulnerability.',
        },
        {
          type: 'code',
          label: 'csaf-vex.json, excerpt (example)',
          code: `"vulnerabilities": [
  {
    "cve": "CVE-2022-37434",
    "product_status": {
      "known_not_affected": ["CSAFPID-0001"]
    },
    "flags": [
      {
        "label": "vulnerable_code_not_in_execute_path",
        "product_ids": ["CSAFPID-0001"]
      }
    ],
    "threats": [
      {
        "category": "impact",
        "details": "Firmware 2.4.0 uses zlib 1.2.12 to unpack update images and never calls inflateGetHeader(). The overflow is in a branch of inflate() that runs only after that call. inflateGetHeader is not in the symbol table of the 2.4.0 release build.",
        "product_ids": ["CSAFPID-0001"]
      }
    ]
  }
]`,
        },
        {
          type: 'p',
          text: 'That impact statement is the difference from Oracle’s: it names the version, the call that is missing, why that matters, and where the evidence is. CSAF 2.1, in public review since September 2026, keeps the five labels and adds a product status `unknown`; nothing in this guide changes with it.',
        },
        {
          type: 'p',
          text: 'CycloneDX puts the same decision in the vulnerability’s `analysis`: `state` is `not_affected`, the evidence goes into `detail`, and `justification` takes a value from its own list of nine, which is finer than CISA’s five and does not line up with it one to one. CycloneDX publishes no official mapping, and the enums are the same in 1.5, 1.6 and 1.7. This is how we map them.',
        },
        {
          type: 'table',
          id: 'mapping',
          caption:
            'The five justifications in CycloneDX. Our mapping, not an official one: there is none.',
          head: ['CISA, CSAF, OpenVEX', 'CycloneDX `justification`'],
          rows: [
            [
              '`component_not_present`',
              'No equivalent. `code_not_present` is the closest, or the state `false_positive` when the match itself was wrong.',
            ],
            [
              '`vulnerable_code_not_present`',
              '`code_not_present` (“the code has been removed or tree-shaked”), or `requires_configuration` when a build option keeps it out.',
            ],
            ['`vulnerable_code_not_in_execute_path`', '`code_not_reachable`'],
            [
              '`vulnerable_code_cannot_be_controlled_by_adversary`',
              '`requires_configuration`, `requires_dependency` or `requires_environment`, whichever names what the attacker would need and does not have.',
            ],
            [
              '`inline_mitigations_already_exist`',
              '`protected_by_compiler` or `protected_at_runtime`. Not `protected_by_mitigating_control`, and not `protected_at_perimeter`.',
            ],
          ],
        },
        {
          type: 'p',
          text: 'The last row is where conversions go wrong. `protected_by_mitigating_control` is defined as measures that “reduce the likelihood and/or impact of the vulnerability”, and reducing is less than CISA’s “completely prevent”. `protected_at_perimeter` means something outside the product, a firewall or a gateway, stands in the way. That depends on how the customer deploys the product, and CISA’s inline mitigation must be part of the product and beyond the user’s control. A tool that turns every CycloneDX “protected” value into `inline_mitigations_already_exist` makes a claim the product may not support.',
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Can I say not affected if I just never call the function?',
      a: 'Yes, with `vulnerable_code_not_in_execute_path`, if you can show that nothing else calls it either: no library you link, no callback, no table of function pointers. In firmware, look at the symbol table first. Zephyr links with `--gc-sections`, so a function nobody refers to is not in the image, and then the stronger claim, `vulnerable_code_not_present`, is true and easier to prove. If the function is still in the image, something refers to it, and “we never call it” needs an explanation for that reference. A shared library in desktop software is weaker ground: anything that loads it can call its exported functions.',
    },
    {
      q: 'Does a compiler flag count as an inline mitigation?',
      a: 'Rarely. Most hardening, such as `-fstack-protector-strong`, `_FORTIFY_SOURCE` or Zephyr’s `CONFIG_STACK_CANARIES`, detects the corruption and stops the program; in Zephyr, a failed canary is a fatal error. That turns code execution into a crash, which is still a denial of service, so the product is affected by any advisory that lists availability. A flag counts when it removes the effect the advisory describes. `-ftrivial-auto-var-init=zero` (GCC 12, Clang 16) against a leak of uninitialized stack memory comes close, because the leak then discloses zeros, but GCC documents that it cannot initialize a variable whose initialization is jumped over by a `switch` or a `goto`, so check the leaking variable is not one of those. Zephyr has no Kconfig option for it; the flag goes into your compiler options. CycloneDX has a value for this case, `protected_by_compiler`. The bar is the same.',
    },
    {
      q: 'Do we have to publish VEX under the CRA?',
      a: `Not by that name: the regulation never uses the term. It requires you to document the vulnerabilities in your product and its components and, once a security update is out, to publish information about the vulnerabilities it fixes ([Annex I, Part II, points 1 and 4](${CRA})). A VEX document does the first in a form tools can read, and a published one covers part of the second. In Germany, the BSI’s SBOM guideline says vulnerability information does not belong in the SBOM and recommends CSAF, including its VEX profile, for distributing it. The practical reason arrives sooner than any of that: a customer who scans your SBOM sees the same false match every week until you send a statement that suppresses it.`,
    },
  ],
  sources: [
    {
      label: 'Vulnerability Exploitability eXchange (VEX): Status Justifications',
      publisher: 'CISA',
      url: 'https://www.cisa.gov/sites/default/files/publications/VEX_Status_Justification_Jun22.pdf',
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
      label: 'Common Security Advisory Framework (CSAF) Version 2.0',
      publisher: 'OASIS',
      url: 'https://docs.oasis-open.org/csaf/csaf/v2.0/os/csaf-v2.0-os.html',
    },
    {
      label: 'CycloneDX 1.7 JSON reference',
      publisher: 'CycloneDX',
      url: 'https://cyclonedx.org/docs/1.7/json/',
    },
    {
      label: 'OpenVEX specification',
      publisher: 'OpenVEX',
      url: 'https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md',
    },
    {
      label: 'Security advisory 2022-07: buffer overread in DTLS ClientHello parsing',
      publisher: 'Mbed TLS',
      url: 'https://mbed-tls.readthedocs.io/en/latest/security-advisories/advisories/mbedtls-security-advisory-2022-07.html',
    },
    {
      label: 'CVE-2022-37434',
      publisher: 'NIST National Vulnerability Database',
      url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-37434',
    },
    {
      label: 'Security: CVE-2021-44228',
      publisher: 'Apache Logging Services',
      url: 'https://logging.apache.org/security.html#CVE-2021-44228',
    },
    {
      label: 'OpenSSL security advisory, 7 February 2023',
      publisher: 'OpenSSL',
      url: 'https://openssl-library.org/news/secadv/20230207.txt',
    },
    {
      label: 'Critical Patch Update, July 2026, CSAF',
      publisher: 'Oracle',
      url: 'https://www.oracle.com/docs/tech/security-alerts/cpujul2026csaf.json',
    },
    {
      label: 'Known Exploited Vulnerabilities catalog',
      publisher: 'CISA',
      url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
    },
    {
      label: 'TR-03183: Cyber Resilience Requirements for Manufacturers and Products',
      publisher: 'BSI',
      url: 'https://www.bsi.bund.de/EN/Themen/Unternehmen-und-Organisationen/Standards-und-Zertifizierung/Technische-Richtlinien/TR-nach-Thema-sortiert/tr03183/tr-03183.html',
    },
    {
      label: 'Commission guidance on the application of the Cyber Resilience Act, C(2026) 5252',
      publisher: 'European Commission',
      url: GUIDANCE,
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
      text: 'Does this CVE affect my firmware? Four questions first',
      href: '/articles/does-this-cve-affect-my-firmware',
    },
    {
      text: 'CSAF or CycloneDX VEX: what to publish for the CRA',
      href: '/articles/csaf-vs-cyclonedx-vex-for-cra',
    },
  ],
  files: [{ name: 'vex-decision-table.csv', table: 'decision' }],
};
