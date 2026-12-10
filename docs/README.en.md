<p align="center">
  <img src="../assets/logo.svg" alt="Unblur logo" width="84" />
</p>

<h1 align="center">unblur</h1>

<p align="center">
  <strong>Turn vague prompts into sharp fluency.</strong><br />
  Build fast with AI while picking up the real language of any craft—zero lectures, zero slowdown.
</p>

<p align="center">
  <a href="../README.md">한국어</a> ·
  <strong>English</strong> ·
  <a href="./README.ja.md">日本語</a> ·
  <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue.svg" />
  <img alt="Works With: Antigravity | Claude Code | Gemini CLI | Cursor" src="https://img.shields.io/badge/Works%20With-Antigravity%20%7C%20Claude%20Code%20%7C%20Gemini%20CLI%20%7C%20Cursor-0ea5e9" />
  <img alt="Rule Overhead: <400 tokens" src="https://img.shields.io/badge/Rule%20Overhead-%3C400%20tokens-22c55e" />
</p>

<p align="center">
  <img src="../assets/why-unblur.en.jpg" alt="Side-by-side comic: ordering at a cafe without knowing the drink's name, and getting a fix from an AI coding tool without knowing the term for it" width="820" />
</p>

---

## What is `unblur`?

`unblur` is a plugin for AI coding agents such as Claude Code, Antigravity, Gemini CLI, and Cursor. When you describe a symptom in your own words, the agent keeps building and tells you the **real name** of the thing in two or three lines.

- **Who it is for:** anyone building with AI in a field that is new to them, such as games, image generation, payments, or backends.
- **What it does:** names the term before coding (`Unblurred`), flags what breaks next after coding (`Radar`), and saves the terms you met to `GLOSSARY.md` when you ask.
- **What it does not do:** lecture. A concept gets two sentences at most, and a request that already uses the right term gets no note at all.

<p align="center">
  <img src="../assets/how-it-works.en.svg" alt="How unblur works: you describe a symptom, Loop 1 names it before coding, Loop 2 flags the next bottleneck after coding, and Loop 3 saves the terms to GLOSSARY.md when you ask. Next time you ask with the real term." width="820" />
</p>

---

## Why `unblur`? — The Mind-Reading Barista Trap

Whenever you step into unfamiliar territory—game feel, multiplayer netcode, audio, payments, UI accessibility, or backend queues—modern coding AIs are *almost too helpful*.

> Imagine walking into a café not knowing the menu and asking for *"something cold, sweet, and milky with espresso."* The barista nods and silently hands you a delicious **Iced Vanilla Latte**.  
> Great drink—except nobody ever told you what it's called. Tomorrow, at another café, you're back to waving your hands and describing it all over again.

That's what happens when you prompt AI with a symptom like *"jumping feels broken right as I walk off a ledge."* The AI quietly adds the fix without mentioning that every game studio calls that **Coyote Time**. Your code works today, yet you leave the session no closer to knowing what to Google, how to steer the architecture, or what's about to break next.

**`unblur`** fixes that in two or three crisp lines—keeping every ounce of your momentum while quietly upgrading your vocabulary as you ship.

### Before vs. After

<table>
<tr>
<th width="50%">Without <code>unblur</code></th>
<th width="50%">With <code>unblur</code></th>
</tr>
<tr>
<td valign="top">

**You:** *"Jumping feels broken right as I walk off a ledge."*

**AI:** *"Done! I added a 100ms timer to `PlayerController.ts` so jumping still works briefly after leaving the ground."*

❌ Code works, but you're still guessing tomorrow.

</td>
<td valign="top">

**You:** *"Jumping feels broken right as I walk off a ledge."*

**AI:**
> **Unblurred:** You're describing **Coyote Time** — a brief grace window that lets players jump right after leaving a ledge.  
> **Approach:** Adding a `100ms` decaying timer to `PlayerController.ts`.

*(Codes immediately — zero extra back-and-forth)*

> **Radar (What Hits Next):**
> - **Jump Buffering:** Pressing jump a split-second before landing will still feel dropped unless you queue early presses.
> - **Variable Jump Height:** A fixed jump velocity makes quick taps and full holds reach the exact same height.

✅ Same speed + real pro vocabulary + heads-up on the next hurdle.

</td>
</tr>
</table>

---

## Does It Work? We Measured It

We gave the same beginner-style requests to Claude Code with `unblur` and without it, 12 runs each: four build tasks from web games, pixel art, and image generation, three runs per task, on Claude Opus 5.5.

<p align="center">
  <img src="../assets/results.en.svg" alt="Bar chart. Fixed the bug: 12 of 12 with unblur, 12 of 12 without. Named the real term: 12 of 12 with, 4 of 12 without. Unblurred note before coding: 12 of 12 with, 0 of 12 without. Radar block: 12 of 12 with, 0 of 12 without." width="820" />
</p>

- **The fix is just as good.** Both sides fixed the bug in 12 of 12 runs.
- **The name only shows up with `unblur`.** With it, the agent named the real term in 12 of 12 runs. Without it, 4 of 12, and in 3 of those 4 the term was already a parameter name in the code (`guidance_scale`).
- **It stays quiet when you don't need it.** Across six runs of a one-line color change and a request that already used the right term, the `Unblurred` note appeared zero times.
- **It is not free.** Replies were 17% longer (179 → 209 words) and each run cost about 18% more.

The on-demand features (`/glossary`, "go deeper") were measured separately with [NVIDIA SkillEvaluator](https://github.com/NVIDIA/SkillEvaluator) Tier 3, which runs a real agent with and without the skill and scores both.

| 6 cases × 5 attempts | Without the skill | With the `unblur` skill |
| :--- | :---: | :---: |
| User's goal met | 25/30 | **30/30** |
| Effectiveness | 90.6% | **100.0%** |
| Overall (Skill Lift) | 96.9% | **100.0%** (+3.1 points) |
| Skill loaded when needed | n/a | 25/25 |
| Skill loaded when not needed | n/a | 0/5 |
| Tokens used | 2.32M | 3.42M (+47%) |

The verdict is **PASS**. To be plain about it: current models already do well when you *ask* for a glossary (96.9% without the skill), so the lift for the on-demand features is small. It is under the +5 points that SkillEvaluator treats as a clear lift. The larger effect is in the chart above: you get the name **without asking**.

The sample is small: 12 runs per side for the chart, 6 cases for SkillEvaluator, and one model. Method, cases, limits, and the commands to run everything again are in [docs/evaluation.md](./evaluation.md).

---

## 30-Second Install

Pick your AI coding tool below. Full instructions for Windsurf, Cline, and GitHub Copilot live in [**INSTALL.md**](../INSTALL.md) and [**Agent Portability**](./agent-portability.md).

### Google Antigravity (`agy` CLI / IDE / App)
One command wires up the always-on guide plus `/glossary`, `/unblur-quiz`, and `/unblur-help`:
```bash
agy plugin install https://github.com/agdal1125/unblur
```
> **Sharing with a team?** Drop this repo into `.agents/plugins/unblur/` inside your project and commit it.

### Claude Code
Install directly from the built-in marketplace—the `SessionStart` hook activates Loops 1 & 2 automatically without manual `CLAUDE.md` edits:
```text
/plugin marketplace add agdal1125/unblur
/plugin install unblur@unblur
```
*(Without plugin hooks, you can still append [`adapters/claude/CLAUDE.snippet.md`](../adapters/claude/CLAUDE.snippet.md) to `CLAUDE.md`.)*

### Gemini CLI
1. Install as an extension (automatically loads `adapters/gemini/GEMINI.md` into your session):
   ```bash
   gemini extensions install https://github.com/agdal1125/unblur
   ```
2. *(Optional `/glossary` shortcut)* Copy [`adapters/gemini/commands/glossary.toml`](../adapters/gemini/commands/glossary.toml) to `~/.gemini/commands/glossary.toml`.

### Cursor
1. Copy [`adapters/cursor/unblur.mdc`](../adapters/cursor/unblur.mdc) to `.cursor/rules/unblur.mdc` (`alwaysApply: true`).
2. Copy the folders inside `skills/` into `.agents/skills/` to unlock `/glossary`, `/unblur-quiz`, and `/unblur-help`.

### Universal Agent Skills (`npx skills`)
Works with any [Agent Skills](https://agentskills.io)-compatible coding tool:
```bash
npx skills add agdal1125/unblur
```
*(Optional: copy [`rules/AGENTS.md`](../rules/AGENTS.md) into your workspace's `AGENTS.md` so Loops 1 & 2 run passively without calling the skill manually.)*

---

## How to Use It: Just Build Normally

Once installed, **you don't need to change how you talk to your AI.**

### 1. Keep Prompting in Plain Language
- Ask in **Korean, English, Japanese, or Chinese**—`unblur` replies in your language while keeping the searchable English industry term alongside it.
- **2–3 Line Heads-Up Before Coding:** Only when your prompt is vague or symptom-based, `unblur` puts the real name on it and **starts coding right away.** It only pauses with 1–2 quick multiple-choice options when two paths clash fundamentally (like *Hitscan* vs. *Projectile*).
- **Quick Radar After Big Changes:** After non-trivial features or bug fixes, it flags 1–2 real follow-up hurdles tied directly to the code you just wrote—one sentence each.
- **Zero Noise When You Know Your Stuff:** Already using the right term, or asking for a quick tweak? It stays completely quiet.

### 2. Turn Today's Session Into a Cheat Sheet (`/glossary`)
At the end of a feature or work session, run:
```text
/glossary
```
*(or say `extract terms` / `"what did I just learn?"`)*

`unblur` scans your recent chat and `git diff`, skips everyday coding basics, prints a crisp 4-column table, and saves newly unlocked terms into **`GLOSSARY.md`** at your project root:

| What You Asked | What We Actually Built | Official Domain Term | Prompt to Use Next Time |
| :--- | :--- | :--- | :--- |
| "Jumping feels broken at edges" | 100ms post-ledge timer in `PlayerController.ts` | **Coyote Time** | `"Add 100ms coyote time to the jump controller"` |

> **Zero Unwanted File Clutter:** During normal coding, `unblur` only *peeks* at `GLOSSARY.md` (if it exists) so it stops repeating terms you've already learned—it **never** creates or edits files until you ask for `/glossary`.

### 3. Zoom In Only When Curious (`"go deeper"`) & Levels / Quiz
By default, `unblur` obeys a strict **2-sentence cap** per concept. Whenever something catches your eye, just ask:
```text
go deeper on Jump Buffering
```
It anchors a tight breakdown straight to the relevant lines in your code—what breaks without it, the core rule, competing options, and exact search keywords.

- **Dial detail up, down, or mute:** `/unblur lite` (Loop 1 only) · `/unblur full` (default) · `/unblur deep` (inline tradeoff cues) · `/unblur off` (pause for this session)
- **Recall & quick reference:** `/unblur-quiz` (3 code-anchored recall questions from your `GLOSSARY.md`) · `/unblur-help` (commands & unlocked term count)

---

## Why Two Layers? (Whisper in Your Ear + Pocket Notebook)

You can't ask a tool to *"name the concept I don't know"* when you don't even realize there's a concept to name. So `unblur` splits the job cleanly:

```text
Layer 1 · A Whisper in Your Ear (<400 tokens)
└── rules/AGENTS.md (+ Gemini / Cursor / CLAUDE.md adapters)
    Always on, feather-light. Speaks up for 2–3 lines only when a prompt is blurry.

Layer 2 · A Pocket Notebook (0 baseline tokens)
├── skills/unblur/SKILL.md       → Loop 3 cheat-sheet extraction, /unblur levels, & deep dives
├── skills/glossary/SKILL.md     → Dedicated /glossary command
├── skills/unblur-quiz/SKILL.md  → 3-question recall quiz from your GLOSSARY.md
└── skills/unblur-help/SKILL.md  → Quick command cheat sheet & term count
```

---

## Real Session Transcripts

- [2D Platformer & Multiplayer Shooter Session](../examples/game-dev-session.md) (*Coyote Time*, *Jump Buffering*, *Hitscan vs. Projectile*, *CCD*)
- [Payments & Distributed Backend Session](../examples/distributed-realtime-session.md) (*Idempotency Key*, *Transactional Outbox*, *In-Flight Deduplication Lock*)

---

## Validation & Contributing

Zero runtime dependencies. With Node.js 18+, verify manifests, the `<400`-token budget, adapter sync, relative links across all four READMEs, and `agy plugin validate --strict`:

```bash
node scripts/validate.mjs
```

To run the measurements again, see [docs/evaluation.md](./evaluation.md). The cases are in [`evals/always-on/`](https://github.com/agdal1125/unblur/tree/main/evals/always-on) and [`skills/unblur/evals/`](https://github.com/agdal1125/unblur/tree/main/skills/unblur/evals).

PRs adding fresh domain examples to [`skills/glossary/references/domain-calibration-examples.md`](../skills/glossary/references/domain-calibration-examples.md) are always welcome!

---

## License

MIT — see [LICENSE](../LICENSE).
