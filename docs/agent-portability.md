# Agent Portability

`unblur` separates its **Tier 1 passive protocol** ([`rules/AGENTS.md`](../rules/AGENTS.md)) from its **Tier 2 on-demand skills** (`skills/*/SKILL.md`). Host-specific files live cleanly under `adapters/` and `.claude-plugin/` so strict plugin validators stay green across ecosystems.

## Supported Agents & File Mapping

| Host | Files Used | Tier / Activation | Notes |
| :--- | :--- | :--- | :--- |
| **Google Antigravity (`agy`)** | `plugin.json`, `.agents/plugins/marketplace.json`, `rules/AGENTS.md`, `skills/*` | Full Plugin | `agy plugin install https://github.com/agdal1125/unblur` loads Tier 1 rule + all 5 skills (`/unblur`, `/glossary`, `/unblur-quiz`, `/unblur-help`, `/unblur-panel`). In Orca chat, `/unblur-panel` renders an interactive inline panel. |
| **Orca (App & Chat)** | `adapters/orca/*`, `skills/unblur-panel/*` | Native Sidebar Plugin + Chat Visual | Install `adapters/orca` via `orca plugin install https://github.com/agdal1125/unblur/tree/main/adapters/orca` for a persistent Unblur sidebar panel, status bar counter, and palette commands beside any Orca chat; invoke `/unblur-panel` inside Orca chat to render the interactive glossary panel inline via `::orca-visual`. |
| **Claude Code** | `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `adapters/claude/hooks/*`, `skills/*` | Hook-Activated Plugin | `SessionStart` hook (`unblur-activate.js`) automatically injects `rules/AGENTS.md` and the term names of the project and global ledgers; respects `UNBLUR_LEVEL=lite\|full\|deep\|off`. A hooks module (`adapters/claude/hooks/hud/`) adds the band above the prompt and `/unblur-panel` in Claude Code's native UI; in Orca chat, `/unblur-panel` renders inline via `::orca-visual`. |
| **Gemini CLI** | `gemini-extension.json`, `adapters/gemini/GEMINI.md`, `adapters/gemini/commands/glossary.toml` | Extension + Command | `contextFileName` loads `GEMINI.md` every session; copy `glossary.toml` for `/glossary`. |
| **Cursor** | `adapters/cursor/unblur.mdc`, `skills/*` | Always-On Rule + Skills | Copy `.mdc` (`alwaysApply: true`) to `.cursor/rules/unblur.mdc` and `skills/*` to `.agents/skills/`. |
| **Windsurf** | `adapters/windsurf/unblur.md` | Instruction-Tier | Copy to `.windsurf/rules/unblur.md`. |
| **Cline** | `adapters/cline/unblur.md` | Instruction-Tier | Copy to `.clinerules/unblur.md`. |
| **GitHub Copilot** | `adapters/copilot/copilot-instructions.md` | Instruction-Tier | Copy to `.github/copilot-instructions.md`. |
| **Agent Skills (`npx skills`)** | `skills/*`, `rules/AGENTS.md` | On-Demand Skills | `npx skills add agdal1125/unblur`; optionally copy `rules/AGENTS.md` to workspace `AGENTS.md`. |

## Adapter Invariants

All 6 instruction adapters in `adapters/` are verified byte-for-byte identical (after stripping host YAML frontmatter) against [`rules/AGENTS.md`](../rules/AGENTS.md) on every CI run via `npm test` ([`scripts/validate.mjs`](../scripts/validate.mjs)).

## Shared vocabulary and study plan

`adapters/orca/core.ts` is the dependency-free source for ledger parsing, search, review ordering and study prompts. Claude imports it directly. For standalone Node 18 skill installs, regenerate the JavaScript copy with `node scripts/sync-core.mjs` on Node 22.13+ after changes. CI checks parity. Run `npm test` from a source checkout, plus `npm run test:hud` and `npm run test:orca` with the host CLIs installed.

The rule budget uses a character/word estimate. Claude additionally injects at most 24 recent names within 320 characters including separators, preferring project terms. The hook reads the review log and splits those names in two. A term typed in two prompts is `Known`. Every other saved term is `Learning`, and a short instruction asks for a `Recall` note when a vague prompt describes one. Hosts that load only the rule file do not get `Recall`. A long ledger can contain terms absent from the prompt. The complete ledger remains searchable on demand.
