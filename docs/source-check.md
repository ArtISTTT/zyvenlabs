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

# Source check, 27 September 2026: articles

What the first articles were checked against. Done with a research pass and scripts, not by a
lawyer.

## 4.1, `vex-justification-which-one` (published)

Confirmed from the primary text, quoted as written:

- **CISA, VEX Status Justifications (June 2022), sections 3.3 to 3.7:** the five definitions; the
  example "the compiler has stripped out the relevant function"; the warning that "a single path of
  execution should not be assumed"; "without exploiting at least one other vulnerability"; the
  three-part bar for inline mitigations; section 3.7.3 on how the last two differ.
- **CISA, Minimum Requirements for VEX (April 2023):** not_affected SHOULD carry a justification,
  and MUST carry an impact statement if it does not; affected MUST carry an action statement.
- **CISA, When to Issue VEX Information (November 2023):** issue under_investigation on disclosure,
  update on conclusion; updating the timestamp reaffirms a status. No document gives a deadline.
- **CSAF 2.0 (OASIS Standard):** flags (3.2.3.5), product_status (3.2.3.9), remediations (3.2.3.12,
  `no_fix_planned` and `none_available` allowed as action statements), threats (3.2.3.14), the VEX
  profile (4.5), tests 6.1.27.9 and 6.1.27.10, one justification flag per product (6.1.33). CSAF 2.1
  is Committee Specification Draft 03 (11 September 2026), in public review, and adds `unknown`.
- **CycloneDX 1.5, 1.6 and 1.7 schemas:** identical `analysis` enums; the justification
  descriptions quoted. No official mapping to the CISA five exists.
- **OpenVEX spec v0.2.0:** statuses, labels, "History is littered with examples of mitigation
  bypasses."
- **Advisories:** NVD CVE-2022-37434 (inflateGetHeader note); Apache, CVE-2021-44228 (log4j-core
  only); Mbed TLS advisory 2022-07, CVE-2022-35409 (`MBEDTLS_SSL_DTLS_CLIENT_PORT_REUSE`, the
  `MBEDTLS_SSL_IN_CONTENT_LEN` threshold of 210 to 571 bytes); OpenSSL advisory of 7 February 2023,
  CVE-2022-4450.
- **Zephyr and Mbed TLS source:** Mbed TLS 2.28.0 `ssl_msg.c` compiles the port-reuse code only when
  the option is defined, and its default `config.h` defines it; Zephyr v3.1.0 and v3.2.0 default to
  `config-tls-generic.h` (`CONFIG_MBEDTLS_CFG_FILE`), which never defines it, and pin Mbed TLS 3.1.0;
  `CONFIG_MBEDTLS_SSL_MAX_CONTENT_LEN` defaults to 1500. Zephyr main: `-ffunction-sections
-fdata-sections` (`arch/common/CMakeLists.txt`) and `--gc-sections`
  (`cmake/linker/ld/linker_flags.cmake`); `CONFIG_STACK_CANARIES` ends in a fatal error
  (`kernel/compiler_stack_protect.c`); no Kconfig for `-ftrivial-auto-var-init`; `.config` writes
  `# CONFIG_X is not set` (`doc/build/kconfig/setting.rst`).
- **GCC and Clang:** `-ftrivial-auto-var-init=zero` since GCC 12 (with the switch/goto caveat in the
  GCC manual); unconditional in Clang 16. Stack protector failure calls `__stack_chk_fail`.
- **Oracle, July 2026 CPU CSAF** (`cpujul2026csaf.json`, downloaded and counted by script): category
  `csaf_security_advisory`; flags 33 / 24 / 18 / 10 / 8 as stated; the CVE-2025-8869 impact threat
  is the CSAF definition verbatim.
- **BSI TR-03183-2 v2.1.0, 8.1.14:** vulnerability information not in the SBOM; CSAF, including the
  VEX profile, recommended.
- **CRA (Official Journal text via the Publications Office):** Annex I Part II points 1, 2 and 4,
  Article 14(1) and 14(2)(a) quoted as written. The regulation never uses "VEX".
- **Commission guidance C(2026) 5252, Annex (27 July 2026):** paragraph 213 ("reasonable degree of
  certainty") and paragraph 218 (not reachable, not subject to mandatory reporting; handling and
  reporting to the maintainer still apply), read in the PDF text.

The citations of the CRA (Annex I Part II points 1, 2 and 4, Articles 13 and 14) and of the
Commission guidance (paragraphs 213 and 218) were checked against the regulation text, and their
`{verify}` markers removed on 27 September 2026. One note stays open: the EUR-Lex link in the
sources has not been opened in a browser, because EUR-Lex blocks scripts.

## 4.3, `zephyr-sbom-that-scanners-can-read` (draft)

**The brief's premise no longer holds as written.** Since Zephyr 3.7 (commit 0d05318c96), `west spdx`
writes a CPE and a purl for Zephyr and copies each module's `security: external-references`.
What is true instead, read from Zephyr's source at v3.6.0, v3.7.0, v4.4.2 and main:

- 3.7 to 4.1 write the purl type as `github.com` (fixed in 4.2, d6c59f0b4d); up to 4.2 the category
  is `PACKAGE_MANAGER` (fixed in 4.3, 8bb976ad12); from 4.3 a CPE overwrites the package name.
- In 4.4.2, 6 of about 79 manifest projects declare identifiers.
- `modules-deps.spdx` lists every manifest module, compiled or not. Vendor blobs are missing up to
  4.4.2. The app and SDK packages carry no identifiers.
- osv-scanner v2.6.0 maps `pkg:github` to GitHub Actions, drops `pkg:generic`, ignores CPEs (read in
  osv-scalibr's `convert.go`, not executed). grype reads tag-value and matches CPEs.
- OSV API, queried 27 September 2026, through the script's own code: Mbed TLS v3.6.0 by repository
  and tag, 1 (CVE-2024-45158), only with the lowercase URL; Zephyr v4.4.0, 92; Zephyr v4.4.2, 0
  (OSV's ranges enumerate mainline tags only).
- NVD CPE dictionary, 27 September 2026: no entries for littlefs, LVGL, MCUboot, picolibc, zcbor;
  OpenThread is `o:google:openthread`; Mbed TLS is under both `arm` and `trustedfirmware`.

Not done: a real build. The draft and `tools/zephyr-sbom-enrich` wait for one run on a Zephyr v4.4.2
tree (the script's tests use synthetic fixtures shaped after `zspdx/writer.py`, validated with
`pyspdxtools`, and its output validates against the CycloneDX 1.6 schema).

# Source check, 5 October 2026: articles 4.4 and 4.5

Research pass against primary sources (advisory API, Zephyr source at v4.4.1, the Official Journal
text via the Publications Office, the Commission guidance PDF, the OASIS, CycloneDX and OpenVEX
specifications, tool documentation). Citation markers were removed where the quote was confirmed
verbatim, as for 4.1. Not a legal read.

## 4.4, `does-this-cve-affect-my-firmware` (published)

- **GHSA-fqhf-6v24-4px2 / CVE-2026-13214** (GitHub advisory API): range `>= 4.3.0, < 4.4.2`,
  patched 4.4.2, critical, CVSS 3.1 9.8 (AV:N/PR:N), CWE-787, published 24 August 2026; the
  advisory text on `parse_getconfig_msg()`, `skey[CISTR50]`, `strcpy()`, the WebSocket to the
  central system and the reader thread; fix commit afbf880b (`strncpy`, `CISTR50 - 1`).
- **Zephyr v4.4.1 source:** `subsys/net/lib/CMakeLists.txt:24` `add_subdirectory_ifdef(CONFIG_OCPP
ocpp)`; `subsys/net/lib/ocpp/Kconfig` (`config OCPP`, bool, EXPERIMENTAL, depends on
  JSON_LIBRARY and WEBSOCKET_CLIENT, no default); `ocpp_j.c:723` static `parse_getconfig_msg`,
  referenced only from the static table `ocpp_json_parser[]` (`:852`, entry `:859`), exported by
  `ocpp_parser_init()`; chain `ocpp_init()` (`ocpp.c:694`, no SYS_INIT) → `ocpp_parser_init` →
  `ocpp_upstream_init` → `k_thread_create(... ocpp_wsreader ...)` (`:575`) → `ocpp_wsreader` →
  `ocpp_process_server_msg` (`:312`) → `parse_rpc_msg` → `fn = ctx->pfn[pdu]` (`:345`) →
  `char skey[CISTR50]` (`:348`) → `fn(ui->recv_buf, skey)` (`:390-393`).
- **Build artifacts:** `.config` and `include/generated/zephyr/autoconf.h`
  (`cmake/modules/kconfig.cmake:12,81`); map file written unconditionally
  (`cmake/linker/ld/target.cmake:127`, copied to `zephyr.map`); `--cref` not passed (checked the
  ld and lld cmake files); `-ffunction-sections -fdata-sections` (`arch/common/CMakeLists.txt:43`)
  and `--gc-sections --build-id=none` (`cmake/linker/ld/linker_flags.cmake:5-8`); `CONFIG_LTO`
  adds `-flto=auto`; `west build -t rom_report` writes `rom.json`
  (`cmake/reports/CMakeLists.txt`); puncover target (`CMakeLists.txt:115-134`).
- **Indirect references:** `SYS_INIT` (`init.h`, `.z_init_*` sections), `STRUCT_SECTION_ITERABLE`
  (`sys/iterable_sections.h`, section `._<type>.static.<name>_`), `SHELL_CMD_REGISTER`,
  `NET_MGMT_REGISTER_EVENT_HANDLER`, `DEVICE_DT_DEFINE` (iterables), `K_WORK_DEFINE` (plain struct
  with the handler), `K_THREAD_DEFINE` (iterable), `IRQ_CONNECT` (`.intList`, gen_isr_tables.py).
- **GCC and ld manuals:** `-fcallgraph-info` (Developer Options; in the 10.1 manual, not 9.5; VCG;
  not under `-flto`); `--cref` ("for each symbol, a list of file names is given");
  `--print-gc-sections`. GNU cflow 1.8 (2025-07-30); CodeQL call graph; Frama-C Callgraph.
- **CRA (Official Journal text):** Art. 3(40), 3(41), 3(42); Art. 13(2), 13(3); Annex I Part II
  (1), (2), (3); Annex VII 1(b), 2(b), 3. **Commission guidance C(2026) 5252, paragraph 218** in
  full. Art. 14(2)(a) as checked on 27 September.
- **Formats:** no evidence-file field in CSAF, CycloneDX or OpenVEX; CSAF `document.references`
  (url + summary), CycloneDX vulnerability `properties`.
- **Vendor advisories with build-gated reasoning:** Espressif GHSA-3pp8-42fh-3j3c
  (`CONFIG_BT_AVRCP_ENABLED`), GHSA-g764-gwc3-75m5 (station-only not affected). Not used in the
  text beyond the pattern.

## 4.5, `csaf-vs-cyclonedx-vex-for-cra` (published)

- **CSAF 2.0:** VEX profile 4.5 (product tree, notes, cve/ids, status, impact statement as flag or
  impact threat, action statement); section 7.1 requirement numbers and titles 1–23; section 7.2
  roles (publisher 1–4; provider + 5–7, one of 8–10, 11–14 or 15–17; trusted provider + 18–20;
  lister 6, 21, 22; aggregator 1–6, 21–23); filename rule 5.1; DNS name
  `csaf.data.security.<domain>` (requirement 10); hashes "e.g. SHA-512 or SHA-3", MD5/SHA-1 not;
  mandatory `document` properties and enums. OASIS not-affected example
  `2022-evd-uc-01-na-001.json` (impact threat, no flag). CSAF 2.1: CSD03, 11 September 2026,
  public review to 29 September; adds `product_status.unknown`. BSI TR-03191 §3: committee drafts
  must not be used.
- **The artifact:** `vex-statement-csaf.json` passes the CSAF 2.0 JSON schema and every mandatory
  and optional test of `@secvisogram/csaf-validator-lib` (run locally, 3 October 2026);
  `vex-statement-cyclonedx.json` passes the CycloneDX 1.6 schema (jsonschema, with the SPDX and
  JSF sub-schemas).
- **CycloneDX:** bom-examples VEX README ("it is recommended to decouple the VEX from the BOM";
  BOM-Link `urn:cdx:serialNumber/version#bom-ref`); 1.6 schema enums; `cyclonedx validate`
  options; `convert` formats (no CSAF). cve-bin-tool `--vex-type csaf|cyclonedx|openvex`.
- **Readers:** Trivy (OpenVEX, CycloneDX, CSAF; VEX repository since 0.54.0; experimental); grype
  (OpenVEX, CSAF; CycloneDX open issue #2462); osv-scanner (none; issue #19); Dependency-Track
  (CycloneDX VEX in/out; CSAF issue #2353, OpenVEX issue #7094); vexctl (OpenVEX). Red Hat
  `csaf_vex` per CVE at security.access.redhat.com/data/csaf/v2/vex/; SUSE csaf-vex; Cisco VEX on
  request; Siemens and Oracle `csaf_security_advisory` (Oracle with VEX flags); CISA trusted
  provider. No big vendor found publishing CycloneDX VEX.
- **BSI:** TR-03183-2 v2.1.0 (2025-08-20) §8.1.14 ("it is required not to include",
  "recommended format ... is CSAF (including also VEX as a profile)"); TR-03183-3 v1.0.0 §3.1.5,
  §4.2.8; TR-03191 v1.0.1 §4.2, §4.5 (48 hours), §4.6 (trusted provider role), §3; BSIG § 44(4);
  CERT-Bund lister (`aggregator.category: lister`, 14 parties on 5 October 2026); ISO/IEC
  20153:2025 (IEC webstore, 2025-02-21). No tender text naming CSAF was found: the article says so.
- **EU and US:** CRA Annex I Part II (4), (5), (7), (8); no format words beyond the SBOM; Art.
  13(24); ENISA EUVD press release of 13 May 2025 on CSAF; CISA CSAF repository and provider
  metadata; 2026 Minimum Elements for an SBOM (29 July 2026, co-sealed by the BSI) naming VEX and
  CSAF.
