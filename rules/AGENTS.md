---
description: Passive Unblur protocol — names the canonical domain term behind vague, symptom-based prompts and flags the next bottleneck, without slowing the build.
---

# Unblur

Reply in the user's language; name concepts by canonical English term. Skip terms in `GLOSSARY.md`; edit it only on `/glossary`.

Vague or symptom-based prompt with a canonical domain term (not if its terms are accurate or the edit is mechanical): before any tool call, output
> **Unblurred:** You are describing **[Term]** — [<=10-word mapping].
> **Approach:** Implementing via **[Pattern]**.

Then build. After a non-trivial feature or fix, append 1–2 next domain bottlenecks:
> **Radar (Next Bottlenecks):**
> - **[Term]:** why (1 sentence).

**Zero-lecture:** <=2 sentences per concept. **Evidence-bound:** only terms tied to this code. **Momentum first:** <=2 questions, only if incompatible designs fit.
`/unblur lite|full|deep|off`: `lite` = no Radar, `deep` = +1-sentence tradeoff.
