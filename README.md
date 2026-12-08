<p align="center">
  <img src="./assets/logo.svg" alt="Unblur logo" width="84" />
</p>

<h1 align="center">unblur</h1>

<p align="center">
  <strong>두루뭉술한 요청을 또렷한 실력으로.</strong><br />
  AI와 빠르게 결과물을 만들면서, 지루한 설명 없이 그 분야의 진짜 용어를 자연스럽게 내 것으로 만드세요.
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
  <img alt="Rule Overhead: <400 tokens" src="https://img.shields.io/badge/상시%20부담-%3C400%20토큰-22c55e" />
</p>

---

## 왜 만들었나요? — "눈치 빠른 바리스타"의 함정

처음 도전하는 분야(게임, 음악, 디자인, 결제 시스템, 서버 등)에서 AI와 일할 때, 요즘 AI는 **눈치가 너무 빠릅니다.**

> 카페에 가서 메뉴 이름을 모른 채 *"차갑고 달달하고 우유 들어간 커피 주세요"*라고 했는데, 바리스타가 아무 말 없이 **아이스 바닐라 라떼**를 뚝딱 건네주는 것과 같습니다.  
> 커피는 맛있게 마셨지만, 정작 메뉴 이름을 모르니 내일 다른 카페에 가도 또 길게 설명해야 하죠.

AI 코딩도 똑같습니다. *"절벽 끝에서 떨어질 때 점프가 자꾸 씹히는 느낌이야"*라고 물으면, AI는 그게 업계에서 **코요테 타임(Coyote Time)**이라고 불린다는 말은 쏙 뺀 채 조용히 코드만 고쳐 줍니다. 당장 동작은 하지만, 내가 방금 뭘 만들었는지 이름을 모르니 검색도 못 하고, 다음 문제도 미리 대비할 수 없습니다.

**`unblur`**는 일하는 속도를 조금도 늦추지 않으면서, AI가 작업할 때 딱 2~3줄로 **"방금 말씀하신 메뉴의 진짜 이름"**을 알려주게 만듭니다.

### 한눈에 보는 변화

<table>
<tr>
<th width="50%"><code>unblur</code> 없을 때</th>
<th width="50%"><code>unblur</code> 켰을 때</th>
</tr>
<tr>
<td>

**나:** *"플랫폼 끝에서 떨어질 때 점프가 자꾸 씹히는 느낌이야."*

**AI:** *"네! `PlayerController.ts`에 바닥에서 떨어진 뒤 100ms 동안 점프를 허용하는 타이머를 넣었습니다."*

❌ 당장 고치긴 했는데, 내 실력은 어제와 똑같음.

</td>
<td>

**나:** *"플랫폼 끝에서 떨어질 때 점프가 자꾸 씹히는 느낌이야."*

**AI:**
> **Unblurred:** 말씀하신 건 **코요테 타임(Coyote Time)** — 발판 끝을 벗어난 직후 점프를 받아주는 유예 시간이에요.  
> **Approach:** `PlayerController.ts`에 `100ms` 타이머로 바로 넣겠습니다.

*(질문으로 흐름 끊지 않고 바로 코드 작성)*

> **Radar (곧 부딪힐 다음 포인트):**
> - **점프 버퍼링(Jump Buffering):** 착지 직전에 점프 키를 미리 눌렀을 때 입력을 잠깐 기억해 두지 않으면 또 답답하게 느껴집니다.
> - **가변 점프 높이(Variable Jump Height):** 버튼 누르는 시간에 따라 높이를 조절하지 않으면 톡 눌러도 끝까지 뛰어버립니다.

✅ 속도는 그대로 + 진짜 용어 획득 + 다음 이슈까지 선제 파악.

</td>
</tr>
</table>

---

## 30초 설치 가이드

쓰고 있는 AI 도구에 맞춰 아래 명령어만 실행하세요. Windsurf·Cline·GitHub Copilot 등 전체 도구별 가이드는 [**INSTALL.md**](./INSTALL.md)와 [**지원 도구 매핑표**](./docs/agent-portability.md)에서 볼 수 있습니다.

### Google Antigravity (`agy` CLI / IDE / App)
명령어 한 줄로 상시 가이드와 `/glossary`, `/unblur-quiz`, `/unblur-help` 기능이 모두 켜집니다.
```bash
agy plugin install https://github.com/agdal1125/unblur
```
> **팀원과 함께 쓰기:** 이 폴더를 프로젝트 안 `.agents/plugins/unblur/`에 넣어 두면 팀 전체에 자동 적용됩니다.

### Claude Code
마켓플레이스에서 설치하면 내장 `SessionStart` 훅이 자동으로 작동해 별도 설정 없이도 평소 대화에서 바로 짚어줍니다:
```text
/plugin marketplace add agdal1125/unblur
/plugin install unblur@unblur
```
*(훅을 쓰지 않는 환경이라면 [`adapters/claude/CLAUDE.snippet.md`](./adapters/claude/CLAUDE.snippet.md)를 `CLAUDE.md`에 붙여 넣으세요.)*

### Gemini CLI
1. 확장으로 설치하면 `adapters/gemini/GEMINI.md`가 자동으로 적용됩니다.
   ```bash
   gemini extensions install https://github.com/agdal1125/unblur
   ```
2. *(선택: `/glossary` 단축 명령)* [`adapters/gemini/commands/glossary.toml`](./adapters/gemini/commands/glossary.toml)을 `~/.gemini/commands/glossary.toml`에 복사하세요.

### Cursor
1. [`adapters/cursor/unblur.mdc`](./adapters/cursor/unblur.mdc)를 `.cursor/rules/unblur.mdc`에 복사합니다 (`alwaysApply: true` 적용됨).
2. `skills/` 안의 폴더들을 `.agents/skills/`에 넣으면 `/glossary`, `/unblur-quiz`, `/unblur-help`까지 쓸 수 있습니다.

### 범용 Agent Skills (`npx skills`)
[Agent Skills](https://agentskills.io)를 지원하는 도구라면 어디서나 설치할 수 있습니다.
```bash
npx skills add agdal1125/unblur
```
*(평소에도 자동으로 용어를 짚어주길 원한다면 [`rules/AGENTS.md`](./rules/AGENTS.md)를 워크스페이스 `AGENTS.md`에 복사해 두세요.)*

---

## 사용법: 평소처럼 일하면 끝입니다

설치하고 나면 **프롬프트를 어렵게 바꿀 필요가 없습니다.** 그냥 하던 대로 말하세요.

### 1. 평소처럼 요청하기 (자동으로 짚어줌)
- 한국어·영어·일본어·중국어 어떤 언어로 말해도 내 언어에 맞춰 답해 주며, 나중에 검색하기 좋게 영문 정식 명칭을 함께 적어 줍니다.
- **작업 전 3줄 요약:** 두루뭉술하게 요청했을 때만 딱 2~3줄로 진짜 용어를 짚고 **바로 작업에 들어갑니다.** 방향 자체가 완전히 갈리는 선택(예: *즉발 탄환(Hitscan)* vs *날아가는 총알(Projectile)*)일 때만 객관식 1~2개만 짧게 물어봅니다.
- **작업 후 다음 힌트:** 굵직한 기능이나 버그 수정이 끝나면 *"이 코드 다음엔 보통 이런 문제랑 만나요"* 하고 딱 1~2가지만 한 줄씩 알려줍니다.
- **이미 아는 척할 필요도, 방해받을 일도 없음:** 정확한 용어를 써서 요청하거나 자잘한 수정일 때는 군말 없이 조용히 넘어가요.

### 2. 오늘 배운 용어 한 번에 정리하기 (`/glossary`)
작업이 끝날 때쯤 이렇게 쳐 보세요.
```text
/glossary
```
*(또는 `"방금 배운 용어 정리해줘"`, `extract terms`)*

최근 대화와 변경된 코드를 훑어 뻔한 기초 단어는 빼고 진짜 쓸모 있는 용어만 표로 정리해 주며, 프로젝트 폴더에 **`GLOSSARY.md`** 단어장을 차곡차곡 쌓아 줍니다.

| 내가 대충 말했던 표현 | 실제로 만든 것 | 현업 정식 용어 | 다음에 바로 써먹을 프롬프트 |
| :--- | :--- | :--- | :--- |
| "끝에서 떨어질 때 점프가 씹혀요" | `PlayerController.ts`에 100ms 유예 타이머 추가 | **Coyote Time (코요테 타임)** | `"점프 컨트롤러에 100ms coyote time 넣어줘"` |

> **내 프로젝트 파일은 건드리지 않아요:** 평소 작업할 때는 `GLOSSARY.md`가 있으면 슬쩍 읽어보고 *이미 배운 단어는 반복 설명하지 않을 뿐*, 내가 직접 `/glossary`를 부르기 전까지는 어떤 파일도 마음대로 만들지 않습니다.

### 3. 궁금한 단어만 딱 집어 물어보기 (`"더 깊이"`) & 강도 조절 / 복습
평소에는 설명이 2문장을 넘지 않도록 꽉 막아 두었습니다. 정말 궁금한 개념이 보일 때만 이렇게 물어보세요.
```text
Jump Buffering 더 깊이 설명해줘
```
방금 작업한 **내 코드의 몇 번째 줄**을 딱 짚어서 왜 필요한지, 어떤 대안이 있는지, 구글에 뭘 검색하면 좋은지 깔끔하게 정리해 줍니다.

- **설명 깊이 조절 · 잠시 끄기:** `/unblur lite` (작업 전 이름표만) · `/unblur full` (기본) · `/unblur deep` (장단점 한 줄 추가) · `/unblur off` (이번 세션 잠시 끄기)
- **깜짝 퀴즈 · 치트시트:** `/unblur-quiz` (내 `GLOSSARY.md` 기반 3문제 코드 퀴즈) · `/unblur-help` (명령어 요약 및 현재 저장된 용어 수 확인)

---

## 왜 두 겹으로 나눴나요?

모르는 단어인데 *"단어 알려주는 기능 켜줘"*라고 먼저 부르기는 어렵습니다. 그래서 `unblur`는 역할을 둘로 나눴습니다.

```text
1층 · 귀에 꽂아두는 초경량 이어폰 (<400 토큰)
└── rules/AGENTS.md (+ Gemini / Cursor / CLAUDE.md 어댑터)
    항상 조용히 켜져 있다가, 두루뭉술한 요청이 들어올 때만 2~3줄로 용어를 짚어줍니다.

2층 · 필요할 때만 펼치는 단어장 (평소 토큰 부담 0)
├── skills/unblur/SKILL.md       → 용어 정리, 강도 조절(/unblur), 내 코드 기준 심화 설명
├── skills/glossary/SKILL.md     → /glossary 단어장 기록
├── skills/unblur-quiz/SKILL.md  → /unblur-quiz 내 코드 기준 3문제 복습
└── skills/unblur-help/SKILL.md  → /unblur-help 명령어 요약 및 상태 확인
```

---

## 실제 사용 예시

- [2D 플랫포머 & 멀티플레이어 슈터 작업 기록 (영문)](./examples/game-dev-session.md) (*Coyote Time*, *Jump Buffering*, *Hitscan vs. Projectile*)
- [결제 중복 방지 & 서버 작업 기록 (영문)](./examples/distributed-realtime-session.md) (*Idempotency Key*, *Transactional Outbox*)

---

## 검증 및 참여하기

별도 라이브러리 설치 없이 Node.js 18+만 있으면 규칙 크기(`<400` 토큰), 어댑터 일치 여부, 4개 국어 문서 링크, Antigravity 플러그인 규격을 한 번에 검사할 수 있습니다.

```bash
node scripts/validate.mjs
```

새로운 분야의 용어 예시를 [`skills/unblur/references/domain-calibration-examples.md`](./skills/unblur/references/domain-calibration-examples.md)에 보태 주시는 기여를 언제나 환영합니다!

---

## 라이선스

MIT — [LICENSE](./LICENSE)
