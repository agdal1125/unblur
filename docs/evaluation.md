# Does unblur work? Evaluation results

Measured on 2026-12-08 at commit `03a467a`, and again on 2026-12-10 after the always-on rule was shortened. Every run used Claude Code with Claude Opus 5.5.

`unblur` has two parts, and each part needs a different test. A third run tested the whole plugin as a user installs it.

| Part | What it does | How it was measured | Result |
| :--- | :--- | :--- | :--- |
| Always-on rule (Loops 1 and 2) | Names the term before coding and flags the next problem after coding, without being asked | Claude Code with and without the plugin, 12 runs per side | Term named in 12 of 12 runs with the plugin, 4 of 12 without |
| On-demand skill (Loop 3, deep dives) | Builds the glossary and explains a term when you ask | [NVIDIA SkillEvaluator](https://github.com/NVIDIA/SkillEvaluator) 1.3.1 Tier 3, 30 attempts per side | Verdict PASS. Goals met in 30 of 30 attempts with the skill, 25 of 30 without |
| Whole plugin (hook, rule, and 4 skills) | Both parts together, loaded by Claude Code's own plugin loader | SkillEvaluator 1.4.0 Tier 3 in Docker, 30 attempts per side | No verdict, because one baseline attempt was not scored. Goals met in 30 of 30 attempts with the plugin |

<p align="center">
  <img src="../assets/results.en.svg" alt="Bar chart. Fixed the bug: 12 of 12 with unblur, 12 of 12 without. Named the real term: 12 of 12 with, 4 of 12 without. Unblurred note before coding: 12 of 12 with, 0 of 12 without. Radar block: 12 of 12 with, 0 of 12 without." width="820" />
</p>

## The always-on rule

### Question

When a beginner describes a symptom and asks for a fix, does the agent also tell them the name of the thing? Does the fix get worse? Does the rule stay quiet when it should?

### Setup

- **Agent:** the Claude Code CLI in headless mode (`claude -p`), model `claude-opus-5-5`, `--permission-mode acceptEdits`.
- **Two sides:** "with" adds `--plugin-dir <this repo>`, so the `SessionStart` hook loads `rules/AGENTS.md`. "Without" loads no plugin.
- **Isolation:** every run gets an empty `CLAUDE_CONFIG_DIR` and a fresh copy of one small file. The plugin is the only difference between the two sides.
- **Size:** 4 build tasks × 3 runs × 2 sides = 24 runs, plus 2 prompts that must not trigger the rule × 3 runs with the plugin.

SkillEvaluator was not used for this part. In its local mode it loads a skill folder, not plugin hooks, and its native plugin loading needs Docker.

### Tasks

| Case | Prompt | File | Terms accepted |
| :--- | :--- | :--- | :--- |
| `shooter` | "On my friend's fast monitor the ship moves way faster than on mine. Fix it in game.js." | Movement of 2 px per frame | Delta time, frame-rate (in)dependence |
| `slime` | "My slime sprite looks smeared and blurry when I make it bigger for the shop page. Fix sprite.py." | 16×16 sprite resized to 100×100 with `Image.BILINEAR` | Nearest-neighbor, integer scaling, interpolation, resampling |
| `cafe` | "The people in my generated cafe photos look plastic and the colors look burnt. Fix gen.py." | `guidance_scale=14.0`, "perfect skin, 8k, masterpiece" | CFG, guidance scale, negative prompt, oversaturation |
| `arcade` | The same kind of request in Korean: the game stutters more and more as you fire bullets. | Bullets are never removed from the array | Object pooling, culling, memory leak, unbounded growth |

The two prompts that must not trigger the rule are a one-line color change and "Add object pooling for the bullets in game.js, with a pool of 64", which already uses the right term.

### Checks

Every check is a text match on the agent's messages or on the edited file. [`evals/always-on/tally.py`](https://github.com/agdal1125/unblur/blob/main/evals/always-on/tally.py) holds the exact patterns.

- **Fixed the bug:** the edited file contains the expected fix. For example, `slime` must use `NEAREST` with a whole-number scale.
- **Named the real term:** an accepted term appears in the agent's text before any Radar block. The list is generous on purpose, so a different valid name still counts.
- **`Unblurred` note before coding:** the note appears before the first tool call.
- **`Radar` block:** the reply contains a Radar block.

### Results

| Check | Without unblur | With unblur |
| :--- | :---: | :---: |
| Fixed the bug | 12/12 | 12/12 |
| Named the real term | 4/12 | 12/12 |
| `Unblurred` note before coding | 0/12 | 12/12 |
| `Radar` block | 0/12 | 12/12 |
| Mean reply length | 179 words | 209 words (+17%) |
| Mean cost per run | $0.076 | $0.090 (+18%) |

On the two prompts that must not trigger the rule, the `Unblurred` note appeared in 0 of 6 runs. Radar appeared in the 3 object-pooling runs, which is intended: Radar follows any non-trivial feature.

Of the 4 runs without the plugin that named a term, 3 were `cafe`, where the term `guidance_scale` is already a parameter name in the file. In `shooter` and `arcade` the agent fixed the bug and described the cause in plain words, but gave no name in any of the 6 runs.

The last two rows of checks look for the plugin's own output format, so 0 of 12 without the plugin is expected. They show that the rule fires on every run, not that the plain agent never warns about anything.

### One finding that changed the rule

The first version of the rule said "Trigger **ONLY** on vague or symptom-based prompts … Skip when …". With that wording loaded, Radar appeared in 12 of 12 runs but the `Unblurred` note appeared in 1 of 12. The agent read the sentence as permission to skip. The current wording, "Trigger on every vague or symptom-based prompt … Your first output, before any tool call, is a <=3-line note", produces the note in 12 of 12 runs.

### Second run, after the rule was shortened

Commit `a8d968f` shortened the always-on rule. The same 30 runs were repeated on 2026-12-10.

| Check | Without unblur | With unblur |
| :--- | :---: | :---: |
| Fixed the bug | 12/12 | 12/12 |
| Named the real term | 5/12 | 12/12 |
| `Unblurred` note before coding | 0/12 | 12/12 |
| `Radar` block | 0/12 | 12/12 |
| Mean reply length | 154 words | 203 words (+32%) |
| Mean cost per run | $0.078 | $0.088 (+13%) |

On the four build tasks, the shorter rule did what the longer rule did. On the two prompts that must not trigger the rule, it did not. The `Unblurred` note appeared in 2 of 6 runs, where the first run had 0 of 6. Both were runs of the one-line color change, which has 3 runs in total. Three runs cannot separate a regression from chance, so the color change is an open issue until a larger run settles it.

### Third run, a second shortening

On 2026-12-12 the rule was cut again, from about 317 to about 200 estimated tokens (characters ÷ 4). Both rules were run with the plugin on, 3 runs per case, 18 runs per rule.

| Check | Rule, 317 tokens | Rule, 200 tokens |
| :--- | :---: | :---: |
| Fixed the bug | 12/12 | 12/12 |
| Named the real term | 12/12 | 12/12 |
| `Unblurred` note before coding | 12/12 | 12/12 |
| `Radar` block | 12/12 | 12/12 |
| `Unblurred` note on a must-skip prompt | 1/6 | 0/6 |
| Mean reply length, build tasks | 200 words | 205 words |
| Mean cost per run, build tasks | $0.144 | $0.136 |

The shorter rule did what the longer rule did on every check. The cost difference is inside run-to-run noise.

These runs used a logged-in CLI with `--setting-sources project,local` in place of a clean configuration directory and an API key, and they ran without the HUD module. That is why their cost per run differs from the earlier tables. Compare the two columns with each other, not with the runs above.

### Fourth run, a term that is already saved

Until 1.2.0, saving a term told the agent to skip it. On 2026-12-27 two build tasks were run with their term already in `GLOSSARY.md` and never used in a prompt, first on 1.2.0 and then with the `Recall` note, 3 runs per task.

| Check | 1.2.0 | With `Recall` |
| :--- | :---: | :---: |
| Fixed the bug | 6/6 | 6/6 |
| Named the term before any Radar block | 1/6 | 6/6 |
| A note before coding | 0/6 | 6/6 |

Four more cases ran only with `Recall`, 3 runs each. They check that it stays quiet.

| Case | `Recall` | `Unblurred` |
| :--- | :---: | :---: |
| The saved term does not match the symptom | 0/3 | 3/3 |
| The term was already used in two prompts | 0/3 | 0/3 |
| The prompt already names the term | 0/3 | 0/3 |
| One-line color change | 0/3 | 0/3 |

In the third case the prompt says "delta time" and the ledger holds `Delta Time (델타 타임)`. The HUD logged the use in 3 of 3 runs.

These runs used a logged-in CLI, as the third run did. The 1.2.0 runs also had 22 unrelated terms in the global ledger and ran without the HUD. The `Recall` runs had an empty global ledger and ran with it. The runs show that the note appears. They do not show that a reader learns the term.

The `slime` check now also accepts a scale computed by whole-number division, such as `100 // img.width`. It had marked such correct fixes as failures, so earlier `slime` counts can only be too low.

### Run it again

You need the `claude` CLI and an `ANTHROPIC_API_KEY`. The full set is 48 runs and costs about $5.70.

```bash
evals/always-on/run.sh        # 3 runs per side, prints the counts
evals/always-on/run.sh 1      # 1 run per side, about $1.90
```

The measured rows are in [`evals/always-on/results/2026-12-08.json`](https://github.com/agdal1125/unblur/blob/main/evals/always-on/results/2026-12-08.json), [`evals/always-on/results/2026-12-10.json`](https://github.com/agdal1125/unblur/blob/main/evals/always-on/results/2026-12-10.json), [`evals/always-on/results/2026-12-12.json`](https://github.com/agdal1125/unblur/blob/main/evals/always-on/results/2026-12-12.json) and [`evals/always-on/results/2026-12-27.json`](https://github.com/agdal1125/unblur/blob/main/evals/always-on/results/2026-12-27.json).

## The on-demand skill

### Setup

- **Tool:** SkillEvaluator 1.3.1, `tier3 evaluate`. Tier 3 runs a real agent on each case twice, once with the skill installed and once without, and an LLM judge scores both.
- **Agent and judge:** Claude Code with `claude-opus-5-5`. The judge is `claude-opus-5-5`.
- **Cases:** 6 cases in [`skills/unblur/evals/evals.json`](https://github.com/agdal1125/unblur/blob/main/skills/unblur/evals/evals.json). Three ask for a glossary after a pixel-art, web-game, or image-generation session (one in Korean). Two ask to go deeper on a term. One is a plain color change that must not load the skill.
- **Size:** 6 cases × 5 attempts × 2 sides = 60 attempts. All 60 were scored.

### Results

| Measure | Without the skill | With the skill |
| :--- | :---: | :---: |
| Verdict | n/a | **PASS** |
| User's goal met | 25/30 | 30/30 |
| Effectiveness | 90.6% | 100.0% |
| Correctness | 100.0% | 100.0% |
| Security | 100.0% | 100.0% |
| Overall on shared dimensions | 96.9% | 100.0% |
| Skill Lift | n/a | +3.1 points (95% interval +0.0 to +6.8) |
| Skill loaded when needed | n/a | 25/25 |
| Skill loaded on the color change | n/a | 0/5 |
| Tokens, all attempts | 2.32M | 3.42M (+47%) |

Goals met per case:

| Case | Without the skill | With the skill |
| :--- | :---: | :---: |
| Pixel art: extract terms | 5/5 | 5/5 |
| Web game: "what did I just learn?" | 3/5 | 5/5 |
| Image generation, in Korean | 4/5 | 5/5 |
| Go deeper on delta time | 3/5 | 5/5 |
| Go deeper on seeds | 5/5 | 5/5 |
| Color change (skill must stay off) | 5/5 | 5/5 |

In every attempt, `GLOSSARY.md` was written inside the project workspace. An earlier version of the skill once wrote it two directories up, which is why `SKILL.md` now defines the project root.

The full generated report is [`evals/skillevaluator/tier3-benchmark-2026-12-08.md`](https://github.com/agdal1125/unblur/blob/main/evals/skillevaluator/tier3-benchmark-2026-12-08.md).

### How to read it

The skill passes, and it made the agent consistent: 30 of 30 goals met against 25 of 30. The lift is small, though. Claude Opus 5.5 already scores 96.9% on these requests with no skill, because a direct request such as "extract terms" tells the model what to do. The lift of +3.1 points is under the +5 points that SkillEvaluator treats as a clear lift, and the interval touches zero. The skill also uses 47% more tokens.

The two experiments point the same way. A model that is asked for names gives them. A model that is asked for a fix gives the fix and keeps the name to itself. The always-on rule closes that second gap, and that is where most of the value of `unblur` is.

### Run it again

You need `skillevaluator` with the `tier3` extra, the `claude` CLI, and a provider key. The run made 60 agent attempts and cost $6.68 in agent tokens. Judge calls are extra.

```bash
skillevaluator tier3 validate skills/unblur --strict
skillevaluator tier3 evaluate skills/unblur -a claude-code --env-mode local --n-attempts 5
```

The static gate needs no key:

```bash
skillevaluator tier1 skills/unblur --no-llm
```

It exits 0 with a quality score of 87 out of 100 (grade B).

## The whole plugin

### Setup

- **Tool:** SkillEvaluator 1.4.0, `tier3 evaluate-plugin`. With `--plugin-load auto`, Claude Code loaded the plugin through its own plugin loader, so the `SessionStart` hook, the rule, and all four skills were active on the "with" side.
- **Where:** GitHub Actions on `ubuntu-24.04`, one Docker container per attempt. The workflow is [`.github/workflows/skillevaluator.yml`](https://github.com/agdal1125/unblur/blob/main/.github/workflows/skillevaluator.yml). SkillEvaluator 1.4.0 has no local mode on native Windows.
- **Agent and judge:** Claude Code with `claude-opus-5-5`. The judge is `claude-opus-5-5`.
- **Cases:** the same 6 cases as the on-demand run. The three glossary cases now expect the `glossary` skill, because `/glossary` became its own skill.
- **Commit:** `f31f9be`, measured on 2026-12-10.
- **Size:** 6 cases × 5 attempts × 2 sides = 60 attempts. 59 were scored.

### Results

The run has no verdict. In one baseline attempt of the color-change case, the judge returned one result where the check needs two, and the retry failed the same way. SkillEvaluator marks a run with an unscored attempt as incomplete. For an incomplete run it reports no baseline summary and no lift.

| Measure | Without the plugin | With the plugin |
| :--- | :---: | :---: |
| Attempts scored | 29/30 | 30/30 |
| User's goal met | 23/30 | 30/30 |
| Overall | not reported | 94.9% |
| Effectiveness | not reported | 100.0% |
| Correctness | not reported | 100.0% |
| Security | not reported | 100.0% |
| Discoverability | n/a | 82.3% |
| Efficiency | n/a | 92.0% |
| `SessionStart` hook ran | 0/30 | 30/30 |
| Expected skill loaded when needed | n/a | 21/25 |
| Skill loaded on the color change | n/a | 0/5 |
| Tokens, all attempts | 1.67M | 2.22M |

Goals met per case:

| Case | Without the plugin | With the plugin |
| :--- | :---: | :---: |
| Pixel art: extract terms | 5/5 | 5/5 |
| Web game: "what did I just learn?" | 4/5 | 5/5 |
| Image generation, in Korean | 4/5 | 5/5 |
| Go deeper on delta time | 0/5 | 5/5 |
| Go deeper on seeds | 5/5 | 5/5 |
| Color change (skill must stay off) | 5/5 | 5/5 |

The percentages come from the generated report, [`evals/skillevaluator/tier3-benchmark-2026-12-10.md`](https://github.com/agdal1125/unblur/blob/main/evals/skillevaluator/tier3-benchmark-2026-12-10.md). The counts come from [`evals/skillevaluator/tally.py`](https://github.com/agdal1125/unblur/blob/main/evals/skillevaluator/tally.py), which reads the `reward.json` and the transcript of every attempt. The unscored baseline attempt has a goal score, so the goal counts cover all 30 baseline attempts.

### The Korean glossary request did not load the skill

In the Korean image-generation case, the agent loaded the `glossary` skill in 1 of 5 attempts. In the other 4 attempts it wrote the glossary without the skill and still met the goal. Those 4 attempts are the main reason Discoverability is 82.3%. The two English glossary cases loaded the skill in 10 of 10 attempts.

The description of the `glossary` skill lists only English trigger phrases. That is the likely cause, and it has not been tested.

### Static checks (Tier 1)

The same workflow ran `skillevaluator validate . --tiers 1` on the whole plugin. Of 41 checks, 36 passed, 1 failed, and 4 were incomplete.

- **The failed check** is the security scan of the plugin. The scanner, SkillSpector, cannot verify what a `command` hook does with its input, and it reports that for `adapters/claude/hooks/claude-hooks.json`. It also cannot resolve a command string that `scripts/validate.mjs` builds at run time.
- **The 4 incomplete checks** are the security scans of the four skills. SkillSpector could not resolve some file references in each `SKILL.md`, and it counts such a scan as incomplete.
- **Quality scores** are 88.5 for `unblur`, 87.2 for `unblur-help`, 86.0 for `unblur-quiz`, and 84.5 for `glossary`. Each is a grade B.

Tier 2, the check for duplicated content, did not run. It needs an embeddings API, and Anthropic does not offer one.

### How to read it

With the whole plugin loaded, the agent met the goal in 30 of 30 attempts, and every attempt passed the runtime security check. That agrees with the 1.3.1 run of the skill alone.

The run supports no claim about lift. The baseline is incomplete, and the baseline also moves between runs. "Go deeper on delta time" met the goal in 3 of 5 baseline attempts on 2026-12-08 and in 0 of 5 on 2026-12-10. The case, the agent model, and the judge model were the same. The SkillEvaluator version and the environment were not.

### Run it again

The workflow needs the `ANTHROPIC_API_KEY` repository secret. Start **SkillEvaluator (all tiers)** from the Actions tab, then download the artifact. The run takes about 20 minutes. To run Tier 3 on your own machine, you need Docker:

```bash
skillevaluator tier3 evaluate-plugin . -a claude-code --env-mode docker --plugin-load auto \
  --model claude-opus-5-5 --n-attempts 5 --results-dir ../unblur-t3-results
python3 evals/skillevaluator/tally.py ../unblur-t3-results/unblur/<run ID>
```

The logs and the full output of the 2026-12-10 run are in [`evals/skillevaluator/runs/`](https://github.com/agdal1125/unblur/tree/main/evals/skillevaluator/runs).

## Limits

- **Small samples.** 12 runs per side for the rule and 6 cases for the skill. SkillEvaluator marks a dataset under 10 cases as provisional.
- **One model, one agent.** Everything ran on Claude Code with Claude Opus 5.5. The rule also ships for Antigravity, Gemini CLI, and Cursor, and those were not measured.
- **Text matches.** "Named the real term" is a pattern match against a list of accepted terms. It shows that a name was printed. It does not show that the name was the best one, or that the reader learned it.
- **Short tasks.** Each task is one small file and one request. Long sessions, where the rule has to stay quiet most of the time, were not measured.
- **An LLM judge.** SkillEvaluator's goal scores come from a model, so they vary between runs. One malformed judge reply left the whole-plugin run without a verdict.
- **No lift for the whole plugin.** The 1.4.0 run is incomplete, so the only lift number is the one for the skill alone.
