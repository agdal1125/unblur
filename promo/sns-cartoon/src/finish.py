"""Turns the 2x PNG renders into 1080x1440 JPEGs and a contact sheet.

    python finish.py <png-dir> <out-dir>
"""
import pathlib
import sys

from PIL import Image

SIZE = (1080, 1440)


def main():
    src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    cuts = []
    for png in sorted(src.glob("cut-*.png")):
        image = Image.open(png).convert("RGB").resize(SIZE, Image.LANCZOS)
        image.save(out / f"{png.stem}.jpg", quality=93, subsampling=0)
        cuts.append(image)
    if len(cuts) != 6:
        return
    thumb = (540, 720)
    sheet = Image.new("RGB", (thumb[0] * 3 + 80, thumb[1] * 2 + 60), "#efe8d8")
    for index, image in enumerate(cuts):
        x = 20 + (index % 3) * (thumb[0] + 20)
        y = 20 + (index // 3) * (thumb[1] + 20)
        sheet.paste(image.resize(thumb, Image.LANCZOS), (x, y))
    sheet.save(out / "preview.jpg", quality=90)


if __name__ == "__main__":
    main()
