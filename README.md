<h1 align="center">unblur</h1>

<p align="center">
  <strong>두루뭉술한 요청을 또렷한 실력으로.</strong><br />
  AI가 내 말을 <strong>어떤 용어로 알아들었는지</strong>, 코드를 쓰기 전에 한 줄로 보여 줍니다.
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
  <img alt="Rule Overhead: <150 tokens" src="https://img.shields.io/badge/상시%20부담-%3C150%20토큰-22c55e" />
</p>

<p align="center">
  <img src="./promo/sns-cartoon/ko/cut-1.jpg" alt="6컷 만화 1: 눈치 빠른 바리스타의 함정. 손님이 '차갑고 달달한 우유 커피'라고만 해도 바리스타가 아이스 바닐라 라떼를 내줍니다." width="49%" />
  <img src="./promo/sns-cartoon/ko/cut-2.jpg" alt="6컷 만화 2: 요즘 AI도 눈치가 빠릅니다. '점프가 자꾸 씹혀'라는 말을 AI가 속으로 코요테 타임으로 바꾸고 조용히 코드를 고칩니다." width="49%" />
</p>

---

## 눈치 빠른 바리스타의 함정

단골 카페의 바리스타는 눈치가 빠릅니다. "차갑고 달달한 우유 커피 주세요"라고만 해도 아이스 바닐라 라떼를 내줍니다.

요즘 AI도 그렇게 일합니다. 두루뭉술한 말을 속으로 전문 용어로 바꾸고, 그 용어대로 작업합니다. <em>"절벽 끝에서 떨어질 때 점프가 자꾸 씹혀"</em>라고 하면 AI는 이 말을 <strong>코요테 타임(Coyote Time)</strong>으로 알아듣고 조용히 코드를 고칩니다. 내 말이 어떤 용어로 바뀌었는지는 나에게 보이지 않습니다.

편해 보이지만 함정이 두 개 있습니다.

<p align="center">
  <img src="./promo/sns-cartoon/ko/cut-3.jpg" alt="6컷 만화 3: 함정 1, 맞아도 배우지 못합니다. 버그는 고쳐졌지만 이름을 몰라서 다음 날에도 똑같이 두루뭉술하게 부탁합니다." width="49%" />
  <img src="./promo/sns-cartoon/ko/cut-4.jpg" alt="6컷 만화 4: 함정 2, 틀리면 답답합니다. AI가 뭘로 알아들었는지 보이지 않아서 뭐가 틀렸는지 말할 수 없습니다." width="49%" />
</p>

### 함정 1. 맞아도 배우지 못합니다

AI가 제대로 알아들으면 버그는 고쳐집니다. 그런데 내가 아는 것은 어제와 같습니다. 메뉴 이름을 모르는 손님은 다른 카페에서 또 길게 설명해야 합니다. 용어를 모르는 나는 검색할 수 없고, 다음에도 같은 요청을 똑같이 두루뭉술하게 합니다.

### 함정 2. 틀리면 답답합니다

바리스타가 다른 음료를 내주면, 메뉴 이름을 모르는 손님은 "이거 말고, 그 달달한 거요"라고 할 수밖에 없습니다. AI가 잘못 알아들었을 때도 같습니다. AI가 내 말을 무엇으로 알아들었는지 보이지 않으니, 어디서 어긋났는지 알 수 없습니다. 바로잡을 단어가 없어서 같은 설명을 더 길게 반복하게 됩니다.

두 함정은 원인이 같습니다. AI가 속으로 한 번역이 나에게 보이지 않습니다.

---

## unblur는 그 번역을 보여 줍니다

<p align="center">
  <img src="./promo/sns-cartoon/ko/cut-5.jpg" alt="6컷 만화 5: unblur는 그 번역을 보여 줍니다. 코드를 쓰기 전에 'Unblurred: 말씀하신 건 코요테 타임'이라고 한 줄로 알려 줍니다." width="49%" />
  <img src="./promo/sns-cartoon/ko/cut-6.jpg" alt="6컷 만화 6: 쓰는 법은 간단합니다. 설치하고 평소처럼 말하고, /glossary로 용어를 저장하고, /unblur-quiz로 복습합니다." width="49%" />
</p>

`unblur`는 Claude Code, Antigravity, Gemini CLI, Cursor 같은 AI 코딩 도구에 붙이는 플러그인입니다. 켜 두면 AI는 코드를 쓰기 전에, 내 말을 어떤 용어로 알아들었는지 먼저 말합니다.

> **Unblurred:** 말씀하신 건 **코요테 타임(Coyote Time)**, 발판을 벗어난 직후에도 점프를 받아주는 유예 시간입니다.

이 한 줄로 두 함정에 모두 대응합니다.

- **맞았다면 이름이 남습니다.** 다음에는 "100ms coyote time 넣어줘"라고 요청할 수 있습니다. 작업이 끝나면 이 코드가 다음에 부딪힐 문제의 이름도 1~2개 알려 줍니다.
- **틀렸다면 첫 줄에서 압니다.** 용어 옆에 짧은 뜻풀이가 붙어 있어서, 그 용어를 처음 봐도 내 증상과 다른지 알 수 있습니다. 어디서 어긋났는지 보이니 한 문장으로 바로잡을 수 있습니다.
- **방향이 완전히 갈리면 먼저 묻습니다.** 서로 다른 설계가 둘 이상 들어맞는 요청이면 추측하지 않고, 객관식 질문을 1~2개 합니다.

그 밖에는 되묻지 않고 바로 작업합니다. 강의도 하지 않습니다.

<p align="center">
  <img src="./assets/how-it-works.ko.svg" alt="unblur 동작 방식: 증상을 말하면 코딩 전에 이름을 짚고, 코딩 후에 다음 병목을 알리고, 부를 때 용어를 GLOSSARY.md에 저장합니다. 다음에는 진짜 용어로 요청하게 됩니다." width="820" />
</p>

아래 두 표는 동작을 보여 주려고 만든 예시입니다. 측정한 결과는 다음 절에 있습니다.

### 맞았을 때는 이름이 남습니다

<table>
<tr>
<th width="50%"><code>unblur</code> 없을 때</th>
<th width="50%"><code>unblur</code> 켰을 때</th>
</tr>
<tr>
<td valign="top">

**나:** *"플랫폼 끝에서 떨어질 때 점프가 자꾸 씹혀"*

**AI:** *"`PlayerController.ts`에 바닥에서 떨어진 뒤 100ms 동안 점프를 허용하는 타이머를 넣었습니다."*

❌ 고쳐지긴 했지만, 내가 아는 것은 어제와 같습니다.

</td>
<td valign="top">

**나:** *"플랫폼 끝에서 떨어질 때 점프가 자꾸 씹혀."*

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

### 틀렸을 때는 한 문장으로 바로잡습니다

<table>
<tr>
<th width="50%"><code>unblur</code> 없을 때</th>
<th width="50%"><code>unblur</code> 켰을 때</th>
</tr>
<tr>
<td valign="top">

**나:** *"점프가 자꾸 씹혀."*

**AI:** *"`PlayerController.ts`의 점프 판정을 고쳤습니다."*

**나:** *"아직도 씹히는데?"*

**AI:** *"유예 시간을 150ms로 늘렸습니다."*

❌ AI가 내 말을 무엇으로 알아들었는지 모르니, 무엇이 틀렸는지도 말할 수 없습니다.

</td>
<td valign="top">

**나:** *"점프가 자꾸 씹혀."*

**AI:**
> **Unblurred:** 말씀하신 건 **코요테 타임(Coyote Time)**, 발판을 벗어난 직후에도 점프를 받아주는 유예 시간입니다.  
> **Approach:** `PlayerController.ts`에 `100ms` 타이머로 넣겠습니다.

**나:** *"발판 끝 얘기가 아니야. 착지하기 직전에 누르면 씹혀."*

**AI:**
> **Unblurred:** 그건 **점프 버퍼링(Jump Buffering)**, 착지 직전에 누른 점프 입력을 잠깐 기억해 두는 기법입니다.  
> **Approach:** `PlayerController.ts`에 `100ms` 입력 버퍼를 넣겠습니다.

✅ 어긋난 곳이 첫 줄에 보여서 한 문장으로 바로잡았습니다. 용어도 두 개 얻었습니다.

</td>
</tr>
</table>

---

## 정말 효과가 있나요? 직접 재 봤습니다

초보자가 할 법한 요청을 `unblur`를 켠 Claude Code와 끈 Claude Code에 똑같이 12번씩 시켜 봤습니다. 웹 게임·픽셀 아트·이미지 생성 작업 4개를 3번씩, 모델은 Claude Opus 5.5입니다.

<p align="center">
  <img src="./assets/results.ko.svg" alt="막대 그래프. 버그 수정: 켬 12/12, 끔 12/12. 진짜 용어 안내: 켬 12/12, 끔 4/12. 코딩 전 Unblurred 한마디: 켬 12/12, 끔 0/12. Radar 안내: 켬 12/12, 끔 0/12." width="820" />
</p>

- **고치는 실력은 그대로입니다.** 양쪽 모두 12번 중 12번 버그를 고쳤습니다.
- **이름은 `unblur`를 켜야 알려 줍니다.** 켰을 때는 12번 모두 진짜 용어를 말했고, 껐을 때는 4번뿐이었습니다. 그 4번 중 3번은 용어가 이미 코드에 파라미터 이름(`guidance_scale`)으로 적혀 있던 경우입니다.
- **필요 없을 땐 대체로 조용합니다.** 색상 한 줄 바꾸기와 이미 정확한 용어를 쓴 요청을 합쳐 6번 돌렸을 때, 첫 측정에서는 `Unblurred` 한마디가 한 번도 나오지 않았습니다. 규칙을 줄인 뒤 다시 잰 측정에서는 6번 중 2번 나왔고, 둘 다 색상 바꾸기 요청이었습니다.
- **공짜는 아닙니다.** 답변이 17% 길어졌고(179 → 209단어), 실행당 비용이 약 18% 늘었습니다.

이 측정이 두 함정 가운데 무엇을 다루는지 밝혀 둡니다. "진짜 용어 안내"는 함정 1을 잰 것입니다. 함정 2는 전제만 쟀습니다. 켰을 때는 12번 모두 코드를 쓰기 전에 해석을 먼저 말했고, 껐을 때는 한 번도 그러지 않았습니다. 틀린 해석을 실제로 얼마나 빨리 바로잡는지는 아직 재지 않았습니다.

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

**2026-12-10에 다시 쟀습니다.** 위 그래프와 표는 2026-12-08의 첫 측정입니다. 그 뒤 상시 규칙을 지금 크기로 줄였고, 두 가지를 다시 쟀습니다.

- **규칙을 줄여도 빌드 작업의 결과는 같습니다.** 같은 30회를 다시 돌렸더니 버그 수정은 양쪽 모두 12/12였고, 진짜 용어 안내는 켰을 때 12/12, 껐을 때 5/12였습니다.
- **플러그인 전체로도 목표를 모두 달성했습니다.** SkillEvaluator 1.4.0으로 훅, 상시 규칙, 스킬 4개를 모두 실은 상태를 Docker에서 60회 돌렸습니다. 켠 쪽은 30회 모두 사용자 목표를 달성했고, 끈 쪽은 30회 중 23회였습니다.
- **이 실행에는 판정이 없습니다.** 끈 쪽 1회를 판정 모델이 채점하지 못했습니다. SkillEvaluator는 그런 실행을 미완료로 처리하고 향상 폭을 계산하지 않습니다.
- **고칠 점도 하나 나왔습니다.** 한국어로 용어 정리를 요청한 사례에서 `glossary` 스킬이 5회 중 1회만 켜졌습니다. 목표는 5회 모두 달성했습니다.
- **2026-12-12에 규칙을 한 번 더 줄였습니다.** 약 317토큰에서 약 200토큰으로 줄인 뒤 두 규칙을 18회씩 돌렸습니다. 버그 수정, 진짜 용어 안내, 작업 전 안내, Radar 모두 양쪽이 12/12로 같았습니다.

표본은 작습니다. 그래프는 한쪽당 12회, SkillEvaluator는 사례 6개, 모델은 1종입니다. 측정 방법, 사례, 한계, 다시 돌리는 명령은 [docs/evaluation.md](./docs/evaluation.md)(영문)에 있습니다.

---

## 설치

쓰는 도구에 맞는 명령만 실행하면 됩니다. Windsurf, Cline, GitHub Copilot 등 나머지 도구는 [**INSTALL.md**](./INSTALL.md)와 [**지원 도구 매핑표**](./docs/agent-portability.md)를 보세요.

### Claude Code
```text
/plugin marketplace add agdal1125/unblur
/plugin install unblur@unblur
```
설치만 하면 세션이 시작될 때 자동으로 켜집니다. 훅을 쓸 수 없는 환경이라면 [`adapters/claude/CLAUDE.snippet.md`](./adapters/claude/CLAUDE.snippet.md)를 `CLAUDE.md`에 붙여 넣으세요.

### 관심 분야와 다음 공부

검색창에서 `is:used`로 직접 쓴 용어를, `is:due`로 복습할 용어를 찾을 수 있습니다. `/unblur-panel`에서 **Review**를 열거나 `/unblur-panel study`를 입력하세요. 같은 분야에 용어를 두 개 이상 저장하면 직접 사용한 용어 수, 저장한 용어 수 순으로 최대 세 분야를 보여줍니다. 저장만 한 주제는 관심사의 단서로만 봅니다.

예를 들어 **Coyote Time**과 **Jump Buffering**을 저장했다면 발판을 벗어난 직후와 착지 직전 중 어느 순간에 어떤 기술이 필요한지 비교해 보세요. 틀린 문제가 복습할 때가 되면 그 문제를 먼저 추천합니다.

Claude Code HUD는 직접 쓴 용어를 기록합니다. 자동 기록이 없는 환경에서는 실제로 사용한 뒤 `/glossary used <Term>`으로 한 번씩 표시하세요. 두 번 사용하면 복습 목록에서 빠집니다. 추천 계산은 로컬에서 이뤄지며, 인라인 패널 파일에는 용어장 내용이 담깁니다.

### Orca (사이드바 패널 & 채팅 인라인 패널)
Orca에서는 두 가지 방식으로 패널을 띄울 수 있습니다(Claude Code, Antigravity, Codex, Gemini 등 어떤 에이전트 채팅에서든 동작합니다).
1. **Orca 채팅 안에서 바로 열기 (`/unblur-panel`):** 사용 중인 에이전트에 `unblur`를 설치한 뒤 Orca 채팅에서 `/unblur-panel`을 실행하면, 대화 안에 인터랙티브 용어·Radar·복습 패널이 인라인으로 표시됩니다.
2. **Orca 우측 사이드바 패널 & 상태바:** 네이티브 Orca 플러그인을 설치하면 채팅 옆에 상시 사이드바 패널과 하단 상태바 카운터가 붙습니다.
```bash
orca plugin install https://github.com/agdal1125/unblur/tree/main/adapters/orca
```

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
| AI의 해석이 내 증상과 다를 때 | 증상을 한 문장으로 다시 말하면, 새 해석을 같은 형식으로 보여 줍니다. |
| 큰 기능이나 버그 수정이 끝났을 때 | 다음에 부딪힐 문제를 1~2개, 한 줄씩 알려줍니다. |
| 저장만 하고 아직 직접 써 보지 않은 용어를 또 증상으로 말했을 때 (Claude Code) | `Recall` 한 줄로 용어를 다시 짚고, 다음에 쓸 프롬프트를 보여 줍니다. |
| 이미 정확한 용어로 요청했거나 사소한 수정일 때 | 아무 말도 덧붙이지 않습니다. |

어떤 언어로 말해도 그 언어로 답합니다. 검색하기 쉽도록 영문 정식 명칭을 함께 적어 줍니다.

### 2. 명령어

| 명령 | 하는 일 |
| :--- | :--- |
| `/glossary` | 이번 세션에서 배운 용어를 표로 정리하고 프로젝트의 `GLOSSARY.md`와 전역 단어장 `~/.claude/unblur/GLOSSARY.md`에 저장합니다. |
| `OOO 더 깊이 설명해줘` | 내 코드의 해당 줄을 짚어 왜 필요한지, 대안은 무엇인지, 무엇을 검색하면 되는지 알려줍니다. |
| `/unblur lite` | 작업 전 용어 안내만 받습니다. |
| `/unblur full` | 기본값입니다. 작업 전 안내와 작업 후 Radar를 모두 받습니다. |
| `/unblur deep` | 기본값에 장단점 한 줄이 추가됩니다. |
| `/unblur off` | 이번 세션 동안 끕니다. |
| `/unblur-quiz` | 단어장에서 복습할 때가 된 용어 위주로 최대 3문제를 내고, 결과를 복습 기록에 남깁니다. |
| `/unblur-help` | 명령어 요약과 저장된 용어 수를 보여줍니다. |
| `/unblur-panel` | 용어, Radar가 예고한 용어, 복습 상태, Claude Code의 토큰 추정치을 패널로 엽니다(Claude Code 전용 창, Orca 채팅 인라인 패널, 기타 도구에서는 요약 출력). |

### 3. 단어장 `GLOSSARY.md`

`/glossary`를 실행하면 최근 대화와 변경된 코드에서 쓸모 있는 용어만 골라 이런 표로 정리합니다.

| 내가 했던 말 | 실제로 만든 것 | 정식 용어 | 다음에 쓸 프롬프트 |
| :--- | :--- | :--- | :--- |
| "끝에서 떨어질 때 점프가 씹혀요" | `PlayerController.ts`에 100ms 유예 타이머 추가 | **Coyote Time (코요테 타임)** | `"점프 컨트롤러에 100ms coyote time 넣어줘"` |

- 프롬프트에 두 번 직접 쓴 용어는 다시 짚어 주지 않습니다. Claude Code에서는 저장만 한 용어를 아직 배우는 중으로 보고, 같은 증상을 말하면 `Recall` 한 줄로 이름을 다시 알려 줍니다.
- `/glossary`를 직접 실행하기 전에는 프로젝트 폴더의 어떤 파일도 만들거나 고치지 않습니다. (Claude Code의 HUD는 복습 기록만 홈 폴더의 `~/.claude/unblur/review.tsv`에 남깁니다.)

### 4. HUD, 패널과 전역 용어집 (Claude Code & Orca)
Claude Code에서는 입력창 바로 위에 한 줄짜리 밴드가 붙고, Orca에서는 우측 사이드바 패널(`adapters/orca/`)과 하단 상태바, 그리고 채팅 내 `/unblur-panel` 인라인 패널로 같은 단어장·Radar·복습 상태를 볼 수 있습니다.
```text
unblur full · 12 terms · 3 due · ≈1.2k tok (0.8%)  [Save 2 new] [→ deep] [Glossary] [Hide]
```
- **Save N new:** 방금 답변에서 짚어준 용어 중 아직 저장하지 않은 것이 있으면 나타납니다. 누르면 `/glossary`가 실행됩니다.
- **전역 용어집:** `/glossary`는 프로젝트의 `GLOSSARY.md`와 함께 `~/.claude/unblur/GLOSSARY.md`에도 기록합니다. 폴더 없이 시작한 세션에서 배운 용어도 남고, 다른 프로젝트에서도 이어서 쓸 수 있습니다.
- **`/unblur-panel`:** 용어 목록, Radar가 예고한 용어, 복습 상태, Claude Code의 토큰 추정치을 패널로 엽니다. 용어를 누르면 상세 카드가 열리고, 거기서 프롬프트 키워드를 입력창에 바로 넣을 수 있습니다.
- **정착 추적:** 퀴즈 결과와 내가 프롬프트에 그 용어를 직접 쓴 횟수를 `~/.claude/unblur/review.tsv`에 쌓아, 용어를 ○ 새로 풀림 → ◐ 복습 중 → ● 정착으로 표시합니다. `Blinding (맹검)`처럼 저장한 용어는 `blinding`이라고 쓰든 `맹검`이라고 쓰든 사용한 것으로 셉니다.
- **토큰 수치는 추정치입니다.** 매 요청에 실리는 규칙 블록, Unblurred/Radar 노트, 스킬 실행분을 어림한 값입니다. 단위는 요금 기준 입력 토큰 환산값입니다(캐시된 입력 ×0.1, 출력 ×5).

---

## 가볍게 동작하는 이유

모르는 용어는 내가 먼저 물어볼 수 없습니다. 그래서 `unblur`는 항상 켜져 있어야 하고, 항상 켜져 있으려면 가벼워야 합니다. 이를 위해 두 층으로 나눴습니다.

| 층 | 파일 | 언제 읽히나 | 토큰 부담 |
| :--- | :--- | :--- | :--- |
| **1층: 상시 규칙** | `rules/AGENTS.md` (도구별 사본은 `adapters/`) | 매 세션 | 150 토큰 미만 |
| **2층: 스킬** | `skills/` 아래 5개 (`unblur`, `glossary`, `unblur-quiz`, `unblur-help`, `unblur-panel`) | 명령을 부를 때만 | 평소에는 한두 줄짜리 설명만 |
| **HUD / 사이드바 패널** | `adapters/claude/hooks/hud/` (Claude Code), `adapters/orca/` (Orca) | 세션 내내, 내 컴퓨터에서 | 0 (모델을 부르지 않는 로컬 코드) |

Claude Code에서는 세션 시작 훅이 프로젝트 `GLOSSARY.md`와 전역 단어장의 용어 이름만 뽑아, 아는 용어와 배우는 중인 용어로 나눠 함께 넣어 줍니다. AI가 매번 단어장 파일 전체를 다시 읽지 않아도 됩니다.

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

HUD의 테스트는 `claude` CLI가 있을 때 따로 돌립니다.

```bash
npm run test:hud
```

효과 측정을 다시 돌려 보려면 [docs/evaluation.md](./docs/evaluation.md)를 참고하세요. 사례는 [`evals/always-on/`](https://github.com/agdal1125/unblur/tree/main/evals/always-on)와 [`skills/unblur/evals/`](https://github.com/agdal1125/unblur/tree/main/skills/unblur/evals)에 있습니다.

새로운 분야의 용어 예시를 [`domain-calibration-examples.md`](./skills/glossary/references/domain-calibration-examples.md)에 추가하는 기여를 환영합니다.

---

## 라이선스

MIT. [LICENSE](./LICENSE)
