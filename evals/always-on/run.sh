#!/usr/bin/env bash
# Runs every case in cases.tsv with and without the unblur plugin.
# Each run gets a clean Claude Code config directory, so only the plugin differs.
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
  local case_id="$1" file="$2" expect="$3" prompt="$4" arm="$5" n="$6"
  # "skip" cases only matter with the plugin on.
  if [ "$expect" = skip ] && [ "$arm" = without ]; then return 0; fi
  local run="$OUT/$case_id-$expect-$arm-$n"
  local work="$run/$case_id"
  mkdir -p "$work" "$run/cfg"
  cp "$HERE/files/$case_id/$file" "$work/$file"
  cp "$work/$file" "$run/before.txt"
  local args=(-p "$prompt" --model "$MODEL" --permission-mode acceptEdits --output-format json)
  if [ "$arm" = with ]; then args+=(--plugin-dir "$REPO"); fi
  (cd "$work" && CLAUDE_CONFIG_DIR="$run/cfg" claude "${args[@]}" > "$run/out.json" 2> "$run/err.txt") \
    && echo "ok   $case_id $expect $arm $n" || echo "FAIL $case_id $expect $arm $n"
}
export -f run_one
export HERE REPO OUT MODEL

while IFS=$'\t' read -r case_id file expect prompt; do
  for arm in without with; do
    for n in $(seq 1 "$RUNS"); do
      printf '%s\0' "$case_id" "$file" "$expect" "$prompt" "$arm" "$n"
    done
  done
done < "$HERE/cases.tsv" | xargs -0 -n 6 -P "$JOBS" bash -c 'run_one "$@"' _

python3 "$HERE/tally.py" "$OUT"
