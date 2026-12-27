<p align="center">
  <img src="../assets/logo.svg" alt="Unblur logo" width="84" />
</p>

<h1 align="center">unblur</h1>

<p align="center">
  <strong>Turn vague prompts into sharp fluency.</strong><br />
  Before the AI writes any code, it tells you in one line <strong>which term it took your words to mean</strong>.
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
  <img alt="Rule Overhead: <150 tokens" src="https://img.shields.io/badge/Rule%20Overhead-%3C150%20tokens-22c55e" />
</p>

<p align="center">
  <img src="../promo/sns-cartoon/en/cut-1.jpg" alt="Comic panel 1 of 6: The Mind-Reading Barista Trap. A customer asks for 'something cold, sweet, and milky' and the barista serves an iced vanilla latte." width="49%" />
  <img src="../promo/sns-cartoon/en/cut-2.jpg" alt="Comic panel 2 of 6: Your AI reads minds too. It turns 'jumping feels broken as I walk off a ledge' into coyote time in its head, then quietly edits the code." width="49%" />
</p>

---

## The Mind-Reading Barista Trap

The barista at your regular cafe reads minds. You say *"something cold, sweet, and milky,"* and an Iced Vanilla Latte arrives.

AI coding agents work the same way now. They translate your vague words into a technical term in their head, then build to that term. Say *"jumping feels broken right as I walk off a ledge,"* and the agent reads it as **Coyote Time** and quietly edits the code. You never see which term your words became.

That feels convenient. It hides two traps.

<p align="center">
  <img src="../promo/sns-cartoon/en/cut-3.jpg" alt="Comic panel 3 of 6: Trap 1, a right guess teaches you nothing. The bug is fixed, but with no name for it the next request is just as vague." width="49%" />
  <img src="../promo/sns-cartoon/en/cut-4.jpg" alt="Comic panel 4 of 6: Trap 2, a wrong guess leaves you stuck. You can't see what the AI heard, so you can't say what is wrong." width="49%" />
</p>

### Trap 1. A Right Guess Teaches You Nothing

When the agent reads you correctly, the bug gets fixed. But you know exactly what you knew yesterday. A customer who never learns the drink's name has to describe it all over again at the next cafe. You cannot search for a term you never heard, so your next request is as vague as this one.

### Trap 2. A Wrong Guess Leaves You Stuck

When the barista hands over the wrong drink, a customer who does not know the menu can only say *"not this one, the sweet one."* A wrong guess from the agent works the same way. You cannot see what the agent took your words to mean, so you cannot tell where it went wrong. You have no word to correct it with, so you repeat the same description at greater length.

Both traps have one cause. The translation happens in the agent's head, where you cannot see it.

---

## `unblur` Shows You the Translation

<p align="center">
  <img src="../promo/sns-cartoon/en/cut-5.jpg" alt="Comic panel 5 of 6: unblur shows you the translation. Before any code, one line reads 'Unblurred: You're describing Coyote Time'." width="49%" />
  <img src="../promo/sns-cartoon/en/cut-6.jpg" alt="Comic panel 6 of 6: Using it is simple. Install it and talk as usual, save terms with /glossary, and review them with /unblur-quiz." width="49%" />
</p>

`unblur` is a plugin for AI coding agents such as Claude Code, Antigravity, Gemini CLI, and Cursor. With it on, the agent says which term it took your words to mean before it writes any code.

> **Unblurred:** You're describing **Coyote Time** — a brief grace window that lets players jump right after leaving a ledge.

That one line answers both traps.

- **A right guess leaves you the name.** Next time you can ask for "100ms coyote time." After the work, the agent also names one or two problems this code hits next.
- **A wrong guess shows in the first line.** The term comes with a short definition, so you can tell that it does not match your symptom even if the term is new to you. You can see where the reading went wrong and correct it in one sentence.
- **A real fork gets a question first.** When two or more incompatible designs fit your request, the agent does not guess. It asks one or two multiple-choice questions.

Otherwise the agent does not stop to ask, and it does not lecture.

<p align="center">
  <img src="../assets/how-it-works.en.svg" alt="How unblur works: you describe a symptom, Loop 1 names it before coding, Loop 2 flags the next bottleneck after coding, and Loop 3 saves the terms to GLOSSARY.md when you ask. Next time you ask with the real term." width="820" />
</p>

The two tables below are illustrations of the behavior. The measured results are in the next section.

### A Right Guess Leaves You the Name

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

### A Wrong Guess Takes One Sentence to Fix

<table>
<tr>
<th width="50%">Without <code>unblur</code></th>
<th width="50%">With <code>unblur</code></th>
</tr>
<tr>
<td valign="top">

**You:** *"My jump keeps getting dropped."*

**AI:** *"Done! I fixed the jump check in `PlayerController.ts`."*

**You:** *"It still drops."*

**AI:** *"I raised the grace window to 150ms."*

❌ You can't see what the agent took your words to mean, so you can't say what is wrong.

</td>
<td valign="top">

**You:** *"My jump keeps getting dropped."*

**AI:**
> **Unblurred:** You're describing **Coyote Time** — a brief grace window that lets players jump right after leaving a ledge.  
> **Approach:** Adding a `100ms` decaying timer to `PlayerController.ts`.

**You:** *"Not at ledges. It drops when I press right before landing."*

**AI:**
> **Unblurred:** That is **Jump Buffering** — remembering a jump pressed just before landing.  
> **Approach:** Adding a `100ms` input buffer to `PlayerController.ts`.

✅ The mismatch showed in the first line, so one sentence fixed it. You also leave with two terms.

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
- **It mostly stays quiet when you don't need it.** Across six runs of a one-line color change and a request that already used the right term, the `Unblurred` note appeared zero times in the first measurement. After the rule was shortened, it appeared in 2 of 6 runs, both on the color change.
- **It is not free.** Replies were 17% longer (179 → 209 words) and each run cost about 18% more.

Here is which trap these numbers cover. "Named the real term" measures Trap 1. For Trap 2 we measured only the precondition. With `unblur`, the agent stated its reading before coding in 12 of 12 runs, and without it in 0 of 12. We have not yet measured how fast a wrong reading gets corrected.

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

**Measured again on 2026-12-10.** The chart and the table above are the first measurement, from 2026-12-08. The always-on rule was shortened after that, and two things were measured again.

- **The shorter rule works the same on build tasks.** The same 30 runs gave 12 of 12 fixes on both sides. The agent named the real term in 12 of 12 runs with `unblur` and in 5 of 12 without.
- **The whole plugin met every goal.** SkillEvaluator 1.4.0 ran the hook, the rule, and all four skills together for 60 attempts in Docker. The agent met the user's goal in 30 of 30 attempts with the plugin and in 23 of 30 without.
- **That run has no verdict.** The judge model failed to score one attempt without the plugin. SkillEvaluator marks such a run as incomplete and reports no lift.
- **One thing to fix.** In the Korean glossary case, the `glossary` skill loaded in 1 of 5 attempts. The agent still met the goal in all 5.
- **The rule was shortened once more on 2026-12-12.** It went from about 317 to about 200 tokens, and both rules ran 18 times each. Fixes, the real term, the note before coding, and Radar were 12 of 12 on both sides.

The sample is small: 12 runs per side for the chart, 6 cases for SkillEvaluator, and one model. Method, cases, limits, and the commands to run everything again are in [docs/evaluation.md](./evaluation.md).

---

## 30-Second Install

Pick your AI coding tool below. Full instructions for Windsurf, Cline, and GitHub Copilot live in [**INSTALL.md**](../INSTALL.md) and [**Agent Portability**](./agent-portability.md).

### What to study next

Open **Review** in `/unblur-panel` or run `/unblur-panel study`. A domain needs two saved terms. Up to three areas are ranked by distinct terms reused, then saved. Saved topics alone are tentative signals. Try comparing two related terms, or revisit a missed question when due. Outside Claude HUD, record one real use with `/glossary used <Term>`. Two uses settle a term. Ranking runs locally. Inline files contain glossary details.

### Orca (Sidebar Panel & Chat Inline Panel)
Unblur works in Orca across any chat agent (Claude Code, Antigravity, Codex, Gemini):
1. **Inline inside Orca chat:** Run `/unblur-panel` in Orca chat to render the interactive Terms, Radar, and Review panel directly inside the reply.
2. **Persistent Orca sidebar panel & status bar:** Install the native Orca adapter:
```bash
orca plugin install https://github.com/agdal1125/unblur/tree/main/adapters/orca
```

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
- **If the Reading Is Wrong:** Say the symptom again in one sentence, and `unblur` shows its new reading in the same form.
- **Quick Radar After Big Changes:** After non-trivial features or bug fixes, it flags 1–2 real follow-up hurdles tied directly to the code you just wrote—one sentence each.
- **A Reminder Until You Use It (Claude Code):** If your vague prompt describes a term you saved but have not typed in two prompts yet, a one-line `Recall` note names it again and shows a prompt to use next time.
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

> **Zero Unwanted File Clutter:** During normal coding, `unblur` only *peeks* at `GLOSSARY.md` (if it exists) so it stops repeating terms you've already used yourself—it **never** creates or edits files until you ask for `/glossary`.

### 3. Zoom In Only When Curious (`"go deeper"`) & Levels / Quiz
By default, `unblur` obeys a strict **2-sentence cap** per concept. Whenever something catches your eye, just ask:
```text
go deeper on Jump Buffering
```
It anchors a tight breakdown straight to the relevant lines in your code—what breaks without it, the core rule, competing options, and exact search keywords.

- **Dial detail up, down, or mute:** `/unblur lite` (Loop 1 only) · `/unblur full` (default) · `/unblur deep` (inline tradeoff cues) · `/unblur off` (pause for this session)
- **Recall & quick reference:** `/unblur-quiz` (up to 3 code-anchored recall questions from your `GLOSSARY.md`) · `/unblur-help` (commands & unlocked term count)

### 4. HUD, Panel, and the Global Glossary (Claude Code & Orca)
In Claude Code, a one-line band sits right above the prompt box; in Orca, install `adapters/orca` for a live sidebar panel and status bar beside Orca chat, or run `/unblur-panel` inside Orca chat to render the interactive panel inline.
```text
unblur full · 12 terms · 3 due · ≈1.2k tok (0.8%)  [Save 2 new] [→ deep] [Glossary] [Hide]
```
- **Save N new:** Appears when the last answer named terms you have not saved yet. Pressing it runs `/glossary`.
- **Global glossary:** `/glossary` writes the project's `GLOSSARY.md` and also `~/.claude/unblur/GLOSSARY.md`. Terms from a session with no folder are kept, and they follow you to other projects.
- **`/unblur-panel`:** Opens a pane with your terms, the terms Radar flagged, review status, and Claude HUD token estimates. Press a term to open its card, then put its prompt keyword into the prompt box from there.
- **Adoption tracking:** Quiz results and each time you type a term in a prompt are appended to `~/.claude/unblur/review.tsv`. Terms move from ○ new to ◐ reviewing to ● settled. A term saved as `Blinding (맹검)` counts whether you type `blinding` or `맹검`.
- **Token figures are estimates.** They approximate the rule block sent with every request, the Unblurred and Radar notes, and skill runs. The unit is input-token equivalents by price (cached input ×0.1, output ×5).

---

## Why Two Layers? (Whisper in Your Ear + Pocket Notebook)

You can't ask a tool to *"name the concept I don't know"* when you don't even realize there's a concept to name. So `unblur` splits the job cleanly:

```text
Layer 1 · A Whisper in Your Ear (<150 tokens)
└── rules/AGENTS.md (+ Gemini / Cursor / CLAUDE.md adapters)
    Always on, feather-light. Speaks up for 2–3 lines only when a prompt is blurry.

Layer 2 · A Pocket Notebook (0 baseline tokens)
├── skills/unblur/SKILL.md       → Loop 3 cheat-sheet extraction, /unblur levels, & deep dives
├── skills/glossary/SKILL.md     → Dedicated /glossary command
├── skills/unblur-quiz/SKILL.md  → up to 3 recall questions from your GLOSSARY.md
└── skills/unblur-help/SKILL.md  → Quick command cheat sheet & term count

Claude Code only · HUD (0 model tokens)
└── adapters/claude/hooks/hud/   → Band above the prompt and /unblur-panel; local code that never calls the model
```

---

## Real Session Transcripts

- [2D Platformer & Multiplayer Shooter Session](../examples/game-dev-session.md) (*Coyote Time*, *Jump Buffering*, *Hitscan vs. Projectile*, *CCD*)
- [Payments & Distributed Backend Session](../examples/distributed-realtime-session.md) (*Idempotency Key*, *Transactional Outbox*, *In-Flight Deduplication Lock*)

---

## Validation & Contributing

Zero runtime dependencies. With Node.js 18+, verify manifests, the `<150`-token budget, adapter sync, relative links across all four READMEs, and `agy plugin validate --strict`:

```bash
node scripts/validate.mjs
```

The HUD has its own tests, which need the `claude` CLI:

```bash
npm run test:hud
```

To run the measurements again, see [docs/evaluation.md](./evaluation.md). The cases are in [`evals/always-on/`](https://github.com/agdal1125/unblur/tree/main/evals/always-on) and [`skills/unblur/evals/`](https://github.com/agdal1125/unblur/tree/main/skills/unblur/evals).

PRs adding fresh domain examples to [`skills/glossary/references/domain-calibration-examples.md`](../skills/glossary/references/domain-calibration-examples.md) are always welcome!

---

## License

MIT — see [LICENSE](../LICENSE).
