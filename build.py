"""Build the static Cloudflare Pages site from the checked-in pet, using Python 3."""
import json
from struct import unpack
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
SITE = ROOT / "site"
PUBLIC = (
    "index.html", "style.css", "app.js", "_headers", "share.png", "downcast.webp",
    "icon.svg", "ink.svg", "paper.svg", "circle.svg", "type-credits.txt",
)
PET = ("naiwa/pet.json", "naiwa/spritesheet.png")


def build():
    config = json.loads((ROOT / PET[0]).read_text(encoding="utf-8"))
    atlas = (ROOT / PET[1]).read_bytes()
    if config["spriteVersionNumber"] != 2 or config["spritesheetPath"] != "spritesheet.png":
        raise ValueError("Expected a v2 pet with a PNG atlas")
    if atlas[:8] != b"\x89PNG\r\n\x1a\n" or unpack(">II", atlas[16:24]) != (1536, 2288):
        raise ValueError("Expected an 8 by 11 sheet of 192 by 208 pixel frames")
    OUT.mkdir(exist_ok=True)
    unexpected = {p.name for p in OUT.iterdir()} - set(PUBLIC) - {"spritesheet.png", "naiwa.zip"}
    if unexpected:
        raise RuntimeError(f"Unexpected files in dist, check before deployment: {unexpected}")
    for name in PUBLIC:
        (OUT / name).write_bytes((SITE / name).read_bytes())
    (OUT / "spritesheet.png").write_bytes(atlas)
    with ZipFile(OUT / "naiwa.zip", "w", compression=ZIP_STORED) as package:
        for name in PET:
            info = ZipInfo(name, (2025, 1, 1, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            package.writestr(info, (ROOT / name).read_bytes())
    print(f"Built {OUT}")


if __name__ == "__main__":
    build()
