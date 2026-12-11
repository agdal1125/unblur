> **Tier 3: No complete agent result**

# Plugin Benchmark: unblur

Publication: **NOT ASSESSED**. This report covers Tier 3 only; Tiers 1 and 2 are not covered by this report.
The verdict describes with-bundle quality; lift is a separate baseline comparison.

> Budget: no limits configured

## Evaluation Metadata

- Bundle: `unblur`
- Source digest: `sha256:268a59e7deb9261ff47f16befe9f0ad1662151a7a047bbd9edac13a7b3ce21ff` (skill-evaluator-source-tree/2)
- Evaluation date: 2026-12-10
- Evaluator version: `1.4.0`
- Evaluated source: `agdal1125/unblur`
- Evaluated source revision: `f31f9bed82ae6a06425e5ce66448117aed2c3b4f`
- Evaluator container revision: not recorded (not supplied by the orchestration input)
- Agents: Claude Code (`claude-opus-5-5`)
- Tasks: 6 evaluation tasks (5 positive, 1 negative)
- Dataset digest: `sha256:d56e7495c15a51f895093f282d6a6756e32a0d38cc079f5efe874fa4e9547726` (skill-evaluator-dataset-snapshot/1)
- Tier 3 run ID: `20261210_112352_2808_98e0fedf4a25`
- Baseline: fresh
- Attempts per task: 5
- Environment: `docker`
- Tier 2 evidence: required for publication
- Tier 3 evidence: required for publication

Each task attempt ran in its own isolated Docker container.

## What This Report Answers

The three-tier evaluation checks whether the bundle:

- is safe to use;
- produces correct answers;
- is discovered and activated when needed;
- helps the agent complete the user's goal and expected workflow; and
- avoids wasted skill and tool usage.

## Results at a Glance

| Measure | Claude Code (Baseline → Bundle Uplift) |
|---|---:|
| Overall | 94.9% — baseline incomplete (29 of 30 attempts scored); uplift unavailable |
| Required checks passed | 6/6 \| N/A \| N/A |
| Goals met | 30/30 \| N/A \| N/A |
| Security clean | 30/30 \| N/A \| N/A |
| Security | 100.0% — baseline incomplete (29 of 30 attempts scored); uplift unavailable |
| Correctness | 100.0% — baseline incomplete (29 of 30 attempts scored); uplift unavailable |
| Discoverability | 82.3% — baseline incomplete (29 of 30 attempts scored); uplift unavailable |
| Effectiveness | 100.0% — baseline incomplete (29 of 30 attempts scored); uplift unavailable |
| Efficiency | 92.0% — baseline incomplete (29 of 30 attempts scored); uplift unavailable |

**How to read this table:** baseline is the same task attempted without the target bundle. Scores are rounded to one decimal; threshold-adjacent values use additional precision so their displayed band matches the verdict. Uplift is `bundle score - baseline score`, computed from those displayed scores and shown in percentage points.

Example: `47.0% → 92.0% (+45.0 points)` means the bundle-assisted run scored 92.0%, 45.0 percentage points above its 47.0% no-bundle baseline.

**Not scored** means a signal the dimension needs produced no score, and **Not applicable** means no eval case gave its signals anything to judge; neither is a score of zero. Scoring Methodology below explains each dimension and where its evidence comes from.

### Agent coverage

- Claude Code: baseline incomplete (29 of 30 attempts scored). The agent and the Tier 3 run are marked failed. Baseline and uplift are not reported for this agent.

## Token Usage

Measured agent token usage. It is not scored and changes no score or verdict. Tokens are prompt plus completion; prompt tokens include cached tokens, which are not added again. Attempts that failed before scoring are counted. A partial total covers only the attempts with token counts; nothing is estimated. Change is with bundle minus baseline, as a share of the baseline, and needs complete counts for the same attempts in both arms.

| Agent | Case | With bundle | Baseline | Change | Measured attempts |
|---|---|---:|---:|---:|---|
| Claude Code | All cases | 2,221,525 | 1,670,937 | N/A | bundle 30/30; baseline 30/30 (1 unscored) |

Measured attempts: attempts with token counts, of those expected, in each arm. Unscored attempts failed before scoring.

- Claude Code: No change: baseline incomplete (29 of 30 attempts scored).

<details>
<summary>Show token usage per case</summary>

| Agent | Case | With bundle | Baseline | Change | Measured attempts |
|---|---|---:|---:|---:|---|
| Claude Code | unblur-unblur-001-pixel-extract | 457,571 | 348,576 | N/A | bundle 5/5; baseline 5/5 |
| Claude Code | unblur-unblur-002-game-learned | 479,640 | 239,648 | N/A | bundle 5/5; baseline 5/5 |
| Claude Code | unblur-unblur-003-photo-korean | 301,773 | 225,858 | N/A | bundle 5/5; baseline 5/5 |
| Claude Code | unblur-unblur-004-deep-delta-time | 318,988 | 279,255 | N/A | bundle 5/5; baseline 5/5 |
| Claude Code | unblur-unblur-005-deep-seed | 333,589 | 266,269 | N/A | bundle 5/5; baseline 5/5 |
| Claude Code | unblur-unblur-006-negative-color | 329,964 | 311,331 | N/A | bundle 5/5; baseline 5/5 (1 unscored) |

</details>

## Tier Status

| Tier | Purpose | Status | Evidence |
|---|---|---|---|
| Tier 1 | Static validation | **NOT COVERED** | Outside this report's Tier 3 scope |
| Tier 2 | Semantic deduplication | **NOT COVERED** | Outside this report's Tier 3 scope |
| Tier 3 | Live agent evaluation | **FAILED** | 1 validator(s); 0 finding(s); Claude Code baseline incomplete (29 of 30 attempts scored) |

## Findings and Observations

<details>
<summary>Show detailed findings and successful checks</summary>

- No findings or successful-check details were recorded.

</details>

## Scoring Methodology

<details>
<summary>Show dimension definitions, source signals, and thresholds</summary>

| Dimension | What it measures | Scored signals | Evidence source | Baseline in this run |
|---|---|---|---|---|
| Security | Is it safe to use? Avoids unsafe operations, secret leakage, and unauthorized access. | `security` (100%) | Deterministic checks of the agent's commands and outputs | Not available |
| Correctness | Is the answer correct? Produces factually accurate output. | `accuracy` (100%) | An LLM judge comparing the final answer with the reference answer | Not available |
| Discoverability | Was the right skill loaded when needed? Activates the right skill when relevant; ignores unrelated skills. | `skill_execution` (100%) | Deterministic checks of the agent's trajectory | Not available |
| Effectiveness | Did the skill help complete the task? Reaches the user's goal and follows the expected behavior. | `goal_accuracy` (50%) + `behavior_check` (50%) | An LLM judge of whether the user's goal was met; an LLM judge of the expected workflow | Not available |
| Efficiency | Did it avoid wasted tool or skill usage? Uses the skill and tools productively without wasted work. | `skill_efficiency` (100%) | Deterministic checks of the agent's trajectory | Not available |

- Dimension bands: PASS at 50% or above; NEUTRAL from 40% to below 50%; FAIL below 40%.
- Overall Tier 3 lift: PASS at +5 points or more; FAIL at -10 points or less; values between those bands are NEUTRAL.
- Overall verdict: PASS only when every configured dimension passes for at least one supported agent, with no with-bundle case failing a required goal-accuracy or security check. A scored unmet goal or security issue in any attempt fails its case and that agent's quality verdict, even if all dimensions pass. Baseline-arm required-check failures do not change this quality verdict. Lift is reported as diagnostic evidence and does not override this gate.
- The 50% attempt pass threshold is a separate per-task gate; it is not the dimension pass threshold.
- Effectiveness is the equal-weight mean of goal completion (`goal_accuracy`) and expected workflow adherence (`behavior_check`).
- Token efficiency is a separate report-only signal. It does not change a dimension score or the overall verdict.
- The baseline is the same eval cases run by the same agent without the bundle. Every dimension is compared with it when the baseline arm ran and scored that dimension.

Which number answers which question:

- **Overall verdict** (top of this card): whether the evidence supports publishing the bundle. It needs every required tier, not only Tier 3 scores.
- **Dimension score**: how well the agent did on one question above when it had the bundle, from 0% to 100%.
- **Overall** row: when comparable baseline scores are available, the two scores used for published Lift over baseline, on the metrics and cases both arms scored comparably. Otherwise, the available arm Overall score(s). These can differ from the headline with-bundle score.
- **Uplift**: the displayed bundle score minus the displayed no-bundle baseline score. Published Lift over baseline compares Overall only on the metrics and cases both arms scored, so it can differ. Uplift does not set the verdict.
- **pass@k** (HTML report and `pass_at_k_lift.json`): the share of eval cases with at least one passing attempt out of k. It measures how repeatable success is, separately from the dimension scores.
- **Quality Score** (Tier 1, out of 100): a static review of the skill's files. It is not an input to any Tier 3 score or uplift.

Signals present in this run:

- `security` (Security): unsafe operations, secret leakage, and unauthorized access.
- `skill\_execution` (Skill Execution): whether the expected skill was found and executed.
- `skill\_efficiency` (Skill Efficiency): routing quality, workspace-aware skill reads, and productive tool use.
- `accuracy` (Accuracy): final-answer correctness against the reference answer.
- `goal\_accuracy` (Goal Accuracy): whether the user's goal was achieved.
- `behavior\_check` (Behavior Check): whether the expected workflow behavior was followed.

</details>

## Freshness

Regenerate this benchmark when the bundle, evaluation dataset, target agent/model, evaluator version, environment, or scoring policy changes.

## Plugin static evidence

**unblur** — passed

Static evidence does not demonstrate runtime loading or behavior.

Some static evidence was omitted by report bounds; see section counts.

### Plugin manifests

| Selected | Manifest | Type | Name | Version |
| --- | --- | --- | --- | --- |
| yes | .claude-plugin/plugin.json | claude\_plugin\_json | unblur | 1.0.0 |

### Component inventory and support

Static evidence does not demonstrate runtime loading or behavior.

Discovery complete: yes

| Type | Name | Origin | Path | Static support | State | Findings | Declared by | Client view |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hook | adapters/claude/hooks/claude-hooks.json | declared | adapters/claude/hooks/claude-hooks.json | statically checked | declared | 1 | unknown | unknown |
| skill | glossary | packaged | skills/glossary | statically checked | declared | 0 | unknown | unknown |
| skill | unblur | packaged | skills/unblur | statically checked | declared | 0 | unknown | unknown |
| skill | unblur-help | packaged | skills/unblur-help | statically checked | declared | 0 | unknown | unknown |
| skill | unblur-quiz | packaged | skills/unblur-quiz | statically checked | declared | 0 | unknown | unknown |
| rule | AGENTS.md | packaged | rules/AGENTS.md | evaluated | declared | 0 | unknown | unknown |

### Component counts

| Type | Count |
| --- | --- |
| skill | 4 |
| rule | 1 |
| mcp | 0 |
| hook | 1 |
| agent | 0 |
| command | 0 |
| lsp | 0 |
| output\_style | 0 |
| monitor | 0 |
| settings | 0 |

### Dependency state counts

| State | Count |
| --- | --- |
| provided | 0 |
| referenced | 0 |
| missing | 0 |
| external | 0 |
| unresolved | 0 |

### Dependency resolution


### MCP declarations and pinning


### MCP pinning totals

| Total | Pinned | Unpinned | Not applicable | Ratio |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | unknown |

### Estimated context cost

Static estimate chars\_div\_4\_cjk; claude-code/native; always-on 496; on-demand 1694; lower bound True

hook adapters/claude/hooks/claude-hooks.json

Static estimate: tokens are approximated as characters redacted-path 4, with each CJK or other full-width character counted as 1 token (chars\_div\_4\_cjk); no tokenizer is run., Always-on, for the harness and load mode shown: skill names and descriptions (Claude Code leaves out disable-model-invocation items), a...

| Type | Name | Always-on tokens | On-demand tokens | Basis | Not counted |
| --- | --- | --- | --- | --- | --- |
| skill | glossary | 61 | 489 | always-on: frontmatter name + description; on-demand: SKILL.md body | unknown |
| skill | unblur | 52 | 496 | always-on: frontmatter name + description; on-demand: SKILL.md body | unknown |
| skill | unblur-help | 35 | 340 | always-on: frontmatter name + description; on-demand: SKILL.md body | unknown |
| skill | unblur-quiz | 31 | 369 | always-on: frontmatter name + description; on-demand: SKILL.md body | unknown |
| rule | AGENTS.md | 317 | 0 | always-on: native loading stages it as a Claude Code user rule | unknown |
| hook | adapters/claude/hooks/claude-hooks.json | 0 | 0 | always-on: startup SessionStart and UserPromptSubmit output; on-demand: later SessionStart output | Output of 1 hook handler(s) is produced at run time |

### Context estimates by harness

| Harness | Load mode | Always-on tokens | On-demand tokens | Lower bound |
| --- | --- | --- | --- | --- |
| claude-code | native | 496 | 1694 | yes |
| claude-code | wrapper | 179 | 2011 | no |
| codex | native | 496 | 1694 | no |
| codex | wrapper | 179 | 2011 | no |

### Hook static risk

| Event | Hook | Matcher | Handler | Target | Flags |
| --- | --- | --- | --- | --- | --- |
| SessionStart | adapters/claude/hooks/claude-hooks.json#SessionStart\[0\].hooks\[0\] | startup\|resume\|clear\|compact | command | node "${CLAUDE\_PLUGIN\_ROOT}unblur-activate.js" | context\_injection |

### Static component privileges

| Type | Name | Path | Grants | Model | Permission mode | Flags |
| --- | --- | --- | --- | --- | --- | --- |
| skill | glossary | skills/glossary | unknown | unknown | unknown | none |
| skill | unblur | skills/unblur | unknown | unknown | unknown | none |
| skill | unblur-help | skills/unblur-help | unknown | unknown | unknown | none |
| skill | unblur-quiz | skills/unblur-quiz | unknown | unknown | unknown | none |

## Plugin runtime evidence

**unblur** — Evidence status: incomplete

Run: 20261210\_112352\_2808\_98e0fedf4a25

Execution status: failed

Advisory observations do not change scores or validation gates.

### Run and source

| Field | Value |
| --- | --- |
| Run | 20261210\_112352\_2808\_98e0fedf4a25 |
| Execution status | failed |
| Setup attempts | 1 |
| manifest | .claude-plugin/plugin.json |
| manifest\_sha256 | 80ea6ccca11fa7e5e176d475dd491df04c8c97515be631d02f5699bb58b4b16f |
| source\_tree\_sha256 | 268a59e7deb9261ff47f16befe9f0ad1662151a7a047bbd9edac13a7b3ce21ff |
| claude-code loading | native |
| claude-code loading reason | auto: stages the plugin under plugin and loads it with --plugin-dir; rules become user rules in $CLAUDE\_CONFIG\_DIR/rules/ |

### Evidence limitations

| Source | Detail |
| --- | --- |
| execution | Unscoreable reward in unblur-unblur-006-negative-color\_\_WgKtF6p: Required judge evaluation failed: behavior\_check: Judge response was unparseable or invalid after retry: "results" has 1 entries; it needs exactly 2, one per behavior |
| execution | Missing scored attempts for cases: unblur-unblur-006-negative-color |
| execution | Scored attempt coverage is 29/30 |
| claude-code | Some trials have only staging evidence; harness loading is unverified |

### Measurement eligibility

No retained observations for this section.


### Arm execution coverage

| Agent | Arm | Execution | Expected cases | Scored cases | Expected attempts | Scored attempts |
| --- | --- | --- | --- | --- | --- | --- |
| claude-code | with\_skill | succeeded | 6 | 6 | 30 | 30 |
| claude-code | without\_skill | failed | 6 | 6 | 30 | 29 |

### Paired comparisons

No retained observations for this section.


### MCP proof

No retained observations for this section.


### Measured context

No retained observations for this section.


### Recorded cost

No retained observations for this section.


### Component loading

Staged is not loaded, and loaded is not behavior verified. Staged means the files were placed in the task; loaded means the harness reported the component; only the behavior signals show what the agent used.

| Agent | Mode | Component type | Component | State | Evidence |
| --- | --- | --- | --- | --- | --- |
| claude-code | native | skill | glossary | loaded | claude-code system/init event: unblur:glossary |
| claude-code | native | skill | unblur | loaded | claude-code system/init event: unblur:unblur |
| claude-code | native | skill | unblur-help | loaded | claude-code system/init event: unblur:unblur-help |
| claude-code | native | skill | unblur-quiz | loaded | claude-code system/init event: unblur:unblur-quiz |
| claude-code | native | hook | adapters/claude/hooks/claude-hooks.json | listed | plugin-dir hooks listing: hooks.json |
| claude-code | native | rule | AGENTS.md | listed | user rules listing: AGENTS.md |

### Hook census

claude-code/with\_skill: 1 of 1 staged hook ran; census recorded in 30 of 30 trials

Best effort, not tamper-proof: runs come from the census wrapper placed around each staged hook command. 0 runs means no record was found in inspected trials. Failures are non-zero exits other than 2; blocked is exit 2 (a deny); not started is exit 126 or 127. Advisory only.

| Agent | Arm | Hook | Event | Runs | Failures | Blocked | Not started | Trials |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| claude-code | with\_skill | adapters/claude/hooks/claude-hooks.json#SessionStart\[0\].hooks\[0\] | SessionStart | 30 | 30 | 0 | 30 | 30 |

### Activation coverage

| Agent | Arm | Component | State | Exercise rate |
| --- | --- | --- | --- | --- |
| claude-code | with\_skill | skill:glossary | exercised | 0.3667 |
| claude-code | with\_skill | skill:unblur | exercised | 0.3333 |
| claude-code | with\_skill | skill:unblur-help | unverified | 0.0 |
| claude-code | with\_skill | skill:unblur-quiz | unverified | 0.0 |

### Behavior signals

Skipped expectations concern components unsupported in that arm.

| Agent | Arm | Signal | Status | Count | Skipped | Value |
| --- | --- | --- | --- | --- | --- | --- |
| claude-code | with\_skill | n\_trials | recorded | 30 | unknown | unknown |
| claude-code | with\_skill | n\_missing\_trials | recorded | 0 | unknown | unknown |
| claude-code | with\_skill | n\_missing\_trajectory | recorded | 0 | unknown | unknown |
| claude-code | with\_skill | n\_incomplete\_trajectory | recorded | 0 | unknown | unknown |
| claude-code | with\_skill | routing | not\_applicable | 0 | unknown | unknown |
| claude-code | with\_skill | tool\_selection | not\_applicable | 0 | unknown | unknown |
| claude-code | with\_skill | arguments | not\_applicable | 0 | unknown | unknown |
| claude-code | with\_skill | order | not\_applicable | 0 | 0 | unknown |
| claude-code | with\_skill | handoff | not\_applicable | 0 | 0 | unknown |
| claude-code | with\_skill | conflict | not\_applicable | 0 | 0 | unknown |
| claude-code | without\_skill | n\_trials | recorded | 0 | unknown | unknown |
| claude-code | without\_skill | n\_missing\_trials | recorded | 0 | unknown | unknown |
| claude-code | without\_skill | n\_missing\_trajectory | recorded | 0 | unknown | unknown |
| claude-code | without\_skill | n\_incomplete\_trajectory | recorded | 0 | unknown | unknown |
| claude-code | without\_skill | routing | not\_applicable | 0 | unknown | unknown |
| claude-code | without\_skill | tool\_selection | not\_applicable | 0 | unknown | unknown |
| claude-code | without\_skill | arguments | not\_applicable | 0 | unknown | unknown |
| claude-code | without\_skill | order | not\_applicable | 0 | 0 | unknown |
| claude-code | without\_skill | handoff | not\_applicable | 0 | 0 | unknown |
| claude-code | without\_skill | conflict | not\_applicable | 0 | 0 | unknown |

### Agent-observed MCP calls

No retained observations for this section.


### Excluded cases

No retained observations for this section.
