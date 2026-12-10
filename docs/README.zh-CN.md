<p align="center">
  <img src="../assets/logo.svg" alt="Unblur logo" width="84" />
</p>

<h1 align="center">unblur</h1>

<p align="center">
  <strong>把模糊的直觉，变成行家的底气。</strong><br />
  不打断写代码的速度、不听长篇大论，边做项目边把陌生领域的地道行话收入囊中。
</p>

<p align="center">
  <a href="../README.md">한국어</a> ·
  <a href="./README.en.md">English</a> ·
  <a href="./README.ja.md">日本語</a> ·
  <strong>简体中文</strong>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue.svg" />
  <img alt="Works With: Antigravity | Claude Code | Gemini CLI | Cursor" src="https://img.shields.io/badge/支持工具-Antigravity%20%7C%20Claude%20Code%20%7C%20Gemini%20CLI%20%7C%20Cursor-0ea5e9" />
  <img alt="Rule Overhead: <400 tokens" src="https://img.shields.io/badge/常驻开销-%3C400%20tokens-22c55e" />
</p>

<p align="center">
  <img src="../assets/why-unblur.zh-CN.jpg" alt="把在咖啡店不知道饮品名字就点单的情景，和在 AI 编程中不知道术语只拿到结果的情景并排对比的插图" width="820" />
</p>

---

## `unblur` 是什么？

`unblur` 是一个装在 Claude Code、Antigravity、Gemini CLI、Cursor 等 AI 编程工具上的插件。你只要用自己的话描述症状，AI 不会停下手里的活，同时用两三行告诉你这东西在行业里的**正式名称**。

- **适合谁？** 在游戏、图像生成、支付、后端等陌生领域里和 AI 一起做东西的人。
- **它做什么？** 写代码前点出术语（`Unblurred`），写完后提示下一个会卡住的地方（`Radar`），需要时把遇到过的术语整理进 `GLOSSARY.md`。
- **它不做什么？** 不讲课。每个概念最多两句话；如果你已经用了准确的术语，它什么都不会多说。

<p align="center">
  <img src="../assets/how-it-works.zh-CN.svg" alt="unblur 的工作方式：你描述症状，循环 1 在写代码前点出术语，循环 2 在写完后提示下一个瓶颈，循环 3 在你需要时把术语存进 GLOSSARY.md。下次你就能直接用术语提需求。" width="820" />
</p>

---

## 为什么要做 `unblur`？——“太懂事的咖啡师”陷阱

每当你跨进一个不熟悉的新领域（游戏手感、多人联机、音频处理、支付防重、无障碍交互、后端队列），现在的 AI 编程助手往往**太会察言观色了**。

> 就像你走进咖啡店，不知道菜单叫什么，只好说<em>“来一杯冰的、甜甜的、加牛奶的咖啡”</em>。咖啡师二话不说，直接端出一杯好喝的**冰香草拿铁**。  
> 咖啡是喝到了，可他从头到尾没告诉你那叫“冰香草拿铁”。明天换一家店，你还是得从头比划半天。

用 AI 写代码也是这样。你说<em>“刚走下平台边缘时按跳跃总感觉失灵”</em>，AI 悄悄把代码改好了，却只字不提这在游戏圈里叫**土狼时间（Coyote Time）**。当下功能是能跑了，但你不知道行家管它叫什么、搜资料该搜哪个词、下一步又会在哪里踩坑。

**`unblur`** 不拖慢一秒钟的开发节奏，只在 AI 动手前用两三行点破<strong>“你刚刚点的这杯，真名叫什么”</strong>。

### 装上之前 vs. 装上之后

<table>
<tr>
<th width="50%">没装 <code>unblur</code></th>
<th width="50%">装了 <code>unblur</code></th>
</tr>
<tr>
<td valign="top">

**你：** *“刚走下平台边缘时按跳跃总感觉失灵。”*

**AI：** *“好的！我在 `PlayerController.ts` 里加了一个 100ms 计时器，离开地面后短时间内依然能起跳。”*

❌ 代码跑通了，但下次遇到同类问题还是只能瞎描述。

</td>
<td valign="top">

**你：** *“刚走下平台边缘时按跳跃总感觉失灵。”*

**AI:**
> **Unblurred：** 你说的正是 **Coyote Time（土狼时间）** —— 离开平台边缘后的短暂起跳宽限窗口。  
> **Approach：** 直接在 `PlayerController.ts` 里加一个 `100ms` 倒计时器来实现。

*（不卡顿确认，立刻开始改代码）*

> **Radar（接下来很快会碰到的坑）：**
> - **Jump Buffering（跳跃输入缓冲）：** 落地前提前几帧按跳如果不先存起来，玩家还是会觉得按键吞输入。
> - **Variable Jump Height（可变跳跃高度）：** 固定起跳初速度会让轻点一下和长按跳得一样高，手感很难精细控制。

✅ 同样的开发速度 + 地道的行业黑话 + 提前看清下一道坎。

</td>
</tr>
</table>

---

## 真的有用吗？——我们实测了

我们把同样的新手式需求分别交给开启和关闭 `unblur` 的 Claude Code，各运行 12 次：网页游戏、像素画、图像生成共 4 个任务，每个任务 3 次，模型为 Claude Opus 5.5。

<p align="center">
  <img src="../assets/results.zh-CN.svg" alt="条形图。修好 bug：使用 12/12，不使用 12/12。说出正式术语：使用 12/12，不使用 4/12。写代码前的 Unblurred 提示：使用 12/12，不使用 0/12。Radar：使用 12/12，不使用 0/12。" width="820" />
</p>

- **修 bug 的能力没有变。** 两边都是 12 次里修好 12 次。
- **名字只有开启 `unblur` 才会出现。** 开启时 12 次全部说出了正式术语；关闭时只有 4 次，而且其中 3 次是因为术语本来就是代码里的参数名（`guidance_scale`）。
- **不需要时它保持安静。** 只改一行颜色的需求，以及已经用了准确术语的需求，合计运行 6 次，`Unblurred` 提示一次都没有出现。
- **不是免费的。** 回复变长 17%（179 → 209 词），每次运行成本约增加 18%。

`/glossary`、“深入讲讲”这类按需调用的功能，另外用 [NVIDIA SkillEvaluator](https://github.com/NVIDIA/SkillEvaluator) 的 Tier 3 做了测量：让真实的智能体分别在有技能和没有技能的情况下运行，并对两边打分。

| 6 个用例 × 5 次 | 没有技能 | 使用 `unblur` 技能 |
| :--- | :---: | :---: |
| 达成用户目标 | 25/30 | **30/30** |
| 有效性（Effectiveness） | 90.6% | **100.0%** |
| 综合得分（Skill Lift） | 96.9% | **100.0%**（+3.1 分） |
| 需要时加载了技能 | 不适用 | 25/25 |
| 不需要时加载了技能 | 不适用 | 0/5 |
| 消耗 token | 232 万 | 342 万（+47%） |

结论是 **PASS**。不过实话实说：现在的模型只要你**直接开口**要术语表，没有技能也做得不错（96.9%）。所以按需功能的提升幅度不大，没有达到 SkillEvaluator 认定“明显提升”的 +5 分。更大的效果在上面那张图里：**不用你问**，它就把名字告诉你。

样本量不大：图表每组 12 次，SkillEvaluator 6 个用例，只测了一个模型。测量方法、用例、局限和复现命令见 [docs/evaluation.md](./evaluation.md)（英文）。

---

## 30 秒快速安装

按你顺手的 AI 工具选一行命令即可。Windsurf、Cline、GitHub Copilot 等完整适配说明请见 [**INSTALL.md**](../INSTALL.md) 和 [**工具适配矩阵**](./agent-portability.md)。

### Google Antigravity（`agy` CLI / IDE / App）
一条命令同时开启常驻提示以及 `/glossary`、`/unblur-quiz`、`/unblur-help`：
```bash
agy plugin install https://github.com/agdal1125/unblur
```
> **团队共用：** 把整个目录放进项目里的 `.agents/plugins/unblur/` 并提交，团队成员打开即用。

### Claude Code
直接从内置 Marketplace 安装，`SessionStart` 钩子会自动加载常驻规则，无需手动改 `CLAUDE.md`：
```text
/plugin marketplace add agdal1125/unblur
/plugin install unblur@unblur
```
*（如在不使用插件钩子的环境中，可将 [`adapters/claude/CLAUDE.snippet.md`](../adapters/claude/CLAUDE.snippet.md) 追加到 `CLAUDE.md`。）*

### Gemini CLI
1. 作为扩展安装，会自动加载 `adapters/gemini/GEMINI.md`：
   ```bash
   gemini extensions install https://github.com/agdal1125/unblur
   ```
2. *（可选：`/glossary` 快捷指令）* 把 [`adapters/gemini/commands/glossary.toml`](../adapters/gemini/commands/glossary.toml) 复制到 `~/.gemini/commands/glossary.toml`。

### Cursor
1. 把 [`adapters/cursor/unblur.mdc`](../adapters/cursor/unblur.mdc) 复制到 `.cursor/rules/unblur.mdc`（已默认开启 `alwaysApply: true`）。
2. 把 `skills/` 下的目录放进 `.agents/skills/` 即可解锁 `/glossary`、`/unblur-quiz` 和 `/unblur-help`。

### 通用 Agent Skills（`npx skills`）
支持所有兼容 [Agent Skills](https://agentskills.io) 的开发工具：
```bash
npx skills add agdal1125/unblur
```
*（如果想让日常对话也自动点拨术语，可以把 [`rules/AGENTS.md`](../rules/AGENTS.md) 复制到工作区的 `AGENTS.md`。）*

---

## 怎么用？和平时一样写需求就行

装好之后，**完全不用改变你的提问习惯。**

### 1. 照常聊需求（自动悄悄提点）
- 不管用中文、英文、韩文还是日文提问，都会用你的语言回答，同时附带方便搜索的英文标准行话。
- **动手前两三行点破：** 只有当你用大白话或现象描述需求时，才会在写代码前用不到 3 行点出真名，然后**立刻开写**。只有遇到两种完全不同的路线需要拍板（比如 *即时命中 Hitscan* vs *飞行弹道 Projectile*），才会出 1–2 道选择题让你选。
- **写完后顺手预警：** 每做完一个像样的功能或修完一个根因 Bug，用一两句点出眼前这段代码往下走很快会撞上的 1–2 个真实瓶颈。
- **内行提问不啰嗦：** 当你已经用了准确术语，或者只是改个小细节时，它全程保持安静，绝不刷屏。

### 2. 把今天学到的词收进笔记本（`/glossary`）
开发告一段落时，敲一句：
```text
/glossary
```
*（或者说“整理一下刚才学到的词” / `extract terms`）*

`unblur` 会回看刚才的对话和 `git diff`，过滤掉太基础的编程常识，只把真正值钱的领域词整理成一张 4 列表格，并自动去重存进项目根目录的 **`GLOSSARY.md`**：

| 你原本的口头描述 | 实际落地的代码机制 | 业内正式叫法 | 下次可以直接这么问 |
| :--- | :--- | :--- | :--- |
| “刚走下边缘时按跳跃没反应” | 在 `PlayerController.ts` 加入 100ms 宽限计时器 | **Coyote Time（土狼时间）** | `"Add 100ms coyote time to the jump controller"` |

> **绝不乱改项目文件：** 平时写代码时，只要根目录有 `GLOSSARY.md`，AI 只会顺手看一眼，**跳过你已经掌握的词不重复解释**，但绝不会擅自新建或修改任何文件——只有你亲自输入 `/glossary` 才会写入。

### 3. 遇到好奇的词再深挖（`"深入讲讲"`）& 调节强度与测验
默认严格遵守<strong>“每个概念最多两句话”</strong>，绝不长篇大论说教。真的对某个词感兴趣时，再问一句：
```text
深入讲讲 Jump Buffering（go deeper on Jump Buffering）
```
它会直接指着你项目里的具体代码行，把为什么会出问题、核心逻辑、替代方案以及该搜什么关键词讲得清清楚楚。

- **随时调节提示强度或静音：** `/unblur lite`（只做动手前点名） · `/unblur full`（默认） · `/unblur deep`（顺带附一句方案权衡） · `/unblur off`（本次会话暂停）
- **自测复习与命令速查：** `/unblur-quiz`（基于你的 `GLOSSARY.md` 出 3 道代码题） · `/unblur-help`（命令速查表与已解锁词数）

---

## 为什么拆成两层？

你不可能在连“土狼时间”存在都不知道的时候，主动去点开一个“术语科普插件”。所以 `unblur` 把它拆成了轻轻的两层：

```text
第一层 · 轻声提点的搭档（<400 tokens）
└── rules/AGENTS.md（以及 Gemini / Cursor / CLAUDE.md 适配）
    平时静静待命，只有听到模糊描述时才用 2–3 行点出真名。

第二层 · 复盘时才翻开的生词本（平时零开销）
├── skills/unblur/SKILL.md       → 整理表格、强度切换(/unblur)、结合代码的深度拆解
├── skills/glossary/SKILL.md     → /glossary 专用指令
├── skills/unblur-quiz/SKILL.md  → /unblur-quiz 基于项目代码的 3 题速测
└── skills/unblur-help/SKILL.md  → /unblur-help 命令速查与词库状态
```

---

## 真实对话示例

- [2D 平台跳跃 & 多人射击开发实录（英文）](../examples/game-dev-session.md)（*Coyote Time*、*Jump Buffering*、*Hitscan vs. Projectile*、*CCD*）
- [支付防重 & 分布式后端实录（英文）](../examples/distributed-realtime-session.md)（*Idempotency Key*、*Transactional Outbox*、*In-Flight Deduplication Lock*）

---

## 校验与参与贡献

零第三方运行依赖。装有 Node.js 18+ 即可一键检查配置文件、`<400` token 预算、各平台规则同步、四国语言文档链接以及 `agy plugin validate --strict`：

```bash
node scripts/validate.mjs
```

想自己复现效果测量，请看 [docs/evaluation.md](./evaluation.md)。用例放在 [`evals/always-on/`](https://github.com/agdal1125/unblur/tree/main/evals/always-on) 和 [`skills/unblur/evals/`](https://github.com/agdal1125/unblur/tree/main/skills/unblur/evals)。

欢迎提交 PR，尤其是给 [`skills/glossary/references/domain-calibration-examples.md`](../skills/glossary/references/domain-calibration-examples.md) 补充更多行业的地道示例！

---

## 开源协议

MIT — 详见 [LICENSE](../LICENSE)
