#!/usr/bin/env python3
"""
Rebuilds the self-hosted font files and the fallback-metrics stylesheet.

You only need this when changing typefaces, weights or the character set.
The outputs are committed, so a normal `npm run build` never runs it.

    python3 -m venv .venv-fonts
    .venv-fonts/bin/pip install fonttools brotli
    .venv-fonts/bin/python scripts/build-fonts.py

Outputs
    src/assets/fonts/*.woff2          Latin subsets with trimmed variable axes (shipped):
                                      one weight (400) throughout, by design: see DESIGN.md, "One weight".
                                      Literata roman and italic keep the optical-size axis (12-72);
                                      Martian Mono has its width pinned at 80 (condensed)
    src/assets/og-fonts/*.ttf         static instances for build-time OG images (not shipped)
    src/styles/font-fallbacks.css     size-adjusted local fallbacks, so font swap causes no layout shift

Fallback metrics are measured against Georgia and Courier New, which must be
installed (they are on macOS and Windows).
"""
import io
import os
import sys
import urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, ".font-cache")
OUT = os.path.join(ROOT, "src/assets/fonts")
OG = os.path.join(ROOT, "src/assets/og-fonts")
CSS = os.path.join(ROOT, "src/styles/font-fallbacks.css")
GF = "https://raw.githubusercontent.com/google/fonts/main/ofl"

SOURCES = {
    "literata.ttf": f"{GF}/literata/Literata%5Bopsz%2Cwght%5D.ttf",
    "literata-italic.ttf": f"{GF}/literata/Literata-Italic%5Bopsz%2Cwght%5D.ttf",
    "martian-mono.ttf": f"{GF}/martianmono/MartianMono%5Bwdth%2Cwght%5D.ttf",
    "OFL-Literata.txt": f"{GF}/literata/OFL.txt",
    "OFL-MartianMono.txt": f"{GF}/martianmono/OFL.txt",
}

# Basic Latin, Latin-1 and the punctuation the copy uses. If a name ever needs a letter outside
# Latin-1 (for example U+0100-017F, Latin Extended-A), add the range here and re-run. It costs ~19 kB.
UNICODES = "U+0020-007E,U+00A0-00FF,U+2010-2015,U+2018-201E,U+2020-2022,U+2026,U+2030,U+2032-2033,U+2039-203A,U+20AC,U+2122,U+2190-2193,U+2212"
# OpenType features kept per file. Small caps and the tabular figures live in the roman only.
BASE = ["kern", "liga", "ccmp", "locl", "mark", "mkmk"]
FEATURES = {
    "roman": BASE + ["smcp", "tnum", "pnum", "lnum", "onum"],
    "italic": BASE + ["lnum", "onum"],
    "mono": BASE,
}

# English letter frequencies (per cent), plus the space. Used to weight average glyph width.
FREQ = {
    "a": 8.2, "b": 1.5, "c": 2.8, "d": 4.3, "e": 12.7, "f": 2.2, "g": 2.0, "h": 6.1, "i": 7.0,
    "j": 0.15, "k": 0.77, "l": 4.0, "m": 2.4, "n": 6.7, "o": 7.5, "p": 1.9, "q": 0.095, "r": 6.0,
    "s": 6.3, "t": 9.1, "u": 2.8, "v": 0.98, "w": 2.4, "x": 0.15, "y": 2.0, "z": 0.074, " ": 18.0,
}

FALLBACK_DIRS = ["/System/Library/Fonts/Supplemental", "C:/Windows/Fonts", "/usr/share/fonts/truetype/msttcorefonts"]


def fetch():
    os.makedirs(CACHE, exist_ok=True)
    for name, url in SOURCES.items():
        path = os.path.join(CACHE, name)
        if not os.path.exists(path):
            print("fetch", name)
            urllib.request.urlretrieve(url, path)


def subset_font(src, limits, features="roman"):
    font = TTFont(os.path.join(CACHE, src))
    opts = subset.Options()
    opts.layout_features = FEATURES[features]
    opts.name_IDs = [1, 2, 3, 4, 6]
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=subset.parse_unicodes(UNICODES))
    sub.subset(font)
    buf = io.BytesIO()
    font.save(buf)
    buf.seek(0)
    return instancer.instantiateVariableFont(TTFont(buf), limits)


def save(font, path, flavor=None):
    font.flavor = flavor
    font.save(path)
    print(f"  {os.path.relpath(path, ROOT):48s} {os.path.getsize(path) / 1024:6.1f} kB")


def avg_width(font):
    cmap, hmtx, upm = font.getBestCmap(), font["hmtx"], font["head"].unitsPerEm
    total = sum(FREQ.values())
    return sum(hmtx[cmap[ord(ch)]][0] * w for ch, w in FREQ.items()) / total / upm


def vertical(font):
    upm, hhea = font["head"].unitsPerEm, font["hhea"]
    return hhea.ascent / upm, abs(hhea.descent) / upm, hhea.lineGap / upm


def find_fallback(filename):
    for d in FALLBACK_DIRS:
        p = os.path.join(d, filename)
        if os.path.exists(p):
            return TTFont(p)
    sys.exit(f"Fallback font {filename} not found; run this script on macOS or Windows.")


def fallback_face(family, local_names, web, fallback, style="normal", weight="400"):
    adjust = avg_width(web) / avg_width(fallback)
    asc, desc, gap = vertical(web)
    src = ", ".join(f'local("{n}")' for n in local_names)
    return (
        f"@font-face {{\n"
        f'  font-family: "{family}";\n'
        f"  font-style: {style};\n"
        f"  font-weight: {weight};\n"
        f"  src: {src};\n"
        f"  size-adjust: {adjust * 100:.2f}%;\n"
        f"  ascent-override: {asc / adjust * 100:.2f}%;\n"
        f"  descent-override: {desc / adjust * 100:.2f}%;\n"
        f"  line-gap-override: {gap / adjust * 100:.2f}%;\n"
        f"}}\n"
    )


def main():
    fetch()
    for d in (OUT, OG):
        os.makedirs(d, exist_ok=True)

    print("web fonts")
    save(subset_font("literata.ttf", {"wght": 400, "opsz": (12, 72)}), f"{OUT}/literata-roman.woff2", "woff2")
    save(subset_font("literata-italic.ttf", {"wght": 400, "opsz": (12, 72)}, "italic"), f"{OUT}/literata-italic.woff2", "woff2")
    save(subset_font("martian-mono.ttf", {"wght": 400, "wdth": 80}, "mono"), f"{OUT}/martian-mono.woff2", "woff2")
    for lic in ("OFL-Literata.txt", "OFL-MartianMono.txt"):
        with open(os.path.join(CACHE, lic), "rb") as a, open(os.path.join(OUT, lic), "wb") as b:
            b.write(a.read())

    print("og fonts (static instances, build-time only)")
    save(subset_font("literata.ttf", {"wght": 400, "opsz": 72}), f"{OG}/Literata-Display.ttf")
    save(subset_font("literata-italic.ttf", {"wght": 400, "opsz": 72}), f"{OG}/Literata-DisplayItalic.ttf")
    save(subset_font("martian-mono.ttf", {"wght": 400, "wdth": 80}), f"{OG}/MartianMono-Condensed.ttf")

    print("fallback metrics")
    georgia, georgia_i, courier = find_fallback("Georgia.ttf"), find_fallback("Georgia Italic.ttf"), find_fallback("Courier New.ttf")
    faces = [
        "/* Generated by scripts/build-fonts.py. Do not edit by hand. */\n",
        fallback_face("Literata Fallback", ["Georgia"], subset_font("literata.ttf", {"wght": 400, "opsz": 18}), georgia),
        fallback_face("Literata Fallback", ["Georgia Italic", "Georgia-Italic"], subset_font("literata-italic.ttf", {"wght": 400, "opsz": 18}), georgia_i, style="italic"),
        fallback_face("Literata Display Fallback", ["Georgia"], subset_font("literata.ttf", {"wght": 400, "opsz": 72}), georgia),
        fallback_face("Literata Display Fallback", ["Georgia Italic", "Georgia-Italic"], subset_font("literata-italic.ttf", {"wght": 400, "opsz": 72}), georgia_i, style="italic"),
        fallback_face("Martian Mono Fallback", ["Courier New"], subset_font("martian-mono.ttf", {"wght": 400, "wdth": 80}), courier),
    ]
    with open(CSS, "w") as f:
        f.write("\n".join(faces))
    print(f"  wrote {os.path.relpath(CSS, ROOT)}")


if __name__ == "__main__":
    main()
