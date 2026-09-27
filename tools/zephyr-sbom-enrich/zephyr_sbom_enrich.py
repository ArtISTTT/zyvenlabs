#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Zyven Labs LLC
"""
zephyr-sbom-enrich: turn what `west spdx` writes into an SBOM a vulnerability scanner can use.

    zephyr-sbom-enrich BUILD_DIR/spdx -o sbom.cdx.json [--workspace WEST_TOPDIR] [--osv]

What `west spdx` gives you (Zephyr 3.7 and later) and what this does about it:

  * Zephyr itself carries a CPE and a purl, if the tree is on a release tag. Kept.
  * A module carries identifiers only if its zephyr/module.yml declares them. In Zephyr 4.4.2
    that is 6 of about 79 projects. For the rest this adds a purl for the upstream project at the
    release the module is based on, found with `git describe` in the west workspace, and a CPE
    where NVD has one for the project (see KNOWN below).
  * Zephyr 3.7 to 4.1 write purls of type `github.com`, which no scanner reads, and Zephyr up to
    4.2 spells the reference category PACKAGE_MANAGER. Both are corrected. GitHub purl names are
    lowercased, as the purl spec asks.
  * modules-deps.spdx lists every module in the manifest, compiled or not. Modules with no file
    in the build are dropped (keep them with --keep-unbuilt).
  * The output is CycloneDX 1.6 JSON, written directly: the usual converters do not read SPDX
    tag-value.
  * With --osv, every component is looked up in OSV by upstream repository and release tag, and
    by commit. osv-scanner cannot do this from a purl: it reads pkg:github as a GitHub Action.

Standard library only. Python 3.9 or later.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import urllib.request
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Callable, Optional

__version__ = "0.1.0"

# Upstream repositories of Zephyr modules, and the NVD CPE prefixes for them (part:vendor:product).
# Only CPE names found in NVD's CPE dictionary are listed. On 27 September 2026 NVD had none for
# littlefs, LVGL, MCUboot, picolibc or zcbor, so for those a CPE would match nothing. Extend or
# override with --map FILE (same shape, JSON).
KNOWN: dict[str, dict] = {
    "zephyr": {
        "upstream": "https://github.com/zephyrproject-rtos/zephyr",
        "cpe": ["o:zephyrproject:zephyr"],
    },
    # NVD files Mbed TLS under two vendors, depending on the version and the CVE. Both are written.
    "mbedtls": {
        "upstream": "https://github.com/Mbed-TLS/mbedtls",
        "cpe": ["a:arm:mbed_tls", "a:trustedfirmware:mbed_tls"],
    },
    "openthread": {
        "upstream": "https://github.com/openthread/openthread",
        "cpe": ["o:google:openthread"],
    },
    "littlefs": {"upstream": "https://github.com/littlefs-project/littlefs", "cpe": []},
    "lvgl": {"upstream": "https://github.com/lvgl/lvgl", "cpe": []},
    "mcuboot": {"upstream": "https://github.com/mcu-tools/mcuboot", "cpe": []},
    "picolibc": {"upstream": "https://github.com/picolibc/picolibc", "cpe": []},
    "zcbor": {"upstream": "https://github.com/NordicSemiconductor/zcbor", "cpe": []},
}

OSV_BATCH = "https://api.osv.dev/v1/querybatch"


# --- Reading SPDX tag-value ------------------------------------------------------------------


@dataclass
class Package:
    name: str
    spdxid: str = ""
    version: str = ""
    download: str = ""
    refs: list = field(default_factory=list)  # (category, type, locator)
    files: int = 0
    document: str = ""


def parse_tag_value(text: str, document: str = "") -> list:
    """Packages in one SPDX 2.x tag-value document. Files count toward the package before them."""
    packages: list = []
    current: Optional[Package] = None
    in_text = False
    for line in text.splitlines():
        # Multi-line values are wrapped in <text>...</text>; nothing inside them is a tag.
        if in_text:
            in_text = "</text>" not in line
            continue
        tag, sep, value = line.partition(":")
        if not sep:
            continue
        value = value.strip()
        if value.startswith("<text>") and "</text>" not in value:
            in_text = True
        if tag == "PackageName":
            current = Package(name=value, document=document)
            packages.append(current)
        elif current is None:
            continue
        elif tag == "SPDXID" and not current.spdxid:
            current.spdxid = value
        elif tag == "PackageVersion":
            current.version = value
        elif tag == "PackageDownloadLocation":
            current.download = value
        elif tag == "ExternalRef":
            parts = value.split(None, 2)
            if len(parts) == 3:
                current.refs.append(tuple(parts))
        elif tag == "FileName":
            current.files += 1
    return packages


def read_spdx_dir(directory: Path) -> list:
    packages: list = []
    for path in sorted(directory.glob("*.spdx")):
        packages += parse_tag_value(path.read_text(encoding="utf-8"), path.name)
    return packages


# --- Identifiers ------------------------------------------------------------------------------

GIT_DOWNLOAD = re.compile(r"^git\+(?P<url>.+?)@(?P<rev>[0-9A-Za-z._/-]+)$")
GITHUB = re.compile(r"^(?:https?://|git@)github\.com[/:](?P<org>[^/]+)/(?P<repo>[^/]+?)(?:\.git)?/?$")


def key_of(name: str) -> str:
    """The module name as a lookup key: SPDX ids turn "_" into "-", so both forms meet here."""
    return name.replace("_", "-").lower()


def normalize_purl(purl: str) -> tuple:
    """(purl, note). Fixes the type Zephyr 3.7 to 4.1 wrote, lowercases GitHub names."""
    note = ""
    if purl.startswith("pkg:github.com/"):
        purl = "pkg:github/" + purl[len("pkg:github.com/") :]
        note = "purl type github.com corrected to github"
    m = re.match(r"^pkg:github/([^/@?#]+)/([^@?#]+)(.*)$", purl)
    if m:
        lowered = f"pkg:github/{m.group(1).lower()}/{m.group(2).lower()}{m.group(3)}"
        if lowered != purl and not note:
            note = "purl lowercased"
        purl = lowered
    return purl, note


def github_purl(url: str, version: str) -> Optional[str]:
    m = GITHUB.match(url)
    if not m or not version:
        return None
    return f"pkg:github/{m.group('org').lower()}/{m.group('repo').lower()}@{version}"


def version_from_tag(tag: str) -> str:
    """v3.6.2 -> 3.6.2, TF-Mv2.2.2 -> 2.2.2, hostap_2_11 -> 2.11. Empty if no version is in it."""
    m = re.search(r"(\d+(?:[._]\d+)+)", tag)
    return m.group(1).replace("_", ".") if m else ""


def cpe_for(prefix: str, version: str) -> str:
    part, vendor, product = prefix.split(":")
    update = "-" if part == "o" else "*"
    return f"cpe:2.3:{part}:{vendor}:{product}:{version}:{update}:*:*:*:*:*:*"


# --- Components -------------------------------------------------------------------------------


@dataclass
class Component:
    key: str
    name: str
    repo: str = ""
    revision: str = ""
    tag: str = ""
    distance: Optional[int] = None  # commits on top of `tag`; 0 means the release itself
    version: str = ""
    purls: list = field(default_factory=list)
    cpes: list = field(default_factory=list)
    files: int = 0
    notes: list = field(default_factory=list)

    def add_purl(self, purl: Optional[str], note: str = "") -> None:
        if purl and purl not in self.purls:
            self.purls.append(purl)
            if note:
                self.notes.append(note)

    def add_cpe(self, cpe: str, note: str = "") -> None:
        if cpe not in self.cpes:
            self.cpes.append(cpe)
            if note:
                self.notes.append(note)


def build_components(packages: list) -> tuple:
    """(application name, components). Joins each module's -sources and -deps packages."""
    app = "application"
    found: dict = {}

    def get(key: str, name: str) -> Component:
        if key not in found:
            found[key] = Component(key=key, name=name)
        return found[key]

    for pkg in packages:
        sid = pkg.spdxid
        if sid == "SPDXRef-app-sources":
            continue
        m = re.fullmatch(r"SPDXRef-(.+)-(sources|deps)", sid)
        if not m:
            continue
        key, kind = key_of(m.group(1)), m.group(2)
        name = pkg.name[: -len("-sources")] if pkg.name.endswith("-sources") else m.group(1)
        comp = get(key, name)
        if kind == "sources":
            comp.name = name
            comp.files = pkg.files
            dl = GIT_DOWNLOAD.match(pkg.download)
            if dl:
                comp.repo, comp.revision = dl.group("url"), dl.group("rev")
            if pkg.version and re.fullmatch(r"v?\d+(\.\d+)+", pkg.version):
                comp.version = pkg.version.lstrip("v")
        for category, ref_type, locator in pkg.refs:
            if ref_type == "purl":
                purl, note = normalize_purl(locator)
                if category == "PACKAGE_MANAGER":
                    note = (note + "; " if note else "") + "category PACKAGE_MANAGER read as PACKAGE-MANAGER"
                comp.add_purl(purl, note)
            elif ref_type == "cpe23Type":
                comp.add_cpe(locator)
                if not comp.version:
                    comp.version = locator.split(":")[5] if locator.count(":") >= 5 else ""
    for pkg in packages:
        if pkg.spdxid == "SPDXRef-app-sources" and pkg.name:
            app = pkg.name[: -len("-sources")] if pkg.name.endswith("-sources") else pkg.name
    comps = sorted(found.values(), key=lambda c: (c.key != "zephyr", c.key))
    return app, comps


Runner = Callable[[list, Optional[Path]], str]


def run(cmd: list, cwd: Optional[Path] = None) -> str:
    return subprocess.run(cmd, cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()


def describe_from_workspace(comps: list, workspace: Path, runner: Runner = run) -> None:
    """Finds the release tag each module's commit is based on, with `git describe` in its checkout."""
    listing = runner(["west", "list", "-f", "{name}|{abspath}"], workspace)
    paths = {}
    for line in listing.splitlines():
        name, _, path = line.partition("|")
        paths[key_of(name)] = Path(path)
    for comp in comps:
        path = paths.get(comp.key)
        if not path or not comp.revision:
            continue
        try:
            described = runner(["git", "describe", "--tags", "--long", comp.revision], path)
        except (subprocess.CalledProcessError, FileNotFoundError):
            comp.notes.append("no tag reachable from its commit: version unknown")
            continue
        m = re.fullmatch(r"(?P<tag>.+)-(?P<n>\d+)-g[0-9a-f]+", described)
        if m:
            comp.tag, comp.distance = m.group("tag"), int(m.group("n"))
            if not comp.version:
                comp.version = version_from_tag(comp.tag)


def enrich(comps: list, known: dict) -> None:
    for comp in comps:
        info = known.get(comp.key) or known.get(re.sub(r"-\d+(\.\d+)*$", "", comp.key)) or {}
        upstream = info.get("upstream", "")
        if upstream and comp.tag:
            comp.add_purl(github_purl(upstream, comp.tag), f"purl added for upstream {comp.tag}")
        elif comp.repo and comp.revision and not comp.purls:
            comp.add_purl(github_purl(comp.repo, comp.revision), "purl added, pinned to the commit")
        if comp.version:
            for prefix in info.get("cpe", []):
                comp.add_cpe(cpe_for(prefix, comp.version), f"CPE added: {prefix}")


def drop_unbuilt(comps: list) -> tuple:
    kept = [c for c in comps if c.key == "zephyr" or c.files > 0]
    dropped = [c for c in comps if c not in kept]
    return kept, dropped


# --- CycloneDX --------------------------------------------------------------------------------


def cyclonedx(app: str, comps: list, timestamp: Optional[str] = None, serial: Optional[str] = None) -> dict:
    def component(c: Component) -> dict:
        out = {
            "type": "operating-system" if c.key == "zephyr" else "library",
            "bom-ref": c.key,
            "name": c.name,
            "version": c.version or c.revision or "unknown",
        }
        if c.purls:
            out["purl"] = c.purls[0]
        if c.cpes:
            out["cpe"] = c.cpes[0]
        if c.repo:
            ref = {"type": "vcs", "url": c.repo}
            if c.revision:
                ref["comment"] = f"commit {c.revision}"
            out["externalReferences"] = [ref]
        props = [{"name": "zephyr:files-compiled", "value": str(c.files)}]
        if c.revision:
            props.append({"name": "zephyr:revision", "value": c.revision})
        if c.tag:
            props.append({"name": "zephyr:based-on-tag", "value": c.tag})
            props.append({"name": "zephyr:commits-on-top", "value": str(c.distance or 0)})
        props += [{"name": "zephyr:alternate-cpe", "value": x} for x in c.cpes[1:]]
        props += [{"name": "zephyr:alternate-purl", "value": x} for x in c.purls[1:]]
        out["properties"] = props
        return out

    return {
        "bomFormat": "CycloneDX",
        "specVersion": "1.6",
        "serialNumber": serial or f"urn:uuid:{uuid.uuid4()}",
        "version": 1,
        "metadata": {
            "timestamp": timestamp or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "tools": {
                "components": [
                    {"type": "application", "name": "zephyr-sbom-enrich", "version": __version__}
                ]
            },
            "component": {"type": "firmware", "bom-ref": "application", "name": app},
        },
        "components": [component(c) for c in comps],
        "dependencies": [
            {"ref": "application", "dependsOn": [c.key for c in comps]},
            *({"ref": c.key} for c in comps),
        ],
    }


# --- OSV --------------------------------------------------------------------------------------

Fetch = Callable[[dict], dict]


def post_osv(body: dict) -> dict:
    request = urllib.request.Request(
        OSV_BATCH, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)


def osv_queries(comp: Component, known: dict) -> list:
    """By upstream repository and tag (OSV's GIT ecosystem), and by commit when it is upstream's."""
    info = known.get(comp.key) or known.get(re.sub(r"-\d+(\.\d+)*$", "", comp.key)) or {}
    upstream = info.get("upstream", "")
    queries = []
    if upstream and comp.tag:
        # OSV records spell repository URLs inconsistently; ask with both spellings.
        for name in dict.fromkeys([upstream, upstream.lower()]):
            queries.append({"package": {"ecosystem": "GIT", "name": name}, "version": comp.tag})
    if comp.revision and re.fullmatch(r"[0-9a-f]{40}", comp.revision):
        queries.append({"commit": comp.revision})
    return queries


def osv_lookup(comps: list, known: dict, fetch: Fetch = post_osv) -> dict:
    """{component key: sorted vulnerability ids}. One batch request."""
    plan = [(c.key, q) for c in comps for q in osv_queries(c, known)]
    found: dict = {c.key: set() for c in comps}
    if plan:
        results = fetch({"queries": [q for _, q in plan]}).get("results", [])
        for (key, _), result in zip(plan, results):
            found[key].update(v["id"] for v in result.get("vulns", []) or [])
    return {k: sorted(v) for k, v in found.items()}


# --- Command line -----------------------------------------------------------------------------


def main(argv: Optional[list] = None) -> int:
    parser = argparse.ArgumentParser(prog="zephyr-sbom-enrich", description=__doc__.split("\n\n")[0])
    parser.add_argument("spdx_dir", type=Path, help="the directory `west spdx` wrote, BUILD_DIR/spdx")
    parser.add_argument("-o", "--output", type=Path, help="CycloneDX JSON to write (default: stdout)")
    parser.add_argument("--workspace", type=Path, help="west workspace, to find each module's release tag")
    parser.add_argument("--map", type=Path, help="JSON with more upstream repositories and CPE prefixes")
    parser.add_argument("--keep-unbuilt", action="store_true", help="keep modules with no compiled file")
    parser.add_argument("--osv", action="store_true", help="look every component up in OSV")
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    args = parser.parse_args(argv)

    if not any(args.spdx_dir.glob("*.spdx")):
        parser.error(f"no .spdx files in {args.spdx_dir}")
    known = dict(KNOWN)
    if args.map:
        known.update({key_of(k): v for k, v in json.loads(args.map.read_text()).items()})

    app, comps = build_components(read_spdx_dir(args.spdx_dir))
    if args.workspace:
        describe_from_workspace(comps, args.workspace)
    enrich(comps, known)
    dropped: list = []
    if not args.keep_unbuilt:
        comps, dropped = drop_unbuilt(comps)

    bom = json.dumps(cyclonedx(app, comps), indent=2) + "\n"
    if args.output:
        args.output.write_text(bom, encoding="utf-8")
    else:
        sys.stdout.write(bom)

    log = sys.stderr
    print(f"{len(comps)} components, {len(dropped)} modules dropped (nothing compiled)", file=log)
    for c in comps:
        ids = ", ".join(c.purls[:1] + c.cpes[:1]) or "no identifier"
        print(f"  {c.name:<24} {c.version or '?':<12} {ids}", file=log)
        for note in c.notes:
            print(f"    {note}", file=log)
    if args.osv:
        print("\nOSV, by upstream repository and tag, and by commit:", file=log)
        for key, ids in osv_lookup(comps, known).items():
            print(f"  {key:<24} {len(ids):>4}  {' '.join(ids[:8])}{' ...' if len(ids) > 8 else ''}", file=log)
    return 0


if __name__ == "__main__":
    sys.exit(main())
