#!/usr/bin/env bash
# Usage: bash layers.sh   Renders the two layers the Gemini set is built from.
#   ref/cut-N.jpg            the drawing alone, sent to Gemini as the reference to redraw
#   words/<lang>/cut-N.png   the lettering alone on a clear page, laid over Gemini's drawing by compose.py
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)"
chrome="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
profile="${TMPDIR:-${TEMP:-/tmp}}/unblur-cartoon-chrome"
shoot() {  # shoot <out.png> <scale> <query> [extra chrome flag]
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --no-first-run ${4:-} \
    --user-data-dir="$profile" --window-size=1080,1440 --force-device-scale-factor="$2" \
    --virtual-time-budget=30000 --screenshot="$1" "file:///$here/../src/index.html?$3" 2>/dev/null
}
mkdir -p "$here/ref"
for cut in 1 2 3 4 5 6; do
  shoot "$here/ref/cut-$cut.png" 1 "cut=$cut&lang=ko&layer=art"
done
for lang in ko en ja zh; do
  mkdir -p "$here/words/$lang"
  for cut in 1 2 3 4 5 6; do
    shoot "$here/words/$lang/cut-$cut.png" 2 "cut=$cut&lang=$lang&layer=words" --default-background-color=00000000
  done
done
python -X utf8 - "$here/ref" <<'PY'
import pathlib, sys
from PIL import Image
for png in sorted(pathlib.Path(sys.argv[1]).glob('cut-*.png')):
    Image.open(png).convert('RGB').save(png.with_suffix('.jpg'), quality=86)
    png.unlink()
PY
