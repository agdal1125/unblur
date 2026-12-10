---
name: glossary
description: >-
  Extracts the 2-5 domain terms this session actually used into a symptom-to-term table and saves
  new ones to GLOSSARY.md. Use for /glossary, "extract terms", or "what did I just learn?".
  Do NOT use for build requests or mechanical edits.
license: MIT
metadata:
  version: "1.0.0"
---

# Unblur — Retroactive Glossary (`/glossary`)

Reply in the user's language, keeping canonical English terms searchable. This file is self-contained: open the linked references only when a step says so.

1. **Gather evidence.** Use the conversation, the files touched, and `git diff` (or `git diff HEAD~1`) when in a git repository. Read `GLOSSARY.md` at the project root (git root, or the current directory without a repository) if it exists. Never use a parent directory.
2. **Pick 2–5 domain concepts** that were actually implemented, fixed, or hit. Exclude generic programming basics (*async/await*, *hash map*, *REST API*, *null check*) unless they sit inside a specialized domain mechanism. Only when unsure whether a term is specific enough, open [Domain Calibration Examples](../unblur/references/domain-calibration-examples.md).
3. **Show this table in chat** (localize the headers):

   | Symptom / What You Asked | What We Actually Built | Official Domain Term | Next-Time Prompt Keyword |
   | :--- | :--- | :--- | :--- |
   | "Jump feels unresponsive at edges" | Added a 100ms grace period after leaving a ledge | **Coyote Time** | "Add 100ms coyote time to the jump controller" |

4. **Save to `GLOSSARY.md`**, unless the user asked for chat-only output.
   - If the file is missing, create it from [GLOSSARY.template.md](../unblur/assets/GLOSSARY.template.md).
   - Append one row per **new** term (case-insensitive match on the term, ignoring `**`). Never duplicate a term.
   - Row format, each cell under ~15 words:
     `| Domain | **Official Domain Term** | "Symptom / What You Asked" | What We Actually Built | "Next-Time Prompt Keyword" | path/to/file |` (put the file path in code formatting)
   - Update `Detected Domains` and `Last Updated` (`YYYY-MM-DD`) in the header.
   - Edge cases are in the [Glossary Ledger Spec](../unblur/references/glossary-ledger-spec.md).
5. **End with one status line**, e.g. `Logged 3 new terms to GLOSSARY.md (7 total unlocked).`
