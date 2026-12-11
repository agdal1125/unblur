#!/usr/bin/env bash
# Usage: bash render.sh [lang ...]   Renders the code-drawn draft of all six cuts into ../draft/<lang> (default: ko en ja zh).
# CUTS="3 5" bash render.sh ja        Renders only those cuts.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)"
chrome="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
profile="${TMPDIR:-${TEMP:-/tmp}}/unblur-cartoon-chrome"
for lang in ${@:-ko en ja zh}; do
  out="$here/../draft/$lang"
  mkdir -p "$out/original"
  for cut in ${CUTS:-1 2 3 4 5 6}; do
    "$chrome" --headless=new --disable-gpu --hide-scrollbars --no-first-run \
      --user-data-dir="$profile" --window-size=1080,1440 --force-device-scale-factor=2 \
      --virtual-time-budget=30000 --screenshot="$out/original/cut-$cut.png" \
      "file:///$here/index.html?cut=$cut&lang=$lang" 2>/dev/null
  done
  python -X utf8 "$here/finish.py" "$out/original" "$out"
done
