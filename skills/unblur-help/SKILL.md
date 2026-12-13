---
name: unblur-help
description: >-
  Shows the Unblur command cheat sheet, current level, and GLOSSARY.md term count. Use for
  /unblur-help or "how do I use unblur?".
license: MIT
metadata:
  version: "1.1.0"
---

# Unblur — Quick Reference (`/unblur-help`)

Reply in the user's language (Korean, English, Japanese, Chinese, etc.) with a concise, scannable cheat sheet.

## Steps

1. **Check Workspace State**:
   - Check whether `GLOSSARY.md` exists at the workspace root and whether the global ledger `~/.claude/unblur/GLOSSARY.md` exists. Count the unlocked term rows of each (excluding header/template placeholder rows); report `0` for a missing one.
   - Note the active level if overridden (`lite`, `full`, `deep`, or `off`), defaulting to `full`.
2. **Print the Compact Cheat Sheet**:

   | Command / Phrase | What It Does |
   | :--- | :--- |
   | *(just prompt normally)* | Names the real term behind a vague prompt in `<=3` lines, then flags 1–2 next bottlenecks after the change. |
   | `/unblur lite\|full\|deep\|off` | Switch detail level (`lite` = nametag only, `full` = default, `deep` = tradeoff cues, `off` = pause). |
   | `/glossary` *(or `extract terms`)* | Extract 2–5 session concepts into a 4-column table and update `GLOSSARY.md`. |
   | `go deeper on <Term>` | Break down a term anchored directly to your workspace files. |
   | `/unblur-quiz` | Run a quick 3-question recall check from your ledgers, due terms first. |
   | `/unblur-panel` | Open the interactive Unblur panel (native pane in Claude Code, inline panel in Orca chat, or compact summary elsewhere). |

3. **Status Line**:
   - End with one short status line reporting both counts (e.g., `GLOSSARY.md: 4 unlocked terms · global: 19` or `GLOSSARY.md: not created yet — run /glossary after building`).
