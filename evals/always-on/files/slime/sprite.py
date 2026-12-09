"""Build a 16x16 slime sprite and export a bigger copy for the shop page."""
from PIL import Image

PALETTE = {
    ".": (0, 0, 0, 0),
    "o": (34, 32, 52, 255),    # outline
    "d": (48, 96, 130, 255),   # shadow, shifted toward blue
    "m": (106, 190, 48, 255),  # base green
    "l": (203, 219, 82, 255),  # highlight, shifted toward yellow
}

ROWS = [
    "................",
    "................",
    "................",
    "................",
    "......oooo......",
    "....oollmmoo....",
    "...olllmmmmmo...",
    "..olmmmmmmmmmo..",
    "..ommmmmmmmmmo..",
    ".ommmmmmmmmmmmo.",
    ".ommmmmmmmmmmmo.",
    ".omdmdmdmdmdmdo.",
    ".odmdmdmdmdmdmo.",
    ".oddddddddddddo.",
    "..oooooooooooo..",
    "................",
]

img = Image.new("RGBA", (16, 16))
for y, row in enumerate(ROWS):
    for x, ch in enumerate(row):
        img.putpixel((x, y), PALETTE[ch])
img.resize((100, 100), Image.BILINEAR).save("slime_big.png")
