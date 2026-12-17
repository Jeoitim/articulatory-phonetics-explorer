"""Rebuild with python scripts/subset-ipa.py CharisSIL-Regular.ttf (fonttools, brotli).
Source https://github.com/google/fonts/tree/main/ofl/charissil, version 6.101.
The copyright and OFL are retained. Do not use the reserved names for the subset.
"""
import hashlib
import sys
from pathlib import Path
from fontTools import subset
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
original = Path(sys.argv[1])
data = original.read_bytes()
if hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest() != "fd5345200a75d3c5be473a1c2f2ec5afcad7e379":
    raise SystemExit("Expected the Charis SIL 6.101 Regular font from google/fonts")
font = TTFont(original)
# U+AB68 is absent in this version. Compose the turned r with the
# middle tilde across its stem, without altering the text in the IPA data.
pen = TTGlyphPen(font.getGlyphSet())
pen.addComponent("uni0279", (1, 0, 0, 1, 0, 0))
pen.addComponent("uni0334", (1, 0, 0, 1, 1080, 0))
font["glyf"]["uniAB68"] = pen.glyph()
font["hmtx"]["uniAB68"] = (938, 20)
for cmap in font["cmap"].tables:
    if cmap.isUnicode() and cmap.format in {4, 12}:
        cmap.cmap[0xAB68] = "uniAB68"
font.recalcTimestamp = False
options = subset.Options()
options.drop_tables += ["Silt"]
options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
options.layout_features = ["ccmp", "liga", "locl", "mark", "mkmk", "rlig", "kern"]
subsetter = subset.Subsetter(options=options)
ranges = [(0x20, 0x3ff), (0x1d00, 0x1eff), (0x2000, 0x209f), (0x2190, 0x21ff),
          (0x2c60, 0x2c7f), (0xa700, 0xa7ff), (0xab30, 0xab6f),
          (0x10780, 0x107bf), (0x1df00, 0x1dfff)]
wanted = {code for a, b in ranges for code in range(a, b+1)} | {0x25cc, 0x2212}
subsetter.populate(unicodes=wanted)
subsetter.subset(font)
names = {1: "Explorer IPA", 2: "Regular", 3: "ExplorerIPA-Regular-1.0",
         4: "Explorer IPA Regular", 6: "ExplorerIPA-Regular"}
for record in font['name'].names:
    if record.nameID in names:
        record.string = names[record.nameID].encode(record.getEncoding())
font.flavor = 'woff2'
out = root / 'src/fonts/ExplorerIPA.woff2'
font.save(out)
webfont = TTFont(out)
chars = set(''.join(p.read_text() for p in (root/'src/data').glob('*.ts')))
missing = sorted(c for c in chars if ord(c) in wanted and ord(c) not in webfont.getBestCmap())
if missing:
    raise SystemExit(f'Uncovered symbols: {missing}')
for table, required in [('GPOS', {'mark','mkmk'}), ('GSUB', {'ccmp','liga'})]:
    present = {r.FeatureTag for r in webfont[table].table.FeatureList.FeatureRecord}
    if not required <= present:
        raise SystemExit(f'Missing layout features: {required-present}')
print(f'{len(webfont.getBestCmap())} code points, {out.stat().st_size} bytes')
