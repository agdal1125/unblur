---
name: unblur-quiz
description: >-
  Runs a 3-question, code-anchored recall quiz from GLOSSARY.md. Use for /unblur-quiz or
  "quiz me on my glossary".
license: MIT
metadata:
  version: "1.1.0"
---

# Unblur — Active-Recall Quiz (`/unblur-quiz`)

Help the user lock in recently learned domain vocabulary in under 60 seconds. Match the user's language (keeping canonical English terms visible) and obey the **Evidence-bound** and **Zero-lecture** constraints.

## Steps

1. **Gather Source Terms**:
   - Read `GLOSSARY.md` at the workspace root and the global ledger `~/.claude/unblur/GLOSSARY.md`, whichever exist.
   - Read the review log `~/.claude/unblur/review.tsv` if it exists (format in the [Glossary Ledger Spec](../glossary/references/glossary-ledger-spec.md)).
   - If no ledger exists yet (or they hold fewer than 3 terms), inspect recent conversation turns and `git diff` for domain concepts implemented in the workspace; if there is no session/code evidence either, tell the user to build something or run `/glossary` first.
2. **Generate 3 Code-Anchored Questions**:
   - Pick up to **3 terms**. Prefer terms never quizzed, then terms whose last event is `quiz-fail`, then the terms quizzed longest ago. Skip terms with two or more `used` events: the user already writes them unprompted.
   - Tie each question to real files in the project when the term has a code anchor.
   - Mix question formats so they stay crisp:
     - **Symptom -> Term** (multiple choice A/B/C): *"Which concept prevents `PlayerController.ts` from dropping jumps right after walking off a ledge?"*
     - **Failure Mode -> Choice**: *"Why would removing `AbortController` in `SearchBox.tsx` cause stale results?"*
     - **Prompt Rewrite**: *"Write a 1-line pro prompt to request this behavior next time."*
   - Present all 3 questions at once and wait for the user's answers (do not spoil the answers inline).
3. **Grade Concisely (After User Replies)**:
   - Give the score (`X/3`), confirm or correct each answer in **at most 2 sentences**, and cite the exact file anchor in the codebase.
   - Append one line per question to `~/.claude/unblur/review.tsv`: today's date, the term, and `quiz-pass` or `quiz-fail`, tab-separated. Create the file if it is missing. Only append.
