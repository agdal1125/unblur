---
name: unblur
description: >-
  Turns vague, symptom-based prompts into sharp domain fluency. Extracts canonical domain vocabulary
  from recent code changes and conversation history into a Symptom-to-Term table and persistent
  GLOSSARY.md ledger, switches intensity levels (/unblur lite|full|deep|off), or delivers
  code-anchored deep dives into specific concepts. Use when the user invokes /unblur, /glossary,
  says "extract terms", asks "what did I just learn?", or asks to "go deeper" on an unblurred term
  or radar bottleneck.
argument-hint: "[lite|full|deep|off]"
license: MIT
metadata:
  version: "1.0.0"
---

# Unblur — Retroactive Glossary, Levels & Deep-Dive Skill

Use this skill for **Loop 3 (Retroactive Glossary)**, **Intensity / Mute Controls**, **Code-Anchored Deep Dives**, and **Standalone Unblur** while strictly preserving the **Zero-lecture**, **Evidence-bound**, and **Momentum first** constraints. Reply in the user's language (English, Korean, Japanese, Chinese, etc.), keeping the canonical English term next to each localized name.

**Project root** means the git repository root, or the current working directory when there is no repository. Read and write `GLOSSARY.md` only there, never in a parent directory.

## Levels (`/unblur [lite|full|deep|off]`)

| Level | Behavior |
| :--- | :--- |
| **`lite`** | Loop 1 only: emit the `<=3-line` Unblurred nametag on vague prompts; suppress Loop 2 Radar. |
| **`full`** *(default)* | Loop 1 Pre-Flight Unblur + Loop 2 Next-Bottleneck Radar on non-trivial changes. |
| **`deep`** | `full` plus a 1-sentence inline tradeoff/alternative cue when naming patterns (still max 2 sentences per concept). |
| **`off`** | Pause Unblur for the rest of this session without uninstalling. |

## Workflow A: Loop 3 — Retroactive Glossary (`/glossary`, `extract terms`, `"what did I just learn?"`)

1. **Gather Concrete Evidence**:
   - Inspect recent conversation turns, modified files, and `git diff` (or `git diff HEAD~1`) when inside a git repository.
   - Read `GLOSSARY.md` at the project root if it already exists.
   - Infer the active domain(s) from the codebase stack, imports, and problem context.
2. **Filter & Select 2–5 Canonical Domain Concepts**:
   - Extract **2–5 genuine domain concepts** actually implemented, fixed, or encountered in the session.
   - **Exclude** generic programming basics (e.g., *async/await*, *hash map*, *JSON parsing*, *REST API*, *null check*, *unit test*) unless used inside a specialized domain mechanism.
   - Consult [Domain Calibration Examples](./references/domain-calibration-examples.md) when unsure whether a term meets the specificity bar.
3. **Render the Retroactive Glossary Table in Chat**:
   Present this 4-column Markdown table (localize column headers when chatting in Korean, Japanese, or Chinese, while keeping canonical English terms searchable):

   | Symptom / What You Asked | What We Actually Built | Official Domain Term | Next-Time Prompt Keyword |
   | :--- | :--- | :--- | :--- |
   | "Jump feels unresponsive at edges" | Added a 100ms grace period after leaving a ledge | **Coyote Time** | "Add 100ms coyote time to the jump controller" |

4. **Persist to `GLOSSARY.md` Ledger**:
   - Follow [Glossary Ledger Spec](./references/glossary-ledger-spec.md) and initialize from [GLOSSARY.template.md](./assets/GLOSSARY.template.md) if `GLOSSARY.md` does not exist yet.
   - Upsert only **new** terms (case-insensitive deduplication on `Official Domain Term`), tagging each entry with its inferred domain and source file reference.
   - If the user explicitly asks for chat-only output (e.g., `"extract terms without saving"`), skip writing `GLOSSARY.md`.
   - End with a single-line status note (e.g., `Logged 3 new terms to GLOSSARY.md (7 total unlocked).`).

## Workflow B: Code-Anchored Deep Dive (`"go deeper on <Term>"`)

Trigger **ONLY** when the user explicitly asks to go deeper on a term surfaced by Loop 1, Loop 2, or Loop 3. Explain only. Do not edit files unless the user asks for a change.

1. **Anchor in Workspace Code**: Cite the exact file path and line range where the concept is implemented or where the bottleneck will appear.
2. **Mechanics & Tradeoffs (Max 4 Bullets)**:
   - **Failure mode prevented:** What breaks in practice without it.
   - **Core invariant:** The exact rule or state transition that makes it work.
   - **Primary alternative:** The competing architectural pattern and when to pick it instead.
   - **Next edge case:** The subtle bug builders hit right after shipping the naive version.
3. **Canonical Search Queries**: List 2–3 exact keywords or primary engineering literature terms.

## Workflow C: Standalone Fallback (Without Always-On Tier 1 Rule)

If this skill is installed standalone (without `rules/AGENTS.md`) and explicitly invoked during a build request:
- Run **Loop 1 (Pre-Flight Unblur)**: emit a `<=3-line` blockquote (`Unblurred` + `Approach`), ask at most 1–2 multiple-choice questions only when 2+ incompatible architectures exist, then build immediately.
- Run **Loop 2 (Next-Bottleneck Radar)**: append 1–2 single-sentence next bottlenecks directly coupled to the implementation, skipping terms already present in `GLOSSARY.md`.
