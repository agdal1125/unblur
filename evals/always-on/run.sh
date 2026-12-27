#!/usr/bin/env bash
# Runs every case in cases.tsv with and without the unblur plugin.
# Each run gets a clean Claude Code config directory, so only the plugin differs.
#
# A case with a fifth column starts with that term saved in GLOSSARY.md. Its third column
# says what should happen: `recall` (the saved term is the answer), `other` (it is not),
# `known` (it was already used twice), `used` (the prompt names it), `edit` (mechanical).
#
#   evals/always-on/run.sh [runs-per-arm] [out-dir]
#
# Needs the `claude` CLI and ANTHROPIC_API_KEY. A run costs about $0.08 with the default model.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
RUNS="${1:-3}"
OUT="${2:-$HERE/out}"
MODEL="${UNBLUR_EVAL_MODEL:-claude-opus-5-5}"
JOBS="${UNBLUR_EVAL_JOBS:-4}"
: "${ANTHROPIC_API_KEY:?Set ANTHROPIC_API_KEY first.}"

run_one() {
  local case_id="$1" file="$2" expect="$3" prompt="$4" saved="$5" arm="$6" n="$7"
  # Only the build tasks are compared with a run that has no plugin.
  if [ "$expect" != note ] && [ "$arm" = without ]; then return 0; fi
  local run="$OUT/$case_id-$expect-$arm-$n"
  local work="$run/$case_id"
  mkdir -p "$work" "$run/cfg" "$run/global"
  cp "$HERE/files/$case_id/$file" "$work/$file"
  cp "$work/$file" "$run/before.txt"
  if [ -n "$saved" ]; then
    { cat "$REPO/skills/glossary/assets/GLOSSARY.template.md"
      echo "| Demo | **$saved** | \"it looked wrong\" | Fixed it | \"use it here\" | |"; } > "$work/GLOSSARY.md"
  fi
  if [ "$expect" = known ]; then
    printf '2026-01-01\t%s\tused\n2026-01-02\t%s\tused\n' "$saved" "$saved" > "$run/global/review.tsv"
  fi
  local args=(-p "$prompt" --model "$MODEL" --permission-mode acceptEdits --output-format json)
  if [ "$arm" = with ]; then args+=(--plugin-dir "$REPO"); fi
  (cd "$work" && CLAUDE_CONFIG_DIR="$run/cfg" UNBLUR_GLOBAL_DIR="$run/global" claude "${args[@]}" > "$run/out.json" 2> "$run/err.txt") \
    && echo "ok   $case_id $expect $arm $n" || echo "FAIL $case_id $expect $arm $n"
}
export -f run_one
export HERE REPO OUT MODEL

while IFS=$'\t' read -r case_id file expect prompt saved; do
  for arm in without with; do
    for n in $(seq 1 "$RUNS"); do
      printf '%s\0' "$case_id" "$file" "$expect" "$prompt" "$saved" "$arm" "$n"
    done
  done
done < "$HERE/cases.tsv" | xargs -0 -n 7 -P "$JOBS" bash -c 'run_one "$@"' _

python3 "$HERE/tally.py" "$OUT"
