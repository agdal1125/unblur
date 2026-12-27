# Install Unblur

Pick your AI coding agent below. Not listed? Copy [`rules/AGENTS.md`](./rules/AGENTS.md) into your workspace's `AGENTS.md`, or load the folders under [`skills/`](./skills) as skills. See [Agent Portability](./docs/agent-portability.md) for how each file maps to each host.

---

## Google Antigravity (`agy` CLI / IDE / App)

Install from GitHub (loads the Tier 1 rule and all five skills—`/unblur`, `/glossary`, `/unblur-quiz`, `/unblur-help`, `/unblur-panel`):
```bash
agy plugin install https://github.com/agdal1125/unblur
```

Or share with your team in version control by copying this repository into `.agents/plugins/unblur/`.

---

## Studying from your glossary

Open **Review** in `/unblur-panel` or ask `/unblur-panel study`. With the Claude HUD the command opens Review directly. Other agents can give a short recommendation in your language. Each area needs two distinct saved terms. Up to three areas appear, sorted by distinct terms used and then distinct terms saved. A saved topic alone is weak evidence. Counts cover the merged local ledgers, with the project row taking precedence.

Search terms with `is:used` or `is:due`, optionally combined with a domain or filename. Use `/glossary used <Term>` once per actual reuse on hosts without Claude HUD tracking. Opening a card does not count. Two uses settle a term. The quiz takes up to three due items, prioritizing misses and then the oldest due quizzes. Suggested exercises can also compare two terms or explore a Radar item when nothing is due.

The local helper requires Node 18+ and no dependencies. `node skills/unblur-panel/scripts/render-panel.mjs --study` previews advice. `--counts` and `--quiz` return compact inputs for skills. Panel data is computed locally. Inline HTML contains glossary details, so check it before sharing. The sidebar drafts questions in an agent terminal in the active workspace or offers text to copy. Only fixed slash commands can run immediately.

## Orca (Sidebar Panel & Chat Inline Panel)

Unblur supports Orca in two complementary ways that work with any agent running in Orca chat (Claude Code, Antigravity, Codex, Gemini):

1. **Inline panel inside Orca chat (`/unblur-panel`):** Install Unblur in your chat agent (via Claude Code, `agy plugin install`, or `npx skills add`) and run `/unblur-panel` in Orca chat. The `unblur-panel` skill ([`skills/unblur-panel/SKILL.md`](./skills/unblur-panel/SKILL.md)) renders an interactive, Orca-themed Terms / Radar / Review panel directly inside the chat reply via `::orca-visual`.
2. **Persistent Orca sidebar panel & status bar:** Install the native Orca plugin from [`adapters/orca/`](./adapters/orca/orca-plugin.json):
   ```bash
   orca plugin install https://github.com/agdal1125/unblur/tree/main/adapters/orca
   ```
   *(Or load locally from a checkout with `orca plugin dev load ./adapters/orca`.)*
   This adds an **Unblur** sidebar panel right beside Orca chat, a live status bar counter (`unblur full · N terms · M due`), and command palette actions (`Unblur: Refresh Glossary`, `Open GLOSSARY.md`, `Extract Session Terms`, `Start Recall Quiz`). Because the plugin reads your workspace/global ledgers and can dispatch commands to terminals, Orca will ask you to approve its capabilities on install.

---

## Claude Code

Install directly from the built-in marketplace manifest (no manual `CLAUDE.md` copy-paste needed—the `SessionStart` hook in [`adapters/claude/hooks/claude-hooks.json`](./adapters/claude/hooks/claude-hooks.json) activates Loops 1 & 2 automatically):

```text
/plugin marketplace add agdal1125/unblur
/plugin install unblur@unblur
```

Set a default intensity level via environment variable if desired (`UNBLUR_LEVEL=lite|full|deep|off`), or switch on the fly with `/unblur lite|full|deep|off`.

The plugin also loads a HUD (a hooks module, [`adapters/claude/hooks/hud/register.tsx`](./adapters/claude/hooks/hud/register.tsx)): a band above the prompt and the `/unblur-panel` pane. It reads the project `GLOSSARY.md`, the global ledger `~/.claude/unblur/GLOSSARY.md` and the review log `~/.claude/unblur/review.tsv`, and appends `used` and `radar` events to that log. The hooks-module API is early access; if your Claude Code build does not load it, the rest of Unblur works without the HUD. Nothing logs your prompts then, so a saved term keeps its `Recall` note until you run `/glossary used <Term>` twice.

*Fallback (without plugin hooks):* Append [`adapters/claude/CLAUDE.snippet.md`](./adapters/claude/CLAUDE.snippet.md) to `~/.claude/CLAUDE.md` or your project's `CLAUDE.md`.

---

## Gemini CLI

1. Install as an extension (automatically loads [`adapters/gemini/GEMINI.md`](./adapters/gemini/GEMINI.md) as session context):
   ```bash
   gemini extensions install https://github.com/agdal1125/unblur
   ```
2. *(Optional `/glossary` slash command)* Copy [`adapters/gemini/commands/glossary.toml`](./adapters/gemini/commands/glossary.toml) into `~/.gemini/commands/glossary.toml`.

---

## Cursor

1. Copy [`adapters/cursor/unblur.mdc`](./adapters/cursor/unblur.mdc) into `.cursor/rules/unblur.mdc` (`alwaysApply: true` is pre-configured).
2. *(Optional `/glossary`, `/unblur-quiz`, `/unblur-help`)* Copy the folders under `skills/` into `.agents/skills/`.

---

## Windsurf

Copy [`adapters/windsurf/unblur.md`](./adapters/windsurf/unblur.md) into `.windsurf/rules/unblur.md` in your workspace.

---

## Cline

Copy [`adapters/cline/unblur.md`](./adapters/cline/unblur.md) into `.clinerules/unblur.md` in your workspace.

---

## GitHub Copilot

Copy [`adapters/copilot/copilot-instructions.md`](./adapters/copilot/copilot-instructions.md) into `.github/copilot-instructions.md` (or append it to your existing instructions file).

---

## Universal Agent Skills (`npx skills`)

Install across any [Agent Skills](https://agentskills.io)-compatible coding agent:

```bash
npx skills add agdal1125/unblur
```

*(To run Loops 1 & 2 passively without invoking the skill manually, also copy [`rules/AGENTS.md`](./rules/AGENTS.md) into your workspace's `AGENTS.md`.)*
