---
name: unblur-help
description: Show /unblur-help commands, active intensity and local vocabulary counts.
license: MIT
metadata:
  version: "1.2.0"
---

In the user's language give this short reference:

- `/unblur lite|full|deep|off` — name only, default with Radar, add a tradeoff, or pause.
- `/glossary` — save this session's terms. `/glossary used <Term>` — record one actual use on hosts without automatic tracking.
- `/unblur-panel` — terms, Radar and Review. `/unblur-panel study` — interest areas and a practice question.
- `/unblur-quiz` — up to three due questions.
- `go deeper on <Term>` — explain with code.

End with active level (default full) and `node "<this-skill-dir>/../unblur-panel/scripts/render-panel.mjs" --counts` output. If unavailable count term rows locally, excluding headers.
