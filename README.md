<h1 align="center">unblur</h1>

<p align="center">
  <strong>두루뭉술한 요청을 또렷한 실력으로.</strong><br />
  AI가 코드를 고쳐 줄 때, 방금 만든 것의 <strong>진짜 이름</strong>도 함께 알려줍니다.
</p>

<p align="center">
  <strong>한국어</strong> ·
  <a href="./docs/README.en.md">English</a> ·
  <a href="./docs/README.ja.md">日本語</a> ·
  <a href="./docs/README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue.svg" />
  <img alt="Works With: Antigravity | Claude Code | Gemini CLI | Cursor" src="https://img.shields.io/badge/지원%20도구-Antigravity%20%7C%20Claude%20Code%20%7C%20Gemini%20CLI%20%7C%20Cursor-0ea5e9" />
  <img alt="Rule Overhead: <320 tokens" src="https://img.shields.io/badge/상시%20부담-%3C320%20토큰-22c55e" />
</p>

<p align="center">
  <img src="./assets/why-unblur.ko.webp" alt="카페에서 메뉴 이름을 모른 채 주문하는 상황과, AI 코딩에서 용어를 모른 채 결과만 받는 상황을 나란히 비교한 그림" width="820" />
</p>

---

## 어떤 문제를 푸나요?

요즘 AI는 눈치가 빠릅니다. 대충 말해도 알아서 고쳐 줍니다. 문제는 **고쳐 주기만 한다**는 점입니다.

<em>"절벽 끝에서 떨어질 때 점프가 자꾸 씹혀"</em>라고 하면 AI는 조용히 코드를 고칩니다. 그 기법이 <strong>코요테 타임(Coyote Time)</strong>이라는 사실은 알려주지 않습니다. 이름을 모르면 검색할 수 없고, 다음에도 똑같이 길게 설명해야 합니다.

`unblur`를 켜면 AI가 작업 앞뒤로 딱 몇 줄을 덧붙입니다.

- **작업 전:** 방금 말한 증상의 정식 용어를 알려줍니다.
- **작업 후:** 이 코드가 다음에 부딪힐 문제의 이름을 1~2개 알려줍니다.

작업 속도는 그대로입니다. 강의도, 불필요한 질문도 없습니다.

<p align="center">
  <img src="./assets/how-it-works.ko.svg" alt="unblur 동작 방식: 증상을 말하면 코딩 전에 이름을 짚고, 코딩 후에 다음 병목을 알리고, 부를 때 용어를 GLOSSARY.md에 저장합니다. 다음에는 진짜 용어로 요청하게 됩니다." width="820" />
</p>

### 켜기 전과 후

<table>
<tr>
<th width="50%"><code>unblur</code> 없을 때</th>
<th width="50%"><code>unblur</code> 켰을 때</th>
</tr>
<tr>
<td valign="top">

**나:** *"플랫폼 끝에서 떨어질 때 점프가 자꾸 씹히는 느낌이야."*

**AI:** *"`PlayerController.ts`에 바닥에서 떨어진 뒤 100ms 동안 점프를 허용하는 타이머를 넣었습니다."*

❌ 고쳐지긴 했지만, 내가 아는 것은 어제와 같습니다.

</td>
<td valign="top">

**나:** *"플랫폼 끝에서 떨어질 때 점프가 자꾸 씹히는 느낌이야."*

**AI:**
> **Unblurred:** 말씀하신 건 **코요테 타임(Coyote Time)**, 발판을 벗어난 직후에도 점프를 받아주는 유예 시간입니다.  
> **Approach:** `PlayerController.ts`에 `100ms` 타이머로 넣겠습니다.

*(되묻지 않고 바로 코드 작성)*

> **Radar (다음에 부딪힐 문제):**
> - **점프 버퍼링(Jump Buffering):** 착지 직전에 누른 점프 입력을 잠깐 기억해 두지 않으면 또 씹힙니다.
> - **가변 점프 높이(Variable Jump Height):** 누르는 시간에 따라 높이를 조절하지 않으면 살짝 눌러도 끝까지 뜁니다.

✅ 속도는 그대로, 용어를 얻고, 다음 문제도 미리 압니다.

</td>
</tr>
</table>

---

## 정말 효과가 있나요? — 직접 재 봤습니다

초보자가 할 법한 요청을 `unblur`를 켠 Claude Code와 끈 Claude Code에 똑같이 12번씩 시켜 봤습니다. 웹 게임·픽셀 아트·이미지 생성 작업 4개를 3번씩, 모델은 Claude Opus 5.5입니다.

<p align="center">
  <img src="./assets/results.ko.svg" alt="막대 그래프. 버그 수정: 켬 12/12, 끔 12/12. 진짜 용어 안내: 켬 12/12, 끔 4/12. 코딩 전 Unblurred 한마디: 켬 12/12, 끔 0/12. Radar 안내: 켬 12/12, 끔 0/12." width="820" />
</p>

- **고치는 실력은 그대로입니다.** 양쪽 모두 12번 중 12번 버그를 고쳤습니다.
- **이름은 `unblur`를 켜야 알려 줍니다.** 켰을 때는 12번 모두 진짜 용어를 말했고, 껐을 때는 4번뿐이었습니다. 그 4번 중 3번은 용어가 이미 코드에 파라미터 이름(`guidance_scale`)으로 적혀 있던 경우입니다.
- **필요 없을 땐 조용합니다.** 색상 한 줄 바꾸기와 이미 정확한 용어를 쓴 요청을 합쳐 6번 돌렸을 때, `Unblurred` 한마디는 한 번도 나오지 않았습니다.
- **공짜는 아닙니다.** 답변이 17% 길어졌고(179 → 209단어), 실행당 비용이 약 18% 늘었습니다.

`/glossary`나 "더 깊이" 같은 호출형 기능은 [NVIDIA SkillEvaluator](https://github.com/NVIDIA/SkillEvaluator)의 Tier 3로 따로 쟀습니다. 실제 에이전트를 스킬이 있을 때와 없을 때로 나눠 돌리고 양쪽을 채점하는 방식입니다.

| 사례 6개 × 5회 | 스킬 없음 | `unblur` 스킬 사용 |
| :--- | :---: | :---: |
| 사용자 목표 달성 | 25/30 | **30/30** |
| 효과성 (Effectiveness) | 90.6% | **100.0%** |
| 종합 점수 (Skill Lift) | 96.9% | **100.0%** (+3.1점) |
| 필요할 때 스킬이 켜짐 | 해당 없음 | 25/25 |
| 필요 없을 때 스킬이 켜짐 | 해당 없음 | 0/5 |
| 사용 토큰 | 232만 | 342만 (+47%) |

판정은 **PASS**입니다. 다만 숨기지 않고 말하면, 요즘 모델은 "용어 정리해 줘"라고 **직접 물으면** 스킬 없이도 잘합니다(96.9%). 그래서 호출형 기능의 향상 폭은 작고, SkillEvaluator가 뚜렷한 향상으로 보는 +5점에 못 미칩니다. 더 큰 효과는 위 그래프 쪽에 있습니다. **묻지 않아도** 이름을 알려 준다는 점입니다.

표본은 작습니다. 또한 이 수치는 상시 규칙을 지금 크기로 줄이기 전 버전으로 잰 것입니다. 그래프는 한쪽당 12회, SkillEvaluator는 사례 6개, 모델은 1종입니다. 측정 방법, 사례, 한계, 다시 돌리는 명령은 [docs/evaluation.md](./docs/evaluation.md)(영문)에 있습니다.

---

## 설치

쓰는 도구에 맞는 명령만 실행하면 됩니다. Windsurf, Cline, GitHub Copilot 등 나머지 도구는 [**INSTALL.md**](./INSTALL.md)와 [**지원 도구 매핑표**](./docs/agent-portability.md)를 보세요.

### Claude Code
```text
/plugin marketplace add agdal1125/unblur
/plugin install unblur@unblur
```
설치만 하면 세션이 시작될 때 자동으로 켜집니다. 훅을 쓸 수 없는 환경이라면 [`adapters/claude/CLAUDE.snippet.md`](./adapters/claude/CLAUDE.snippet.md)를 `CLAUDE.md`에 붙여 넣으세요.

### Google Antigravity (`agy`)
```bash
agy plugin install https://github.com/agdal1125/unblur
```
팀 전체에 적용하려면 이 저장소를 프로젝트의 `.agents/plugins/unblur/`에 넣어 두세요.

### Gemini CLI
```bash
gemini extensions install https://github.com/agdal1125/unblur
```
`/glossary` 명령도 쓰려면 [`adapters/gemini/commands/glossary.toml`](./adapters/gemini/commands/glossary.toml)을 `~/.gemini/commands/`에 복사하세요.

### Cursor
1. [`adapters/cursor/unblur.mdc`](./adapters/cursor/unblur.mdc)를 `.cursor/rules/unblur.mdc`로 복사합니다.
2. `/glossary` 같은 명령도 쓰려면 `skills/` 안의 폴더들을 `.agents/skills/`에 복사합니다.

### 그 밖의 도구 (`npx skills`)
[Agent Skills](https://agentskills.io)를 지원하는 도구라면 아래 명령으로 설치합니다.
```bash
npx skills add agdal1125/unblur
```
평소 대화에서도 자동으로 용어를 짚어주게 하려면 [`rules/AGENTS.md`](./rules/AGENTS.md)를 워크스페이스의 `AGENTS.md`에 복사하세요.

---

## 사용법

설치하고 나면 할 일이 없습니다. **평소처럼 말하면 됩니다.**

### 1. 자동으로 일어나는 일

| 상황 | unblur가 하는 일 |
| :--- | :--- |
| 증상만 두루뭉술하게 말했을 때 | 2~3줄로 정식 용어를 알려주고 바로 작업합니다. |
| 방향이 완전히 갈리는 선택일 때 (예: *Hitscan* vs *Projectile*) | 객관식 질문을 1~2개만 합니다. |
| 큰 기능이나 버그 수정이 끝났을 때 | 다음에 부딪힐 문제를 1~2개, 한 줄씩 알려줍니다. |
| 이미 정확한 용어로 요청했거나 사소한 수정일 때 | 아무 말도 덧붙이지 않습니다. |

어떤 언어로 말해도 그 언어로 답합니다. 검색하기 쉽도록 영문 정식 명칭을 함께 적어 줍니다.

### 2. 명령어

| 명령 | 하는 일 |
| :--- | :--- |
| `/glossary` | 이번 세션에서 배운 용어를 표로 정리하고 `GLOSSARY.md`에 저장합니다. |
| `OOO 더 깊이 설명해줘` | 내 코드의 해당 줄을 짚어 왜 필요한지, 대안은 무엇인지, 무엇을 검색하면 되는지 알려줍니다. |
| `/unblur lite` | 작업 전 용어 안내만 받습니다. |
| `/unblur full` | 기본값입니다. 작업 전 안내와 작업 후 Radar를 모두 받습니다. |
| `/unblur deep` | 기본값에 장단점 한 줄이 추가됩니다. |
| `/unblur off` | 이번 세션 동안 끕니다. |
| `/unblur-quiz` | `GLOSSARY.md`에서 3문제를 내 복습시켜 줍니다. |
| `/unblur-help` | 명령어 요약과 저장된 용어 수를 보여줍니다. |

### 3. 단어장 `GLOSSARY.md`

`/glossary`를 실행하면 최근 대화와 변경된 코드에서 쓸모 있는 용어만 골라 이런 표로 정리합니다.

| 내가 했던 말 | 실제로 만든 것 | 정식 용어 | 다음에 쓸 프롬프트 |
| :--- | :--- | :--- | :--- |
| "끝에서 떨어질 때 점프가 씹혀요" | `PlayerController.ts`에 100ms 유예 타이머 추가 | **Coyote Time (코요테 타임)** | `"점프 컨트롤러에 100ms coyote time 넣어줘"` |

- 단어장에 있는 용어는 다시 설명하지 않습니다.
- `/glossary`를 직접 실행하기 전에는 어떤 파일도 만들거나 고치지 않습니다.

---

## 가볍게 동작하는 이유

모르는 용어는 내가 먼저 물어볼 수 없습니다. 그래서 `unblur`는 항상 켜져 있어야 하고, 항상 켜져 있으려면 가벼워야 합니다. 이를 위해 두 층으로 나눴습니다.

| 층 | 파일 | 언제 읽히나 | 토큰 부담 |
| :--- | :--- | :--- | :--- |
| **1층: 상시 규칙** | `rules/AGENTS.md` (도구별 사본은 `adapters/`) | 매 세션 | 320 토큰 미만 |
| **2층: 스킬** | `skills/` 아래 4개 (`unblur`, `glossary`, `unblur-quiz`, `unblur-help`) | 명령을 부를 때만 | 평소에는 한두 줄짜리 설명만 |

Claude Code에서는 세션 시작 훅이 `GLOSSARY.md`의 용어 이름만 뽑아 함께 넣어 줍니다. AI가 매번 단어장 파일 전체를 다시 읽지 않아도 됩니다.

---

## 실제 사용 예시

- [2D 플랫포머와 멀티플레이어 슈터 작업 기록 (영문)](./examples/game-dev-session.md): *Coyote Time*, *Jump Buffering*, *Hitscan vs. Projectile*
- [결제 중복 방지와 서버 작업 기록 (영문)](./examples/distributed-realtime-session.md): *Idempotency Key*, *Transactional Outbox*

---

## 검증 및 기여

Node.js 18 이상만 있으면 됩니다. 규칙 크기, 도구별 사본 일치 여부, 문서 링크, 훅 동작을 한 번에 검사합니다.

```bash
node scripts/validate.mjs
```

효과 측정을 다시 돌려 보려면 [docs/evaluation.md](./docs/evaluation.md)를 참고하세요. 사례는 [`evals/always-on/`](https://github.com/agdal1125/unblur/tree/main/evals/always-on)와 [`skills/unblur/evals/`](https://github.com/agdal1125/unblur/tree/main/skills/unblur/evals)에 있습니다.

새로운 분야의 용어 예시를 [`domain-calibration-examples.md`](./skills/glossary/references/domain-calibration-examples.md)에 추가하는 기여를 환영합니다.

---

## 라이선스

MIT. [LICENSE](./LICENSE)
