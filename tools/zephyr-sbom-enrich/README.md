# zephyr-sbom-enrich

Turns the SBOM that `west spdx` writes into one a vulnerability scanner can use.

> Status: 0.1.0, tested on synthetic fixtures shaped after Zephyr's SPDX writer (v4.4.2 and
> v3.7.0). It has not yet been run on a real Zephyr build. It lives in the zyvenlabs.com
> repository until it has its own (`zephyr-sbom-enrich`, MIT).

## Why

Since Zephyr 3.7, `west spdx` writes a CPE and a purl for Zephyr itself, and whatever a module's
`zephyr/module.yml` declares under `security: external-references`. In practice that is thin:

- In Zephyr 4.4.2, 6 of about 79 projects in the manifest declare identifiers. The HALs, LVGL,
  littlefs, OpenThread, zcbor, MCUboot, picolibc, CMSIS and FatFs declare none.
- Zephyr 3.7 to 4.1 write purls of type `github.com`, which no scanner reads. Zephyr up to 4.2
  spells the reference category `PACKAGE_MANAGER` instead of `PACKAGE-MANAGER`.
- `modules-deps.spdx` lists every module in the manifest, whether any of its code was compiled.
- osv-scanner reads `pkg:github` as a GitHub Action and ignores CPEs, so it matches nothing in a
  Zephyr SBOM. OSV itself can answer by upstream repository and release tag.
- The converters people reach for (`cyclonedx convert`, and the library under it) do not read
  SPDX tag-value.

## What it does

1. Reads every `.spdx` file in the directory `west spdx` wrote.
2. Joins each module's `-sources` package (repository, commit, compiled files) with its `-deps`
   package (declared identifiers).
3. Corrects the `github.com` purl type, reads `PACKAGE_MANAGER`, lowercases GitHub names.
4. With `--workspace`, finds the release each module's commit is based on (`git describe` in the
   module's checkout) and adds a purl for the upstream project at that release, plus a CPE where
   NVD has one. A module it knows nothing about gets a purl pinned to its commit.
5. Drops modules with no compiled file.
6. Writes CycloneDX 1.6 JSON.
7. With `--osv`, looks every component up in OSV by upstream repository and tag, and by commit.

It never writes a CPE without a version: a wildcard version matches every CVE for the product.

## Use

Python 3.9 or later, standard library only.

```sh
# In the build: the meta file west spdx needs, then the SPDX documents
west spdx --init -d build
west build -d build -b <board> <app> -- -DCONFIG_BUILD_OUTPUT_META=y
west spdx -d build

# Enrich, convert and look up
python3 zephyr_sbom_enrich.py build/spdx -o sbom.cdx.json --workspace ~/zephyrproject --osv

# Validate the result
cyclonedx validate --input-file sbom.cdx.json --input-version v1_6 --fail-on-errors
```

The summary on stderr lists every component, its identifiers, what was corrected or added, and,
with `--osv`, the advisories OSV returns for it.

## Known limits

- **OSV does not see Zephyr patch releases.** Its ranges enumerate mainline tags, so v4.4.2 returns
  nothing while v4.4.0 returns 92 advisories (27 September 2026). The summary shows the count per
  tag; for a patch release, read it as "unknown", not "clean".
- **The Zephyr CPE covers all of Zephyr.** A CVE in a subsystem your build leaves out (Bluetooth,
  OCPP, WireGuard, a modem driver) still matches it. That is a VEX decision, not an SBOM fix.
- **Vendor binary blobs** (BLE controllers, Wi-Fi libraries) are not in `west spdx` output up to
  4.4.2, so they are not here either.
- **CPEs** exist in NVD for Zephyr, Mbed TLS (under two vendors, both written) and OpenThread
  (`google:openthread`). On 27 September 2026 NVD had none for littlefs, LVGL, MCUboot, picolibc or
  zcbor. More upstream repositories and CPE prefixes can be added with `--map`:

  ```json
  { "cmsis_6": { "upstream": "https://github.com/ARM-software/CMSIS_6", "cpe": [] } }
  ```

## Tests

```sh
python3 -m unittest discover -s tests
```

To also validate the output against the official CycloneDX 1.6 schema, put `bom-1.6.schema.json`,
`spdx.schema.json` and `jsf-0.82.schema.json` from
[CycloneDX/specification](https://github.com/CycloneDX/specification/tree/master/schema) in a folder,
install `jsonschema`, and set `CYCLONEDX_SCHEMA_DIR` to that folder.
