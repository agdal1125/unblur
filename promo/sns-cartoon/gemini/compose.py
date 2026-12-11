"""Lays the lettering layer over Gemini's drawings.

    python compose.py [lang ...]        (default: ko en ja zh)

The drawing for a cut is raw/cut-N.png when that download is on disk, and art/cut-N.jpg otherwise.
drawing + words/<lang>/cut-N.png
    -> ../<lang>/original/cut-N.png, ../<lang>/cut-N.jpg, ../<lang>/preview.jpg
"""
import pathlib
import subprocess
import sys

from PIL import Image, ImageOps

HERE = pathlib.Path(__file__).resolve().parent
PAGE = (2160, 2880)

# Gemini drew cut 5 higher on the page than the layout it was given, and the reply balloon needs that room.
LOWER = {5: 160}
KEEP_FROM = 2420
BLEND = 160


def lowered(art, dy):
    """Moves the scene down by dy pixels and keeps the foot of the page, so Gemini's mark stays where it was."""
    width, height = art.size
    moved = Image.new("RGBA", art.size)
    moved.paste(ImageOps.flip(art.crop((0, 0, width, dy))), (0, 0))
    moved.paste(art.crop((0, 0, width, height - dy)), (0, dy))
    keep = Image.new("L", art.size, 0)
    keep.paste(Image.linear_gradient("L").resize((width, BLEND)), (0, KEEP_FROM))
    keep.paste(255, (0, KEEP_FROM + BLEND, width, height))
    return Image.composite(art, moved, keep)


def drawing(cut):
    found = [p for p in (HERE / "raw" / f"cut-{cut}.png", HERE / "art" / f"cut-{cut}.jpg") if p.exists()]
    if not found:
        return None
    art = ImageOps.fit(Image.open(found[0]).convert("RGBA"), PAGE, Image.LANCZOS)
    return lowered(art, LOWER[cut]) if cut in LOWER else art


def main():
    for lang in sys.argv[1:] or ["ko", "en", "ja", "zh"]:
        out = HERE.parent / lang
        (out / "original").mkdir(parents=True, exist_ok=True)
        for cut in range(1, 7):
            art = drawing(cut)
            if art is None:
                print(f"{lang}: no drawing for cut {cut}, skipped")
                continue
            words = Image.open(HERE / "words" / lang / f"cut-{cut}.png").convert("RGBA")
            Image.alpha_composite(art, words).convert("RGB").save(out / "original" / f"cut-{cut}.png")
        subprocess.run([sys.executable, "-X", "utf8", str(HERE.parent / "src" / "finish.py"), str(out / "original"), str(out)], check=True)


if __name__ == "__main__":
    main()
