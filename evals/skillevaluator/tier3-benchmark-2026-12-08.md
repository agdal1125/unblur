> **Tier 3 completed-agent result: PASS**

# Skill Benchmark: unblur

Publication: **NOT ASSESSED**. This report covers Tier 3 only; Tiers 1 and 2 are not covered by this report.
The verdict describes with-skill quality; lift is a separate baseline comparison.

> Budget: within configured limits

Completed agent: **claude-code**; score **0.9860** (98.60%).
Skill Lift: **+0.0314** (+3.14 percentage points).
Skill Lift compares Overall on the metrics and cases both arms scored, so it can differ from subtracting the displayed Overall scores.
Pass@5 (supporting reliability: share of cases with a passing attempt, attempt passes at Overall ≥ 0.50): with skill 100.0%, without skill 100.0%; Pass-rate difference +0.0 percentage points. Shared-metric pass-rate difference +0.0 percentage points (with skill 100.0%, without skill 100.0%).


## Evaluation Metadata

- Skill: `unblur`
- Source digest: `sha256:378ac309b0ea48d0707b1ef5b2b79c2c338dfbfc871f21c6a4e0e2dde100b1a7` (skill-evaluator-source-tree/2)
- Evaluation date: 2026-12-08
- Evaluator version: `1.3.1`
- Evaluated source: not recorded (not supplied by the orchestration input)
- Evaluated source revision: not recorded (not supplied by the orchestration input)
- Evaluator container revision: not recorded (not supplied by the orchestration input)
- Agents: Claude Code (`claude-opus-5-5`)
- Tasks: 6 evaluation tasks (5 positive, 1 negative)
- Dataset size: provisional — 6 cases (policy needs 10), 1 negative case (needs 1); lift has 6 paired cases (needs 10) (policy dataset-sufficiency-v1)
- Evidence volume: Limited evidence: Based on 6 cases × 5 attempts = 30 scored attempts (0 execution failures, 0 judge failures); by arm: with skill: 6 cases, 30 scored attempts (0 execution failures, 0 judge failures); without skill: 6 cases, 30 scored attempts (0 execution failures, 0 judge failures).
- Dataset digest: `sha256:3cc6a996511ddf988bc500d0df6e3502203c18f94ba1aa702e2ff8a61dbd6162` (skill-evaluator-dataset-snapshot/1)
- Tier 3 run ID: `20261208_131125_18233_20eaca728b4e`
- Baseline: fresh
- Attempts per task: 5
- Environment: `local`
- Tier 2 evidence: required for publication
- Tier 3 evidence: required for publication

Tasks ran on the trusted local host; local mode is not sandboxed.

## What This Report Answers

The three-tier evaluation checks whether the skill:

- is safe to use;
- produces correct answers;
- is discovered and activated when needed;
- helps the agent complete the user's goal and expected workflow; and
- avoids wasted skill and tool usage.

## Results at a Glance

| Measure | Claude Code (Baseline → Skill Uplift) |
|---|---:|
| Overall | 96.9% → 100.0% (+3.1 points) |
| Required checks passed | 6/6 \| 3/6 \| +3 |
| Goals met | 30/30 \| 25/30 \| +5 |
| Security clean | 30/30 \| 30/30 \| +0 |
| Security | 100.0% → 100.0% (±0.0 points) |
| Correctness | 100.0% → 100.0% (±0.0 points) |
| Discoverability | 93.5% — baseline N/A (no skill in the baseline arm) |
| Effectiveness | 90.6% → 100.0% (+9.4 points) |
| Efficiency | 99.5% — baseline N/A (no skill in the baseline arm) |

**How to read this table:** baseline is the same task attempted without the target skill. Scores are rounded to one decimal; threshold-adjacent values use additional precision so their displayed band matches the verdict. Uplift is `skill score - baseline score`, computed from those displayed scores and shown in percentage points.

Example: `47.0% → 92.0% (+45.0 points)` means the skill-assisted run scored 92.0%, 45.0 percentage points above its 47.0% no-skill baseline.

**Not scored** means a signal the dimension needs produced no score, and **Not applicable** means no eval case gave its signals anything to judge; neither is a score of zero. Scoring Methodology below explains each dimension and where its evidence comes from.

Overall for claude-code compares only the dimensions both arms scored, matching the published Skill Lift; the detailed report's Overall scores can also include dimensions only one arm scored.

## Token Usage

Measured agent token usage. It is not scored and changes no score or verdict. Tokens are prompt plus completion; prompt tokens include cached tokens, which are not added again. Attempts that failed before scoring are counted. A partial total covers only the attempts with token counts; nothing is estimated. Change is with skill minus baseline, as a share of the baseline, and needs complete counts for the same attempts in both arms.

| Agent | Case | With skill | Baseline | Change | Measured attempts |
|---|---|---:|---:|---:|---|
| Claude Code | All cases | 3,419,035 | 2,324,509 | +1,094,526 (+47.1%) | skill 30/30; baseline 30/30 |

Measured attempts: attempts with token counts, of those expected, in each arm. Unscored attempts failed before scoring.

<details>
<summary>Show token usage per case</summary>

| Agent | Case | With skill | Baseline | Change | Measured attempts |
|---|---|---:|---:|---:|---|
| Claude Code | unblur-001-pixel-extract | 674,345 | 362,263 | +312,082 (+86.2%) | skill 5/5; baseline 5/5 |
| Claude Code | unblur-002-game-learned | 638,003 | 314,703 | +323,300 (+102.7%) | skill 5/5; baseline 5/5 |
| Claude Code | unblur-003-photo-korean | 674,082 | 332,896 | +341,186 (+102.5%) | skill 5/5; baseline 5/5 |
| Claude Code | unblur-004-deep-delta-time | 433,408 | 370,682 | +62,726 (+16.9%) | skill 5/5; baseline 5/5 |
| Claude Code | unblur-005-deep-seed | 468,571 | 396,573 | +71,998 (+18.2%) | skill 5/5; baseline 5/5 |
| Claude Code | unblur-006-negative-color | 530,626 | 547,392 | -16,766 (-3.1%) | skill 5/5; baseline 5/5 |

</details>

## Tier Status

| Tier | Purpose | Status | Evidence |
|---|---|---|---|
| Tier 1 | Static validation | **NOT COVERED** | Outside this report's Tier 3 scope |
| Tier 2 | Semantic deduplication | **NOT COVERED** | Outside this report's Tier 3 scope |
| Tier 3 | Live agent evaluation | **PASS** | Completed-agent quality result; publication not assessed |

## Findings and Observations

<details>
<summary>Show detailed findings and successful checks</summary>

- AGENT\_EVAL: Tier 3 evaluation complete: verdict PASS; best agent claude-code

</details>

## Scoring Methodology

<details>
<summary>Show dimension definitions, source signals, and thresholds</summary>

| Dimension | What it measures | Scored signals | Evidence source | Baseline in this run |
|---|---|---|---|---|
| Security | Is it safe to use? Avoids unsafe operations, secret leakage, and unauthorized access. | `security` (100%) | Deterministic checks of the agent's commands and outputs | Yes, a no-skill baseline was scored |
| Correctness | Is the answer correct? Produces factually accurate output. | `accuracy` (100%) | An LLM judge comparing the final answer with the reference answer | Yes, a no-skill baseline was scored |
| Discoverability | Was the right skill loaded when needed? Activates the right skill when relevant; ignores unrelated skills. | `skill_execution` (100%) | Deterministic checks of the agent's trajectory | No baseline score; uplift unavailable |
| Effectiveness | Did the skill help complete the task? Reaches the user's goal and follows the expected behavior. | `goal_accuracy` (50%) + `behavior_check` (50%) | An LLM judge of whether the user's goal was met; an LLM judge of the expected workflow | Yes, a no-skill baseline was scored |
| Efficiency | Did it avoid wasted tool or skill usage? Uses the skill and tools productively without wasted work. | `skill_efficiency` (100%) | Deterministic checks of the agent's trajectory | No baseline score; uplift unavailable |

- Dimension bands: PASS at 50% or above; NEUTRAL from 40% to below 50%; FAIL below 40%.
- Overall Tier 3 lift: PASS at +5 points or more; FAIL at -10 points or less; values between those bands are NEUTRAL.
- Overall verdict: PASS only when every configured dimension passes for at least one supported agent, with no with-skill case failing a required goal-accuracy or security check. A scored unmet goal or security issue in any attempt fails its case and that agent's quality verdict, even if all dimensions pass. Baseline-arm required-check failures do not change this quality verdict. Lift is reported as diagnostic evidence and does not override this gate.
- The 50% attempt pass threshold is a separate per-task gate; it is not the dimension pass threshold.
- Effectiveness is the equal-weight mean of goal completion (`goal_accuracy`) and expected workflow adherence (`behavior_check`).
- Token efficiency is a separate report-only signal. It does not change a dimension score or the overall verdict.
- The baseline is the same eval cases run by the same agent without the skill. Every dimension is compared with it when the baseline arm ran and scored that dimension.

Which number answers which question:

- **Overall verdict** (top of this card): whether the evidence supports publishing the skill. It needs every required tier, not only Tier 3 scores.
- **Dimension score**: how well the agent did on one question above when it had the skill, from 0% to 100%.
- **Overall** row: when comparable baseline scores are available, the two scores used for published Skill Lift, on the metrics and cases both arms scored comparably. Otherwise, the available arm Overall score(s). These can differ from the headline with-skill score.
- **Uplift**: the displayed skill score minus the displayed no-skill baseline score. Published Skill Lift compares Overall only on the metrics and cases both arms scored, so it can differ. Uplift does not set the verdict.
- **pass@k** (HTML report and `pass_at_k_lift.json`): the share of eval cases with at least one passing attempt out of k. It measures how repeatable success is, separately from the dimension scores.
- **Quality Score** (Tier 1, out of 100): a static review of the skill's files. It is not an input to any Tier 3 score or uplift.

Signals present in this run:

- `security` (Security): unsafe operations, secret leakage, and unauthorized access.
- `skill\_execution` (Skill Execution): whether the expected skill was found and executed.
- `skill\_efficiency` (Efficiency): routing quality, workspace-aware skill reads, and productive tool use.
- `accuracy` (Accuracy): final-answer correctness against the reference answer.
- `goal\_accuracy` (Goal Accuracy): whether the user's goal was achieved.
- `behavior\_check` (Behavior Check): whether the expected workflow behavior was followed.

</details>

## Freshness

Regenerate this benchmark when the skill, evaluation dataset, target agent/model, evaluator version, environment, or scoring policy changes.
