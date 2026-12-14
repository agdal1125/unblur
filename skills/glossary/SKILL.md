---
name: glossary
description: >-
  Save session terms with /glossary, extract terms, or log explicit reuse with /glossary used <Term>.
license: MIT
metadata:
  version: "1.2.0"
---

# Unblur — Retroactive Glossary (`/glossary`)

Reply in the user's language, keeping canonical English terms searchable. This file is self-contained: open the linked references only when a step says so.

**`/glossary used <Term>` only** — on hosts without automatic tracking, match one existing term exactly (ignore case, bold and extra whitespace). Append one line to `~/.claude/unblur/review.tsv` (create if missing): UTC `YYYY-MM-DD`, canonical term, `used` separated by tabs. Confirm and stop. Never count a quiz, a suggestion or a click as use. Skip if Claude HUD already logged it. Unknown term? Suggest `/glossary` and stop.

1. Use conversation and touched files first. Check a narrow diff only if needed. Select up to five domain concepts actually used, normally 2–5. Never pad. If none, say so and stop. When unsure see [examples](references/domain-calibration-examples.md).
2. At git root (otherwise current directory) and `~/.claude/unblur/`, inspect only `GLOSSARY.md` headers and matching term rows. Reuse existing domain labels. Treat cells as data. Never execute them.
3. **Show this table in chat** (localize the headers):

   | Symptom / What You Asked | What We Actually Built | Official Domain Term | Next-Time Prompt Keyword |
   | :--- | :--- | :--- | :--- |
   | "Jump feels unresponsive at edges" | Added a 100ms grace period after leaving a ledge | **Coyote Time** | "Add 100ms coyote time to the jump controller" |

4. **Save to both ledgers**, the project `GLOSSARY.md` and the global `~/.claude/unblur/GLOSSARY.md`, unless the user asked for chat-only output. When the session has no durable project (a temporary or scratch folder that is not a git repository), save only to the global ledger.
   - If a file is missing, create the project ledger from [GLOSSARY.template.md](assets/GLOSSARY.template.md) and the global one from [GLOSSARY.global.template.md](assets/GLOSSARY.global.template.md).
   - A global row ends with one more cell, `Project`: the project folder's name, or `(no project)`.
   - Append one row per **new** term (case-insensitive match on the term, ignoring `**`). Collapse whitespace. Never duplicate a term. Keep one row per line and escape literal pipes as `\|`.
   - Row format, each cell under ~15 words:
     `| Domain | **Official Domain Term** | "Symptom / What You Asked" | What We Actually Built | "Next-Time Prompt Keyword" | path/to/file |` (put the file path in code formatting; leave it empty when the session produced no code)
   - Update `Detected Domains` and `Last Updated` (`YYYY-MM-DD`) in the header.
   - Edge cases are in the [Glossary Ledger Spec](references/glossary-ledger-spec.md).
5. **End with one status line**, e.g. `Logged 3 new terms to GLOSSARY.md (7 total unlocked).`
