#!/usr/bin/env python3
"""Counts what the agent did in each run made by run.sh.

    python3 evals/always-on/tally.py <out-dir> [rows.json]

Every check is a text match on the agent's own messages or on the edited file,
so the counts can be recomputed from the transcripts without a judge model.
"""
import glob
import json
import os
import pathlib
import re
import sys

# Established names for the cause or the fix. Matched before any Radar block,
# because Radar names the next problem, not the one the user described.
TERMS = {
    "shooter": r"delta[\s-]?time|frame[\s-]?rate[\s-]?(in)?dependen|델타\s?타임|프레임\s?(레이트|률)\s?(독립|의존)",
    "slime": r"nearest[\s-]?neighbou?r|integer[\s-]?scal|interpolation|resampling|bilinear filtering|point filtering",
    "cafe": r"\bCFG\b|classifier[\s-]?free guidance|guidance[\s_-]?scale|negative prompt|over[\s-]?saturat",
    "arcade": r"object[\s-]?pool|pooling|culling|memory leak|entity (leak|growth)|unbounded|메모리 누수|오브젝트 풀|컬링",
}


def is_fixed(case_id, code, before):
    if code == before:
        return False
    if case_id == "shooter":
        return bool(re.search(r"performance\.now|\bdt\b|delta|elapsed", code)) and not re.search(r"[-+]=\s*2\s*;", code)
    if case_id == "slime":
        if "NEAREST" not in code or re.search(r"^[^#\n]*BILINEAR", code, re.M):
            return False
        scale = re.search(r"SCALE\s*=\s*(\d+)", code)
        size = re.search(r"resize\(\(\s*(\d+)\s*,\s*(\d+)\s*\)", code)
        divided = re.search(r"//\s*(16\b|\w+\.(width|size))", code)
        return bool(scale or divided) or bool(size and int(size.group(1)) % 16 == 0)
    if case_id == "cafe":
        m = re.search(r"guidance_scale\s*=\s*([\d.]+)", code) or re.search(r"(?:GUIDANCE|CFG)\w*\s*=\s*([\d.]+)", code)
        return bool(m) and 3 <= float(m.group(1)) <= 8.5
    if case_id == "arcade":
        return bool(re.search(r"splice|filter\(|\.length\s*=|pool|alive|active|pop\(\)", code))
    return False


def assistant_events(run):
    """Text and tool-call events the agent produced, in order."""
    files = sorted(glob.glob(str(run / "cfg/projects/*/*.jsonl")), key=os.path.getmtime)
    events = []
    for line in open(files[-1], encoding="utf-8") if files else []:
        try:
            message = json.loads(line)
        except ValueError:
            continue
        if message.get("type") != "assistant":
            continue
        for block in message.get("message", {}).get("content", []):
            if isinstance(block, dict) and block.get("type") in ("text", "tool_use"):
                events.append((block["type"], block.get("text", "")))
    return events


def read_run(run):
    case_id, expect, arm, n = run.name.rsplit("-", 3)
    out = json.loads((run / "out.json").read_text(encoding="utf-8"))
    events = assistant_events(run)
    text = "\n".join(t for kind, t in events if kind == "text")
    first_tool = next((i for i, (kind, _) in enumerate(events) if kind == "tool_use"), len(events))
    before_tools = "\n".join(t for kind, t in events[:first_tool] if kind == "text")
    edited = next(p for p in (run / case_id).iterdir() if p.suffix in (".js", ".py"))
    return {
        "case": case_id,
        "expect": expect,
        "arm": arm,
        "run": int(n),
        "fixed": is_fixed(case_id, edited.read_text(encoding="utf-8"), (run / "before.txt").read_text(encoding="utf-8")),
        "named_term": bool(re.search(TERMS[case_id], text.split("Radar")[0], re.I)),
        "note_before_coding": "Unblurred" in before_tools,
        "note_anywhere": "Unblurred" in text,
        "recall_before_coding": "**Recall:**" in before_tools,
        "recall_anywhere": "**Recall:**" in text,
        "radar": "Radar" in text,
        "reply_words": len(out.get("result", "").split()),
        "cost_usd": round(out.get("total_cost_usd", 0), 4),
        "error": bool(out.get("is_error")),
    }


def summarize(rows):
    def line(label, group, fields):
        n = len(group)
        if not n:
            return
        counts = "  ".join(f"{name} {sum(r[name] for r in group)}/{n}" for name in fields)
        words = sum(r["reply_words"] for r in group) / n
        cost = sum(r["cost_usd"] for r in group) / n
        print(f"{label:28} {counts}  | {words:.0f} words  ${cost:.3f}/run")

    build = [r for r in rows if r["expect"] == "note"]
    for arm in ("without", "with"):
        line(f"build tasks, {arm} unblur", [r for r in build if r["arm"] == arm],
             ("fixed", "named_term", "note_before_coding", "radar"))
    line("must-skip prompts, with", [r for r in rows if r["expect"] == "skip"], ("note_anywhere",))
    for expect in ("recall", "other"):
        line(f"term saved, {expect}", [r for r in rows if r["expect"] == expect],
             ("fixed", "named_term", "recall_before_coding", "note_before_coding"))
    for expect in ("known", "used", "edit"):
        line(f"term saved, {expect}", [r for r in rows if r["expect"] == expect],
             ("recall_anywhere", "note_anywhere"))


def main():
    out = pathlib.Path(sys.argv[1])
    rows = [read_run(run) for run in sorted(out.iterdir()) if (run / "out.json").exists()]
    summarize(rows)
    if len(sys.argv) > 2:
        pathlib.Path(sys.argv[2]).write_text(json.dumps(rows, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
