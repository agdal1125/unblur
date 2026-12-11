# 핸드오프: unblur 플러그인 Tier 3 실측 (SkillEvaluator 1.4.0)

> **상태 (2026-12-10):** 이 실측은 GitHub Actions(`.github/workflows/skillevaluator.yml`)에서 한 번 돌렸습니다. 실행 60회는 끝났지만 끈 쪽 1회를 판정 모델이 채점하지 못해 PASS/FAIL 판정은 나오지 않았습니다. 결과물은 `runs/`에 있고, README 4종과 `docs/evaluation.md`에 반영했습니다. 판정을 얻으려면 같은 워크플로를 다시 실행해야 합니다.

이 문서는 unblur 플러그인 전체를 NVIDIA SkillEvaluator 1.4.0의 Tier 3로 실측하는 절차입니다. 사람이 그대로 따라 해도 되고, 이 PC의 Claude Code에 문서를 주고 맡겨도 됩니다.

## 목표

- unblur 플러그인 번들(훅, 상시 규칙, 스킬 4개)을 켠 쪽과 끈 쪽으로 나눠 실행합니다. 과제 6개를 쪽마다 5회씩, 모두 60회입니다.
- 실행 로그와 보고서를 `eval/skillevaluator-1.4.0` 브랜치에 올립니다.
- 회사 PC의 Claude Code 세션이 그 결과로 README 4종과 `docs/evaluation.md`를 고칩니다.

끝난 상태는 다음과 같습니다. 로그 끝에 `Tier 3 Evaluation: PASS` 또는 `FAIL`이 찍히고, 로그와 결과 폴더가 브랜치에 푸시되어 있습니다.

## 회사 PC에서 돌리지 못한 이유

- SkillEvaluator 1.4.0은 Windows 네이티브 로컬 모드를 지원하지 않습니다. 실제 오류는 `Native Windows local mode is unsupported ... Use WSL2 for Linux local mode or --env-mode docker.`였습니다.
- 회사 PC에는 Docker가 없습니다.
- WSL Ubuntu에는 bubblewrap과 python3-venv가 없고, 설치하려면 sudo 비밀번호가 필요합니다.

## 이미 끝난 것

다시 할 필요가 없습니다.

- Tier 1 정적 검사: 41개 중 31개 통과, 실패 1건, 미완료 9건입니다. 실패는 command 훅을 정적으로 검증할 수 없다는 정책 판정입니다. 스킬 4개의 품질 점수는 모두 B입니다.
- 상시 동작 하네스 30회: 결과는 `evals/always-on/results/2026-12-10.json`에 있습니다.

## 준비물

| 항목 | 조건 |
|---|---|
| OS | macOS, Linux, 또는 Windows와 Docker Desktop. Windows는 Docker 모드만 됩니다. |
| Docker | 권장합니다. Docker Compose v2도 함께 있어야 합니다. Docker 모드에서는 Claude Code가 플러그인을 직접 로딩해서 훅까지 실행됩니다. |
| Python | 3.12 이상, 3.15 미만 |
| Git | 브랜치를 받고 결과를 올릴 때 씁니다. |
| Anthropic API 키 | 사람이 직접 설정합니다. 문서, 로그, 커밋에 넣지 않습니다. |
| 비용 | 에이전트 실행 약 $7에 판정 모델 비용이 더해집니다. |
| Docker 없이 돌릴 때 | Linux는 `bubblewrap`과 Claude Code CLI가 필요합니다. macOS는 기본 격리(seatbelt)를 씁니다. 이 방식은 훅을 실행하지 않습니다. |

## 1. 코드 받기

```bash
git clone https://github.com/agdal1125/unblur.git ~/unblur
cd ~/unblur
git checkout eval/skillevaluator-1.4.0
git log -1 --format=%H
```

마지막 줄의 커밋 해시가 평가 대상입니다.

## 2. SkillEvaluator 1.4.0 설치

PyPI 최신은 1.3.1이라서 GitHub 릴리스의 휠을 받습니다. 해시가 맞지 않으면 설치하지 않고 멈춥니다.

```bash
mkdir -p ~/se-1.4.0 && cd ~/se-1.4.0
curl -fLO https://github.com/NVIDIA/SkillEvaluator/releases/download/v1.4.0/skillevaluator-1.4.0-py3-none-any.whl
echo "52b62acc511bd982659f84677392338ef0b05f7092f5dfc3310e90ac07e9f23d  skillevaluator-1.4.0-py3-none-any.whl" | shasum -a 256 -c -
python3 -m venv venv
./venv/bin/pip install "./skillevaluator-1.4.0-py3-none-any.whl[tier3]"
./venv/bin/skillevaluator --version
```

- Linux에 `shasum`이 없으면 `sha256sum -c -`를 씁니다. 출력이 `OK`여야 합니다.
- Windows PowerShell에서는 `Get-FileHash .\skillevaluator-1.4.0-py3-none-any.whl`로 해시를 확인합니다. 실행 파일 경로는 `.\venv\Scripts\skillevaluator.exe`입니다.

## 3. 키 설정과 사전 점검

키는 셸 기록에 남지 않게 `read -rs`로 입력합니다. 붙여 넣고 Enter를 누르면 됩니다.

```bash
read -rs ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY
export SKILL_EVAL_LLM_PROVIDER=anthropic SKILL_EVAL_LLM_MODEL=claude-opus-5-5
SE=~/se-1.4.0/venv/bin/skillevaluator
$SE doctor --env-mode docker -a claude-code
```

Docker 없이 돌릴 때는 `--env-mode local`로 점검합니다. doctor가 실패 항목을 보이면 거기서 멈추고 먼저 해결합니다.

## 4. 실행

3단계와 같은 터미널에서 실행합니다. 결과 폴더는 레포 밖에 둡니다.

Docker가 있을 때 (권장):

```bash
cd ~/unblur
$SE tier3 evaluate-plugin . -a claude-code --env-mode docker --plugin-load auto \
  --model claude-opus-5-5 --n-attempts 5 \
  --evaluated-source-repository agdal1125/unblur \
  --evaluated-source-revision "$(git rev-parse HEAD)" \
  --results-dir ~/unblur-t3-results --progress plain 2>&1 | tee ~/unblur-t3.log
```

Docker가 없을 때는 위 명령에서 두 옵션만 바꿉니다. `--env-mode local --plugin-load wrapper`입니다.

실행은 수십 분 걸립니다. 터미널을 닫지 않습니다.

## 5. 결과 확인

- 로그 앞부분의 `Bundle loading` 줄을 봅니다. `claude-code: native`이면 훅까지 실린 것입니다. `wrapper`이면 그 이유가 같은 곳에 적혀 있습니다.
- 로그 끝에 `Tier 3 Evaluation: PASS` 또는 `FAIL`과 Findings 상자가 나오면 끝입니다.
- `UNKNOWN`이 나오면 실행 자체가 실패한 것입니다. 6단계로 가지 말고 Findings 내용을 회사 PC 세션에 그대로 전달합니다.

## 6. 결과 올리기

```bash
cd ~/unblur
D=evals/skillevaluator/runs/tier3-$(date +%F)
mkdir -p "$D"
cp ~/unblur-t3.log "$D/t3.log"
cp -R ~/unblur-t3-results "$D/results"
du -sh "$D"
grep -rl "sk-ant-" "$D"
```

- `du` 결과가 20MB를 넘으면 `results` 폴더를 지우고, 그 안의 `*.json`, `*.html`, `*.md` 파일만 같은 구조로 다시 복사합니다.
- `grep`은 아무것도 출력하지 않아야 합니다. 파일 이름이 나오면 커밋하지 말고 그 파일을 지운 뒤 다시 확인합니다.

확인이 끝나면 커밋하고 푸시합니다.

```bash
git add "$D"
git -c user.name="NG(엔지)" -c user.email="agdal1125@gmail.com" commit -m "eval: SkillEvaluator 1.4.0 Tier 3 run on the unblur plugin bundle"
git push origin eval/skillevaluator-1.4.0
```

## 7. 회사 PC 세션에 알리기

회사 PC의 Claude Code 세션에 "Tier 3 결과 푸시했어"라고 보냅니다. 그 세션이 브랜치를 받아 다음을 고칩니다.

- `README.md`와 번역본 3종의 측정 섹션
- `docs/evaluation.md`
- `evals/skillevaluator/`의 벤치마크 기록

이 핸드오프 문서는 main에 합치기 전에 지웁니다.

## 비교 기준

이전 측정은 SkillEvaluator 1.3.1의 `tier3 evaluate`로 unblur 스킬 하나만 잰 결과입니다. 이번 측정은 플러그인 전체가 대상이라 수치를 그대로 비교할 수는 없습니다.

| 항목 | 스킬 없음 | 스킬 있음 |
|---|---|---|
| 판정 | 해당 없음 | PASS |
| 목표 달성 | 25/30 | 30/30 |
| Skill Lift | 해당 없음 | +3.1점 (95% 구간 +0.0 ~ +6.8) |
| 전체 토큰 | 2.32M | 3.42M (+47%) |

## Claude Code에 맡길 때

1. 터미널에서 3단계의 키 설정 두 줄을 먼저 실행합니다.
2. 같은 터미널에서 `claude`를 실행합니다. 그래야 에이전트가 키를 물려받습니다.
3. 다음과 같이 요청합니다.

> `evals/skillevaluator/HANDOFF-tier3.md` 문서대로 unblur Tier 3 실측을 해줘. API 키는 이미 환경변수로 설정했어.

에이전트는 키를 입력하거나 출력하지 않습니다. 6단계의 `grep` 확인을 건너뛰지 않습니다. 푸시 전에는 사람에게 확인을 받습니다.
