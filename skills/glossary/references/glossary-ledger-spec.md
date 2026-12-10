# Persistent Glossary Ledger Specification (`GLOSSARY.md`)

`GLOSSARY.md` lives at the project root and acts as a lightweight, git-friendly **vocabulary state ledger** shared between the developer and the LLM.

## Core Design Invariants

1. **Zero Unprompted Writes**: Never create or modify `GLOSSARY.md` during Loop 1 or Loop 2. Write to it **only** during Loop 3 (`/glossary` or `extract terms`) unless the user explicitly asks for chat-only output.
2. **Read-Only Mastery Filter**: When `GLOSSARY.md` exists, Loops 1 & 2 scan the **Official Domain Term** column and treat those terms as already unlocked—avoiding repetitive explanations and steering Loop 2 Radar toward genuinely new bottlenecks.
3. **Idempotent Upsert (No Duplicates)**:
   - Match existing rows case-insensitively on `Official Domain Term` (ignoring bold `**...**` formatting).
   - If a term already exists, do not duplicate it; optionally append a new source file reference if the user applied it to a new subsystem.
4. **Compact Token Footprint**: Keep each cell under ~15 words so `GLOSSARY.md` remains fast to scan even after 40+ unlocked concepts.

## Required Structure

Use [GLOSSARY.template.md](../assets/GLOSSARY.template.md) when initializing a new file:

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
  6. `Code Anchor` — Relative file path in code formatting (e.g., src/player/jump.ts).
