# Persistent Glossary Ledger Specification (`GLOSSARY.md`)

`GLOSSARY.md` is a lightweight, git-friendly **vocabulary state ledger** shared between the developer and the LLM. There are two ledgers:

| Ledger | Path | Holds |
| :--- | :--- | :--- |
| **Project** | `GLOSSARY.md` at the project root | Terms unlocked in this project. |
| **Global** | `~/.claude/unblur/GLOSSARY.md` | Every term unlocked in any project or session, with a `Project` column. |

Loop 3 upserts each new term into both. When the session has no durable project (a temporary or scratch folder that is not a git repository), write only the global ledger.

## Core Design Invariants

1. **Zero Unprompted Writes**: Never create or modify `GLOSSARY.md` during Loop 1 or Loop 2. Write to it **only** during Loop 3 (`/glossary` or `extract terms`) unless the user explicitly asks for chat-only output.
2. **Read-Only Mastery Filter**: Loops 1 & 2 read the **Official Domain Term** column of each ledger that exists. Saving a term does not make it known. A term is known once the review log holds two `used` events for it, and Loop 1 then skips it. Until then, Claude Code gets it as a learning term, and Loop 1 names it again in a one-line `Recall` note when a vague prompt describes it.
3. **Idempotent Upsert (No Duplicates)**:
   - Match existing rows case-insensitively on `Official Domain Term` (ignoring bold `**...**` formatting).
   - If a term already exists, do not duplicate it; optionally append a new source file reference if the user applied it to a new subsystem.
4. **Compact Token Footprint**: Keep each cell under ~15 words so `GLOSSARY.md` remains fast to scan even after 40+ unlocked concepts.

## Required Structure

Use [GLOSSARY.template.md](../assets/GLOSSARY.template.md) when initializing a project ledger, and [GLOSSARY.global.template.md](../assets/GLOSSARY.global.template.md) for the global one:

- **Header Metadata**:
  - `Detected Domains`: comma-separated list of active engineering domains inferred from the repo (updated as new domains appear).
  - `Last Updated`: ISO date (`YYYY-MM-DD`).
- **Mastered Domain Vocabulary Table**:
  6 columns:
  1. `Domain` — Short domain tag (e.g., `Game Feel`, `Netcode`, `Backend`).
  2. `Official Domain Term` — Bold canonical term (e.g., `**Coyote Time**`).
  3. `Symptom / What You Asked` — Short quoted novice phrasing.
  4. `What We Actually Built` — Concrete mechanism implemented in code.
  5. `Next-Time Prompt Keyword` — Copy-pasteable senior-level prompt snippet.
  6. `Code Anchor` — Relative file path in code formatting (e.g., src/player/jump.ts). Leave it empty when the session produced no code (for example, image-prompt work).
  7. `Project` — Global ledger only. The project folder's name, or `(no project)`.

## Review Log (`~/.claude/unblur/review.tsv`)

An append-only log, one event per line, tab-separated: `YYYY-MM-DD`, the `Official Domain Term`, and the event.

| Event | Written by | Meaning |
| :--- | :--- | :--- |
| `quiz-pass` / `quiz-fail` | `/unblur-quiz` | The user answered a question on the term right or wrong. |
| `used` | Claude Code HUD or explicit `/glossary used <Term>` elsewhere | The user typed the term in a prompt. For `Blinding (맹검)`, `Blinding` and `맹검` both count. |
| `radar` | Claude Code HUD | Loop 2 named the term as a next bottleneck. |

Only append lines. Never rewrite or reorder the file. Review scheduling and the term's status (new, reviewing, settled) are computed from this log, so nothing else stores them.
