#!/usr/bin/env python3
"""Counts per-case results from a SkillEvaluator Tier 3 run directory.

    python3 evals/skillevaluator/tally.py <run-dir>

The generated report withholds the baseline summary when a run is incomplete.
These counts come straight from each attempt's reward.json and transcript.
"""
import collections
import json
import pathlib
import sys

ARMS = (("with-skill", "with"), ("without-skill", "without"))


def skill_loaded(reward):
    """True when the trajectory check found a skill load: the expected skill, or any skill on a must-stay-off case."""
    check = (reward.get("details") or {}).get("skill_execution") or {}
    if "activation" in check:
        return bool(check["activation"]["passed"])
    if "negative_check" in check:
        return not check["negative_check"]["passed"]
    return False


def read_attempt(trial):
    reward = json.loads((trial / "reward.json").read_text(encoding="utf-8"))
    transcript = trial / "claude-code.txt"
    return {
        "case": reward["entry_id"],
        "scored": reward.get("evaluation_status") != "failed",
        "goal_met": reward.get("goal_accuracy") == 1.0,
        "skill_loaded": skill_loaded(reward),
        "hook_ran": transcript.exists() and '"hook_event":"SessionStart"' in transcript.read_text(encoding="utf-8", errors="replace"),
    }


def main():
    run = pathlib.Path(sys.argv[1])
    fields = ("scored", "goal_met", "skill_loaded", "hook_ran")
    for folder, label in ARMS:
        cases = collections.defaultdict(list)
        for trial in sorted((run / "claude-code" / folder / "trials").iterdir()):
            attempt = read_attempt(trial)
            cases[attempt["case"]].append(attempt)
        print(f"{label} the plugin")
        everything = [a for attempts in cases.values() for a in attempts]
        for name, attempts in [*cases.items(), ("all cases", everything)]:
            counts = "  ".join(f"{f} {sum(a[f] for a in attempts)}/{len(attempts)}" for f in fields)
            print(f"  {name:36} {counts}")


if __name__ == "__main__":
    main()
