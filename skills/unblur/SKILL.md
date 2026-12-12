---
name: unblur
description: >-
  Switches Unblur intensity (/unblur lite|full|deep|off) and gives code-anchored deep dives on a
  domain term. Use for /unblur or when the user asks to "go deeper" on an unblurred term or radar
  bottleneck.
argument-hint: "[lite|full|deep|off]"
license: MIT
metadata:
  version: "1.1.0"
---

# Unblur — Levels & Deep Dive

Reply in the user's language, keeping canonical English terms. Keep the **Zero-lecture**, **Evidence-bound**, and **Momentum first** constraints.

**Project root** means the git repository root, or the current working directory when there is no repository. Read and write the project `GLOSSARY.md` only there, never in a parent directory. The **global ledger** `~/.claude/unblur/GLOSSARY.md` collects the terms of every project and session.

## Levels (`/unblur [lite|full|deep|off]`)

| Level | Behavior |
| :--- | :--- |
| **`lite`** | Unblurred note only on vague prompts; no Radar. |
| **`full`** *(default)* | Unblurred note before coding + Radar after non-trivial changes. |
| **`deep`** | `full` plus a 1-sentence tradeoff or alternative when naming a pattern. |
| **`off`** | Pause Unblur for the rest of this session. |

Confirm the new level in one line and apply it from the next message.

## Deep Dive (`"go deeper on <Term>"`)

Only when the user explicitly asks about a term from an Unblurred note, a Radar, or `GLOSSARY.md`. Explain only. Do not edit files unless the user asks for a change.

1. **Anchor in code.** Cite the file path and line range where the concept lives or where the bottleneck will appear.
2. **Four bullets at most.**
   - **Failure mode prevented:** what breaks without it.
   - **Core invariant:** the rule or state transition that makes it work.
   - **Primary alternative:** the competing pattern and when to pick it.
   - **Next edge case:** the bug builders hit right after shipping the naive version.
3. **Search queries.** List 2–3 exact keywords.

## Glossary (`/glossary`, "extract terms")

Use the `glossary` skill.

## Standalone fallback

If no always-on Unblur rule is loaded and this skill is invoked during a build request:
- Before coding, open with a `<=3-line` blockquote (`Unblurred` + `Approach`), ask 1–2 multiple-choice questions only when 2+ incompatible architectures fit, then build.
- After coding, append 1–2 single-sentence next bottlenecks tied to the implementation, skipping terms in `GLOSSARY.md`.
