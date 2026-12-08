---
name: unblur-help
description: >-
  Shows the Unblur quick reference, available commands (/unblur, /glossary, /unblur-quiz, go deeper),
  intensity modes (lite, full, deep, off), and the current project's GLOSSARY.md term count. Use
  when the user invokes /unblur-help, asks "how do I use unblur?", or asks for unblur commands.
license: MIT
metadata:
  version: "1.0.0"
---

# Unblur — Quick Reference (`/unblur-help`)

Reply in the user's language (Korean, English, Japanese, Chinese, etc.) with a concise, scannable cheat sheet.

## Steps

1. **Check Workspace State**:
   - Check whether `GLOSSARY.md` exists at the workspace root. If it exists, count the unlocked term rows (excluding header/template placeholder rows); otherwise report `0`.
   - Note the active level if overridden (`lite`, `full`, `deep`, or `off`), defaulting to `full`.
2. **Print the Compact Cheat Sheet**:

   | Command / Phrase | What It Does |
   | :--- | :--- |
   | *(just prompt normally)* | Loop 1 unblurs vague symptoms in `<=3` lines; Loop 2 flags 1–2 next bottlenecks. |
   | `/unblur lite\|full\|deep\|off` | Switch detail level (`lite` = nametag only, `full` = default, `deep` = tradeoff cues, `off` = pause). |
   | `/glossary` *(or `extract terms`)* | Extract 2–5 session concepts into a 4-column table and update `GLOSSARY.md`. |
   | `go deeper on <Term>` | Break down a term anchored directly to your workspace files. |
   | `/unblur-quiz` | Run a quick 3-question recall check from your `GLOSSARY.md`. |

3. **Status Line**:
   - End with one short status line reporting the unlocked count in `GLOSSARY.md` (e.g., `GLOSSARY.md: 4 unlocked terms` or `GLOSSARY.md: not created yet — run /glossary after building`).
