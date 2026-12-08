---
name: glossary
description: >-
  Run Unblur Loop 3 (Retroactive Glossary) on demand. Inspects recent conversation turns, touched
  files, and git diff to extract 2-5 canonical domain terms into a 4-column Symptom-to-Term table
  and upserts newly unlocked terms into the project's GLOSSARY.md ledger. Use when the user invokes
  /glossary, says "extract terms", or asks what domain concepts they just learned.
license: MIT
metadata:
  version: "1.0.0"
---

# Unblur — Retroactive Glossary (`/glossary`)

Execute **Loop 3 (Retroactive Glossary)** from the sibling [unblur skill](../unblur/SKILL.md):

1. Inspect recent conversation turns, modified files, and `git diff` (when inside a git repository).
2. Read `GLOSSARY.md` at the workspace root if it already exists.
3. Extract **2–5 canonical domain concepts** actually implemented, fixed, or encountered. Strictly exclude generic programming terms (consult [Domain Calibration Examples](../unblur/references/domain-calibration-examples.md)).
4. Render the 4-column Markdown table in chat in the user's language (keeping canonical English terms searchable):
   `Symptom / What You Asked` | `What We Actually Built` | `Official Domain Term` | `Next-Time Prompt Keyword`.
5. Upsert only newly unlocked terms into `GLOSSARY.md` following [Glossary Ledger Spec](../unblur/references/glossary-ledger-spec.md) and [GLOSSARY.template.md](../unblur/assets/GLOSSARY.template.md), unless the user explicitly requests chat-only output.
