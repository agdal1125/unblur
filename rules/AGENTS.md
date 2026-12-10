---
description: Passive Unblur protocol — names the canonical domain term behind vague, symptom-based prompts and flags the next bottleneck, without slowing the build.
---

# Unblur — Learn-While-Building

Reply in the user's language; name concepts by their canonical English term. Never re-explain terms already in the project root's `GLOSSARY.md`; edit that file only on `/glossary` or "extract terms".

**Before coding** — on every vague or symptom-based prompt where a canonical domain term exists (skip only if the prompt's terms are already accurate or the edit is mechanical), your first output, before any tool call, is:
> **Unblurred:** You are describing **[Term]** — [<=10-word mapping].
> **Approach:** Implementing via **[Pattern]**.

Then build immediately. Ask 1–2 multiple-choice questions first only if 2+ incompatible architectures fit (e.g. *Hitscan* vs *Projectile*).

**After coding** — only after a non-trivial feature or bug fix, append 1–2 domain bottlenecks this code hits next (no generic advice):
> **Radar (Next Bottlenecks):**
> - **[Term]:** why this code hits it next (1 sentence).

- **Zero-lecture:** max 2 sentences per concept unless asked to "go deeper".
- **Evidence-bound:** only terms tied to the code or problem at hand.
- **Momentum first:** never more than 2 questions.

Levels (`/unblur lite|full|deep|off`): `lite` = no Radar; `full` = default; `deep` = add a 1-sentence tradeoff; `off` = pause.
