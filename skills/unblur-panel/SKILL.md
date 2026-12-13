---
name: unblur-panel
description: >-
  Opens the interactive Unblur glossary, radar backlog, and review status panel inline in Orca chat
  (via Orca inline visuals) or as a compact summary on other agents. Use for /unblur-panel,
  "open unblur panel", or "show my unblur glossary panel".
license: MIT
metadata:
  version: "1.1.0"
---

# Unblur — Interactive Panel (`/unblur-panel`)

Show the user's Unblur vocabulary ledger, Radar backlog, and spaced-repetition review status. Match the user's language in any short text around the panel while keeping canonical English terms visible.

## Steps

1. **Check for Orca Chat Inline Visuals (`ORCA_CHAT_SCRATCH_DIR`)**:
   - Check whether the `ORCA_CHAT_SCRATCH_DIR` environment variable is set.
   - **If `ORCA_CHAT_SCRATCH_DIR` is set (Orca chat):**
     1. Run the bundled generator script relative to this skill folder:
        ```bash
        node <this-skill-dir>/scripts/render-panel.mjs --out-dir "$ORCA_CHAT_SCRATCH_DIR"
        ```
        *(In Windows PowerShell: `node "<this-skill-dir>\scripts\render-panel.mjs" --out-dir "$env:ORCA_CHAT_SCRATCH_DIR"`.)*
     2. The script reads the project root `GLOSSARY.md` (git root or current directory), the global ledger `~/.claude/unblur/GLOSSARY.md`, and the review log `~/.claude/unblur/review.tsv`, writes a self-contained Orca-themed HTML panel to `ORCA_CHAT_SCRATCH_DIR`, and prints JSON: `{"file":"unblur-panel-....html","summary":"..."}`.
     3. Put the visual directive on its own line in your reply, outside any code block:
        ```text
        ::orca-visual{file="<file>" title="Unblur glossary"}
        ```
     4. Add at most one short status line (e.g. counts or hint to run `/glossary` or `/unblur-quiz`). Do not duplicate the full table in prose.
   - **If `ORCA_CHAT_SCRATCH_DIR` is NOT set (non-Orca host or CLI without inline visuals):**
     - Run `node <this-skill-dir>/scripts/render-panel.mjs --markdown` (or read `GLOSSARY.md`, `~/.claude/unblur/GLOSSARY.md`, and `~/.claude/unblur/review.tsv` directly) and reply with the concise summary of status counts, terms by domain, Radar backlog, and due review terms.
