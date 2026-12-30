"""Rebuild the offline Silver Blossom viewer from this repository."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import zlib


ROOT = Path(__file__).resolve().parent
ATELIER = ROOT / "atelier"
GALA = ATELIER / "gala"
CINEMA = ATELIER / "cinema"
VENDOR = ROOT / "vendor"
VIEWER = Path("渲染精修") / "银发樱粉-3D模型预览.html"


def text(path):
    return path.read_text(encoding="utf-8-sig")


def crlf(value):
    # The shipped viewer uses CRLF, including JS modules inside the import map.
    return value.replace("\n", "\r\n").encode("utf-8")


def encode(blob):
    return base64.b64encode(blob).decode("ascii")


def embed_data(assets):
    def packed(path):
        return zlib.compress(path.read_bytes(), level=4)

    data = {
        "studio": packed(GALA / "roots/coif.bin"),
        "keys": packed(ATELIER / "morph.bin"),
        "costume": packed(ATELIER / "costume/costume.bin"),
    }
    # Keep texture order fixed, independent of the host filesystem.
    for key in ("accessories", "hair", "head", "lower_body", "upper_body"):
        data["image-" + key] = (assets / "05-materials" / f"{key}_basecolor.png").read_bytes()
    data.update({
        "garden": packed(ROOT / "env/garden.bin"),
        "gesture": packed(CINEMA / "gesture.bin"),
        "akimbo": packed(GALA / "akimbo/hips-folded.bin"),
        "celebrate": packed(GALA / "grip/carry.bin"),
        "filigree": packed(GALA / "filaments.bin"),
        "diffuse": packed(GALA / "diffuse.bin"),
        "bounce": packed(GALA / "bounce.bin"),
        "image-print": (GALA / "lamb-original.png").read_bytes(),
        "image-sticker": (GALA / "lamb-cutout.png").read_bytes(),
        "gripPoints": crlf(text(GALA / "grip/carry.json")),
        "earpins": crlf(text(GALA / "roots/ear.json")),
        "illustration": (assets / "01-source.png").read_bytes(),
    })
    return "\n".join(
        f'<script type="application/octet-stream" id="{key}">{encode(blob)}</script>'
        for key, blob in data.items()
    )


def merge(source, snippets):
    for marker, inserted in snippets.items():
        if source.count(marker) != 1:
            raise ValueError(f"Expected a single template marker: {marker}")
        source = source.replace(marker, inserted)
    return source


def stage():
    glsl = merge(text(ATELIER / "atelier.glsl"), {
        "// PORTRAIT": text(CINEMA / "light.glsl") + "\n" + text(ATELIER / "face/face.glsl"),
        "// COSTUME": text(ATELIER / "costume/costume.glsl"),
        "// SCALP": text(CINEMA / "roots/undercoat.glsl"),
    })
    return merge(text(ROOT / "stage.js"), {
        "// __GARDEN__": text(ROOT / "env/garden.js"),
        "__INK__": glsl,
        "// __ATELIER__": text(ATELIER / "lace/lace.js") + "\n" + text(ATELIER / "studio.js"),
        "__SEAM_IDS__": text(CINEMA / "neck/seam_normals.json"),
        "// PANELS": text(ATELIER / "panels.js"),
        "// BRANCHES": text(ATELIER / "grove/grove.js") + "\nenrichGarden(garden);",
        "// __GESTURE__": text(GALA / "poses.js") + "\n" + text(GALA / "plaque.js"),
        "// CINEMA": text(CINEMA / "light.js") + "\n" + text(CINEMA / "fibres.js"),
    })


def render(assets):
    modules = {"three": "three.module.js", "orbit": "OrbitControls.js", "fflate": "fflate.module.js"}
    imports = {
        name: "data:text/javascript;base64," + encode(crlf(text(VENDOR / file)))
        for name, file in modules.items()
    }
    licenses = "\n".join(text(VENDOR / f) for f in ("THREE-LICENSE.txt", "FFLATE-LICENSE.txt"))
    page = merge(text(ROOT / "page.html"), {
        "__IMPORTS__": json.dumps({"imports": imports}, separators=(",", ":")),
        "__STAGE__": stage(),
        "__LICENSES__": licenses,
        "</style>": text(ATELIER / "panel.css") + "</style>",
        '<nav class="dock': text(ATELIER / "panel.html") + '\n<nav class="dock',
        "__DATA__": embed_data(assets),
    })
    return crlf(page)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--assets", type=Path, default=ROOT.parent / "outputs",
                        help="Directory containing 01-source.png and 05-materials/")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--output", type=Path, help="Custom HTML destination")
    group.add_argument("--check", action="store_true", help="Compare in memory with the shipped HTML")
    args = parser.parse_args()
    target = args.output or args.assets / VIEWER
    content = render(args.assets)
    print(f"{len(content):,} bytes   SHA-256 {hashlib.sha256(content).hexdigest()}")
    if args.check:
        if target.read_bytes() != content:
            raise SystemExit(f"Content differs from {target}")
        print(f"Matched {target}")
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(content)
    print(f"Wrote {target}")


if __name__ == "__main__":
    main()
