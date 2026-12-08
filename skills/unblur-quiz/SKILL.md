---
name: unblur-quiz
description: >-
  Runs a fast 3-question code-anchored active-recall quiz drawn from the project's GLOSSARY.md
  ledger or recent session work so learned domain terms stick. Use when the user invokes
  /unblur-quiz, says "quiz me on my glossary", or asks to test their domain vocabulary.
license: MIT
metadata:
  version: "1.0.0"
---

# Unblur — Active-Recall Quiz (`/unblur-quiz`)

Help the user lock in recently learned domain vocabulary in under 60 seconds. Match the user's language (keeping canonical English terms visible) and obey the **Evidence-bound** and **Zero-lecture** constraints.

## Steps

1. **Gather Source Terms**:
   - Read `GLOSSARY.md` at the workspace root if it exists.
   - If `GLOSSARY.md` does not exist yet (or has fewer than 3 terms), inspect recent conversation turns and `git diff` for domain concepts implemented in the workspace; if there is no session/code evidence either, tell the user to build something or run `/glossary` first.
2. **Generate 3 Code-Anchored Questions**:
   - Pick up to **3 terms** tied directly to real files in the project (preferring newly unlocked terms).
   - Mix question formats so they stay crisp:
     - **Symptom -> Term** (multiple choice A/B/C): *"Which concept prevents `PlayerController.ts` from dropping jumps right after walking off a ledge?"*
     - **Failure Mode -> Choice**: *"Why would removing `AbortController` in `SearchBox.tsx` cause stale results?"*
     - **Prompt Rewrite**: *"Write a 1-line pro prompt to request this behavior next time."*
   - Present all 3 questions at once and wait for the user's answers (do not spoil the answers inline).
3. **Grade Concisely (After User Replies)**:
   - Give the score (`X/3`), confirm or correct each answer in **at most 2 sentences**, and cite the exact file anchor in the codebase.
