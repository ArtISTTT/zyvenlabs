# SPDX-License-Identifier: MIT
"""
Tests on synthetic fixtures shaped after zspdx/writer.py in Zephyr v4.4.2 and v3.7.0. They check
the logic; whether the script copes with a real `west spdx` run is checked by running it on one.

    python3 -m unittest discover -s tests

Set CYCLONEDX_SCHEMA_DIR to a folder holding bom-1.6.schema.json, spdx.schema.json and
jsf-0.82.schema.json (from github.com/CycloneDX/specification) to also validate the output
against the official schema. That needs the jsonschema package; everything else is stdlib.
"""
import io
import json
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stderr
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import zephyr_sbom_enrich as z  # noqa: E402

FIXTURES = Path(__file__).resolve().parent / "fixtures"
V442 = FIXTURES / "v4.4.2"
V370 = FIXTURES / "v3.7.0"
MB = "a3e190fe0f58b4c07a5ab79d3a0b1b8c9d2e1f3a"


def components(directory):
    return z.build_components(z.read_spdx_dir(directory))


def by_key(comps):
    return {c.key: c for c in comps}


class Parsing(unittest.TestCase):
    def test_counts_files_toward_the_package_before_them(self):
        packages = {p.spdxid: p for p in z.read_spdx_dir(V442)}
        self.assertEqual(packages["SPDXRef-zephyr-sources"].files, 2)
        self.assertEqual(packages["SPDXRef-lvgl-sources"].files, 0)

    def test_reads_external_references(self):
        packages = {p.spdxid: p for p in z.read_spdx_dir(V442)}
        self.assertIn(
            ("SECURITY", "cpe23Type", "cpe:2.3:a:arm:mbed_tls:4.1.0:*:*:*:*:*:*:*"),
            packages["SPDXRef-mbedtls-deps"].refs,
        )

    def test_skips_multi_line_text(self):
        text = "PackageName: x\nSPDXID: SPDXRef-x\nPackageComment: <text>line\nFileName: not a file\n</text>\n"
        (pkg,) = z.parse_tag_value(text)
        self.assertEqual(pkg.files, 0)


class Identifiers(unittest.TestCase):
    def test_fixes_the_github_com_purl_type(self):
        purl, note = z.normalize_purl("pkg:github.com/zephyrproject-rtos/zephyr@v3.7.0")
        self.assertEqual(purl, "pkg:github/zephyrproject-rtos/zephyr@v3.7.0")
        self.assertIn("github.com", note)

    def test_lowercases_github_names_and_keeps_the_version(self):
        purl, _ = z.normalize_purl("pkg:github/Mbed-TLS/mbedtls@V3.5.2")
        self.assertEqual(purl, "pkg:github/mbed-tls/mbedtls@V3.5.2")

    def test_leaves_other_purls_alone(self):
        purl = "pkg:generic/hostap@hostap_2_11?vcs_url=git://w1.fi/hostap.git"
        self.assertEqual(z.normalize_purl(purl), (purl, ""))

    def test_reads_a_version_out_of_a_tag(self):
        self.assertEqual(z.version_from_tag("v3.6.2"), "3.6.2")
        self.assertEqual(z.version_from_tag("TF-Mv2.2.2"), "2.2.2")
        self.assertEqual(z.version_from_tag("hostap_2_11"), "2.11")
        self.assertEqual(z.version_from_tag("main"), "")

    def test_writes_a_full_cpe(self):
        self.assertEqual(
            z.cpe_for("a:trustedfirmware:mbed_tls", "4.1.0"),
            "cpe:2.3:a:trustedfirmware:mbed_tls:4.1.0:*:*:*:*:*:*:*",
        )
        self.assertEqual(z.cpe_for("o:zephyrproject:zephyr", "4.4.2").count(":"), 12)


class Components(unittest.TestCase):
    def test_joins_sources_and_deps_per_module(self):
        _, comps = components(V442)
        c = by_key(comps)
        self.assertEqual(list(c), ["zephyr", "hal-nordic", "lvgl", "mbedtls"])
        self.assertEqual(c["mbedtls"].revision, MB)
        self.assertEqual(c["mbedtls"].repo, "https://github.com/zephyrproject-rtos/mbedtls")
        self.assertEqual(c["mbedtls"].version, "4.1.0")
        self.assertEqual(c["mbedtls"].purls, ["pkg:github/mbed-tls/mbedtls@v4.1.0"])
        self.assertEqual(c["hal-nordic"].name, "hal_nordic")
        self.assertEqual(c["zephyr"].version, "4.4.2")

    def test_names_the_application(self):
        app, _ = components(V442)
        self.assertEqual(app, "app")

    def test_reads_the_zephyr_3_7_spelling(self):
        _, comps = components(V370)
        zephyr = by_key(comps)["zephyr"]
        self.assertEqual(zephyr.purls, ["pkg:github/zephyrproject-rtos/zephyr@v3.7.0"])
        self.assertTrue(any("PACKAGE_MANAGER" in n for n in zephyr.notes))

    def test_drops_modules_with_nothing_compiled(self):
        _, comps = components(V442)
        kept, dropped = z.drop_unbuilt(comps)
        self.assertEqual([c.key for c in dropped], ["lvgl"])
        self.assertIn("zephyr", [c.key for c in kept])


def fake_workspace(describe):
    """A runner that answers `west list` and `git describe` the way a workspace would."""

    def runner(cmd, cwd):
        if cmd[:2] == ["west", "list"]:
            return "zephyr|/ws/zephyr\nmbedtls|/ws/modules/crypto/mbedtls\nhal_nordic|/ws/modules/hal/nordic"
        if cmd[:2] == ["git", "describe"]:
            answer = describe.get(str(cwd))
            if answer is None:
                raise z.subprocess.CalledProcessError(128, cmd)
            return answer
        raise AssertionError(cmd)

    return runner


class Enrichment(unittest.TestCase):
    def setUp(self):
        _, self.comps = components(V442)
        z.describe_from_workspace(
            self.comps,
            Path("/ws"),
            fake_workspace({"/ws/modules/crypto/mbedtls": "v4.1.0-3-ga3e190f"}),
        )
        z.enrich(self.comps, z.KNOWN)
        self.c = by_key(self.comps)

    def test_finds_the_release_a_fork_is_based_on(self):
        self.assertEqual(self.c["mbedtls"].tag, "v4.1.0")
        self.assertEqual(self.c["mbedtls"].distance, 3)

    def test_writes_both_vendors_nvd_uses_for_mbed_tls(self):
        self.assertEqual(
            self.c["mbedtls"].cpes,
            [
                "cpe:2.3:a:arm:mbed_tls:4.1.0:*:*:*:*:*:*:*",
                "cpe:2.3:a:trustedfirmware:mbed_tls:4.1.0:*:*:*:*:*:*:*",
            ],
        )

    def test_pins_an_unknown_module_to_its_commit(self):
        hal = self.c["hal-nordic"]
        self.assertEqual(hal.purls, [f"pkg:github/zephyrproject-rtos/hal_nordic@{hal.revision}"])
        self.assertEqual(hal.cpes, [])
        self.assertTrue(any("version unknown" in n for n in hal.notes))

    def test_never_writes_a_cpe_without_a_version(self):
        for comp in self.comps:
            for cpe in comp.cpes:
                self.assertNotEqual(cpe.split(":")[5], "*", cpe)


class CycloneDX(unittest.TestCase):
    def bom(self):
        app, comps = components(V442)
        z.enrich(comps, z.KNOWN)
        comps, _ = z.drop_unbuilt(comps)
        return z.cyclonedx(app, comps, timestamp="2026-09-27T10:00:00Z", serial="urn:uuid:00000000-0000-4000-8000-000000000000")

    def test_describes_the_build_as_firmware_on_zephyr(self):
        bom = self.bom()
        self.assertEqual(bom["specVersion"], "1.6")
        self.assertEqual(bom["metadata"]["component"]["type"], "firmware")
        types = {c["bom-ref"]: c["type"] for c in bom["components"]}
        self.assertEqual(types["zephyr"], "operating-system")
        self.assertEqual(types["mbedtls"], "library")
        self.assertEqual(bom["dependencies"][0]["dependsOn"], ["zephyr", "hal-nordic", "mbedtls"])

    def test_keeps_the_commit_next_to_the_version(self):
        mbedtls = next(c for c in self.bom()["components"] if c["bom-ref"] == "mbedtls")
        props = {p["name"]: p["value"] for p in mbedtls["properties"]}
        self.assertEqual(props["zephyr:revision"], MB)
        self.assertEqual(mbedtls["cpe"], "cpe:2.3:a:arm:mbed_tls:4.1.0:*:*:*:*:*:*:*")

    @unittest.skipUnless(os.environ.get("CYCLONEDX_SCHEMA_DIR"), "CYCLONEDX_SCHEMA_DIR not set")
    def test_validates_against_the_official_schema(self):
        import jsonschema  # noqa: PLC0415
        from referencing import Registry, Resource  # noqa: PLC0415

        folder = Path(os.environ["CYCLONEDX_SCHEMA_DIR"])
        schemas = {n: json.loads((folder / n).read_text()) for n in ("bom-1.6.schema.json", "spdx.schema.json", "jsf-0.82.schema.json")}
        registry = Registry().with_resources((n, Resource.from_contents(s)) for n, s in schemas.items())
        jsonschema.Draft7Validator(schemas["bom-1.6.schema.json"], registry=registry).validate(self.bom())


class OSV(unittest.TestCase):
    def test_asks_by_upstream_repository_and_tag_in_both_spellings(self):
        comp = z.Component(key="mbedtls", name="mbedtls", tag="v3.6.0", revision=MB)
        queries = z.osv_queries(comp, z.KNOWN)
        self.assertEqual(
            queries[:2],
            [
                {"package": {"ecosystem": "GIT", "name": "https://github.com/Mbed-TLS/mbedtls"}, "version": "v3.6.0"},
                {"package": {"ecosystem": "GIT", "name": "https://github.com/mbed-tls/mbedtls"}, "version": "v3.6.0"},
            ],
        )
        self.assertEqual(queries[2], {"commit": MB})

    def test_collects_ids_per_component_from_one_batch(self):
        comps = [z.Component(key="mbedtls", name="mbedtls", tag="v3.6.0"), z.Component(key="lvgl", name="lvgl")]
        sent = {}

        def fetch(body):
            sent.update(body)
            return {"results": [{"vulns": [{"id": "CVE-2024-45158"}]}, {}]}

        self.assertEqual(z.osv_lookup(comps, z.KNOWN, fetch), {"mbedtls": ["CVE-2024-45158"], "lvgl": []})
        self.assertEqual(len(sent["queries"]), 2)


class CommandLine(unittest.TestCase):
    def test_writes_the_sbom_and_reports(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "sbom.cdx.json"
            log = io.StringIO()
            with redirect_stderr(log):
                self.assertEqual(z.main([str(V442), "-o", str(out)]), 0)
            bom = json.loads(out.read_text())
        self.assertEqual(len(bom["components"]), 3)
        self.assertIn("1 modules dropped", log.getvalue())


if __name__ == "__main__":
    unittest.main()
