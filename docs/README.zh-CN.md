<p align="center">
  <img src="../assets/logo.svg" alt="Unblur logo" width="84" />
</p>

<h1 align="center">unblur</h1>

<p align="center">
  <strong>把模糊的直觉，变成行家的底气。</strong><br />
  在 AI 写代码之前，用一行告诉你它把你的话<strong>理解成了哪个术语</strong>。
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
  <img alt="Rule Overhead: <150 tokens" src="https://img.shields.io/badge/常驻开销-%3C150%20tokens-22c55e" />
</p>

<p align="center">
  <img src="../promo/sns-cartoon/zh/cut-1.jpg" alt="六格漫画 1：太懂事的咖啡师陷阱。顾客只说“来一杯冰的、甜甜的、加牛奶的咖啡”，咖啡师就端来一杯冰香草拿铁。" width="49%" />
  <img src="../promo/sns-cartoon/zh/cut-2.jpg" alt="六格漫画 2：现在的 AI 也很懂事。它在心里把“跳跃总感觉失灵”换成土狼时间，再悄悄把代码改好。" width="49%" />
</p>

---

## “太懂事的咖啡师”陷阱

常去的那家咖啡店，咖啡师很会察言观色。你只说一句“来一杯冰的、甜甜的、加牛奶的咖啡”，他就端出一杯冰香草拿铁。

现在的 AI 也是这样干活的。它先在心里把你含糊的说法换成专业术语，再按那个术语去做。你说<em>“刚走下平台边缘时按跳跃总感觉失灵”</em>，AI 就把这句话理解成**土狼时间（Coyote Time）**，然后悄悄把代码改好。你的话被换成了哪个术语，你是看不到的。

看起来很省事，其实有两个陷阱。

<p align="center">
  <img src="../promo/sns-cartoon/zh/cut-3.jpg" alt="六格漫画 3：陷阱 1，猜对了你也学不到东西。bug 修好了，可是不知道名字，第二天还是只能含糊地描述。" width="49%" />
  <img src="../promo/sns-cartoon/zh/cut-4.jpg" alt="六格漫画 4：陷阱 2，猜错了你只能干着急。看不到 AI 把你的话理解成了什么，也就说不出哪里不对。" width="49%" />
</p>

### 陷阱 1：猜对了，你也学不到东西

AI 理解对了，bug 就修好了。可是你知道的东西和昨天一样多。不知道菜单名的客人，换一家店还得从头比划半天。你不知道术语，就没法搜索，下次提同样的需求时还是只能含糊地描述。

### 陷阱 2：猜错了，你只能干着急

咖啡师端错了饮料，不知道菜单名的客人只能说“不是这个，是那个甜的”。AI 理解错的时候也一样。你看不到 AI 把你的话理解成了什么，所以不知道是哪里出了偏差。你也没有可以用来纠正的词，只能把同样的描述说得更长。

两个陷阱的原因是同一个。AI 在心里做的那次翻译，你看不到。

---

## `unblur` 把这次翻译摆到你面前

<p align="center">
  <img src="../promo/sns-cartoon/zh/cut-5.jpg" alt="六格漫画 5：unblur 把这次翻译摆到你面前。写代码之前，先用一行告诉你“Unblurred：你说的正是 Coyote Time（土狼时间）”。" width="49%" />
  <img src="../promo/sns-cartoon/zh/cut-6.jpg" alt="六格漫画 6：用法很简单。装上之后照常说话，用 /glossary 保存术语，再用 /unblur-quiz 复习。" width="49%" />
</p>

`unblur` 是一个装在 Claude Code、Antigravity、Gemini CLI、Cursor 等 AI 编程工具上的插件。装上之后，AI 会在写代码之前，先告诉你它把你的话理解成了哪个术语。

> **Unblurred：** 你说的正是 **Coyote Time（土狼时间）** —— 离开平台边缘后的短暂起跳宽限窗口。

这一行同时对付两个陷阱。

- **猜对了，名字就留下来了。** 下次你可以直接说“加一个 100ms 的 coyote time”。写完之后，AI 还会点出这段代码接下来会碰到的 1–2 个问题的名字。
- **猜错了，第一行就能看出来。** 术语后面带着一句简短的解释，所以哪怕是第一次见到这个词，你也能看出它和你的症状对不上。你能看到偏差出在哪里，一句话就能纠正。
- **路线完全分岔时，先问再做。** 如果有两种以上互不兼容的设计都说得通，AI 不会猜，而是先出 1–2 道选择题。

其他情况下，它不反问，直接开工，也不讲课。

<p align="center">
  <img src="../assets/how-it-works.zh-CN.svg" alt="unblur 的工作方式：你描述症状，循环 1 在写代码前点出术语，循环 2 在写完后提示下一个瓶颈，循环 3 在你需要时把术语存进 GLOSSARY.md。下次你就能直接用术语提需求。" width="820" />
</p>

下面两张表是为了说明行为而写的示例。实测结果在下一节。

### 猜对了，名字就留下来了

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

### 猜错了，一句话就能纠正

<table>
<tr>
<th width="50%">没装 <code>unblur</code></th>
<th width="50%">装了 <code>unblur</code></th>
</tr>
<tr>
<td valign="top">

**你：** *“跳跃老是按了没反应。”*

**AI：** *“好的！我修改了 `PlayerController.ts` 里的跳跃判定。”*

**你：** *“还是没反应啊。”*

**AI：** *“我把宽限时间加到了 150ms。”*

❌ 你不知道 AI 把你的话理解成了什么，也就说不出哪里不对。

</td>
<td valign="top">

**你：** *“跳跃老是按了没反应。”*

**AI:**
> **Unblurred：** 你说的正是 **Coyote Time（土狼时间）** —— 离开平台边缘后的短暂起跳宽限窗口。  
> **Approach：** 在 `PlayerController.ts` 里加一个 `100ms` 倒计时器。

**你：** *“不是平台边缘的问题。是快落地时按跳跃没反应。”*

**AI:**
> **Unblurred：** 那是 **Jump Buffering（跳跃输入缓冲）** —— 把落地前一瞬间按下的跳跃输入先记住一小会儿。  
> **Approach：** 在 `PlayerController.ts` 里加一个 `100ms` 的输入缓冲。

✅ 偏差在第一行就看得见，一句话就纠正了。你还多认识了两个术语。

</td>
</tr>
</table>

---

## 真的有用吗？我们实测了

我们把同样的新手式需求分别交给开启和关闭 `unblur` 的 Claude Code，各运行 12 次：网页游戏、像素画、图像生成共 4 个任务，每个任务 3 次，模型为 Claude Opus 5.5。

<p align="center">
  <img src="../assets/results.zh-CN.svg" alt="条形图。修好 bug：使用 12/12，不使用 12/12。说出正式术语：使用 12/12，不使用 4/12。写代码前的 Unblurred 提示：使用 12/12，不使用 0/12。Radar：使用 12/12，不使用 0/12。" width="820" />
</p>

- **修 bug 的能力没有变。** 两边都是 12 次里修好 12 次。
- **名字只有开启 `unblur` 才会出现。** 开启时 12 次全部说出了正式术语；关闭时只有 4 次，而且其中 3 次是因为术语本来就是代码里的参数名（`guidance_scale`）。
- **不需要时它基本保持安静。** 只改一行颜色的需求，以及已经用了准确术语的需求，合计运行 6 次。第一次测量中，`Unblurred` 提示一次都没有出现。规则缩短后重新测量，6 次中出现了 2 次，都是改颜色的需求。
- **不是免费的。** 回复变长 17%（179 → 209 词），每次运行成本约增加 18%。

这里说明一下，这次实测对应的是哪个陷阱。“有没有说出正式术语”测的是陷阱 1。陷阱 2 只测了前提。开启时 12 次全部在写代码前先说出了自己的理解，关闭时一次也没有。理解错了之后能多快纠正，目前还没有测。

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

**2026-12-10 重新测量。** 上面的图和表是 2026-12-08 的第一次测量。之后常驻规则缩短到了现在的长度，并重新测了两项。

- **规则缩短后，开发任务的结果不变。** 同样的 30 次运行里，两边都是 12 次修好 12 次。开启 `unblur` 时 12 次全部说出了正式术语，关闭时是 12 次里 5 次。
- **整个插件也达成了全部目标。** 用 SkillEvaluator 1.4.0 把钩子、常驻规则和 4 个技能一起加载，在 Docker 中运行了 60 次。开启插件的 30 次全部达成了用户目标，关闭时是 30 次里 23 次。
- **这次运行没有结论。** 关闭插件的一次运行，评判模型没能打分。SkillEvaluator 把这样的运行记为未完成，也不给出提升幅度。
- **也发现了一处要改的地方。** 用韩语要求整理术语的用例里，`glossary` 技能 5 次只加载了 1 次。5 次都达成了目标。
- **2026-12-12 又把规则缩短了一次。** 从约 317 token 缩到约 200 token，两条规则各运行 18 次。修好 bug、点出真正的术语、动手前的提示、Radar，两边都是 12/12。

样本量不大：图表每组 12 次，SkillEvaluator 6 个用例，只测了一个模型。测量方法、用例、局限和复现命令见 [docs/evaluation.md](./evaluation.md)（英文）。

---

## 30 秒快速安装

按你顺手的 AI 工具选一行命令即可。Windsurf、Cline、GitHub Copilot 等完整适配说明请见 [**INSTALL.md**](../INSTALL.md) 和 [**工具适配矩阵**](./agent-portability.md)。

### 接下来学什么

打开 `/unblur-panel` 的 **Review**，或输入 `/unblur-panel study`。每个领域至少保存两个术语后，按亲自使用过的不同术语数、保存数依次排序，最多显示三个领域。优先复习已到期的错题，也可以比较相关术语的用法。没有 Claude HUD 自动记录时，每次实际使用后可用 `/glossary used <Term>` 记录一次。使用两次后移出复习队列。统计在本地完成，内联文件包含术语表内容。

### Orca（侧边栏面板 & 聊天内联面板）
在 Orca 中，无论聊天窗口使用的是 Claude Code、Antigravity、Codex 还是 Gemini，都可以通过两种方式显示 Unblur 面板：
1. **在 Orca 聊天中内联打开：** 在聊天里输入 `/unblur-panel`，即可直接在回复中渲染可交互的术语、Radar 与复习面板。
2. **常驻侧边栏面板与状态栏：** 安装原生 Orca 插件：
```bash
orca plugin install https://github.com/agdal1125/unblur/tree/main/adapters/orca
```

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
- **理解错了怎么办：** 把症状用一句话再说一遍，它会用同样的格式给出新的理解。
- **写完后顺手预警：** 每做完一个像样的功能或修完一个根因 Bug，用一两句点出眼前这段代码往下走很快会撞上的 1–2 个真实瓶颈。
- **用过之前再提醒一次（Claude Code）：** 如果你又用现象描述了一个已保存、但还没在提示词里亲自用满两次的术语，它会用一行 `Recall` 再点出名字，并给出下次可以直接用的提示词。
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

> **绝不乱改项目文件：** 平时写代码时，只要根目录有 `GLOSSARY.md`，AI 只会顺手看一眼，**跳过你已经亲自用过的词不重复解释**，但绝不会擅自新建或修改任何文件——只有你亲自输入 `/glossary` 才会写入。

### 3. 遇到好奇的词再深挖（`"深入讲讲"`）& 调节强度与测验
默认严格遵守<strong>“每个概念最多两句话”</strong>，绝不长篇大论说教。真的对某个词感兴趣时，再问一句：
```text
深入讲讲 Jump Buffering（go deeper on Jump Buffering）
```
它会直接指着你项目里的具体代码行，把为什么会出问题、核心逻辑、替代方案以及该搜什么关键词讲得清清楚楚。

- **随时调节提示强度或静音：** `/unblur lite`（只做动手前点名） · `/unblur full`（默认） · `/unblur deep`（顺带附一句方案权衡） · `/unblur off`（本次会话暂停）
- **自测复习与命令速查：** `/unblur-quiz`（基于你的 `GLOSSARY.md` 最多出 3 道代码题） · `/unblur-help`（命令速查表与已解锁词数）

### 4. HUD、面板与全局术语表 (Claude Code & Orca)
在 Claude Code 中，输入框正上方会显示一行状态条；在 Orca 中，可通过 `adapters/orca` 添加常驻侧边栏面板与状态栏，或在 Orca 聊天中运行 `/unblur-panel` 直接内联显示可交互面板。
```text
unblur full · 12 terms · 3 due · ≈1.2k tok (0.8%)  [Save 2 new] [→ deep] [Glossary] [Hide]
```
- **Save N new:** 上一条回答点出的术语中若有尚未保存的，就会出现。点击即运行 `/glossary`。
- **全局术语表:** `/glossary` 除了写入项目的 `GLOSSARY.md`，还会写入 `~/.claude/unblur/GLOSSARY.md`。没有文件夹的会话里学到的术语也会保留，并能带到其他项目。
- **`/unblur-panel`:** 打开面板，查看术语列表、Radar 预告的术语、复习状态和 token 用量。点击术语会打开详情卡片，可在其中把提示词关键词填入输入框。
- **掌握度追踪:** 测验结果和你在提示词中亲自使用该术语的次数会追加到 `~/.claude/unblur/review.tsv`，术语依次标记为 ○ 新解锁 → ◐ 复习中 → ● 已掌握。保存为 `Blinding (盲法)` 的术语，写 `blinding` 或 `盲法` 都算使用。
- **token 数字是估算值。** 它估算的是每次请求附带的规则块、Unblurred / Radar 注释以及技能运行的用量。 单位是按价格折算的输入 token 当量（缓存输入 ×0.1，输出 ×5）。

---

## 为什么拆成两层？

你不可能在连“土狼时间”存在都不知道的时候，主动去点开一个“术语科普插件”。所以 `unblur` 把它拆成了轻轻的两层：

```text
第一层 · 轻声提点的搭档（<150 tokens）
└── rules/AGENTS.md（以及 Gemini / Cursor / CLAUDE.md 适配）
    平时静静待命，只有听到模糊描述时才用 2–3 行点出真名。

第二层 · 复盘时才翻开的生词本（平时零开销）
├── skills/unblur/SKILL.md       → 整理表格、强度切换(/unblur)、结合代码的深度拆解
├── skills/glossary/SKILL.md     → /glossary 专用指令
├── skills/unblur-quiz/SKILL.md  → /unblur-quiz 基于项目代码的 3 题速测
└── skills/unblur-help/SKILL.md  → /unblur-help 命令速查与词库状态

仅 Claude Code · HUD（模型 token 为 0）
└── adapters/claude/hooks/hud/   → 输入框上方的状态条和 /unblur-panel；不调用模型的本地代码
```

---

## 真实对话示例

- [2D 平台跳跃 & 多人射击开发实录（英文）](../examples/game-dev-session.md)（*Coyote Time*、*Jump Buffering*、*Hitscan vs. Projectile*、*CCD*）
- [支付防重 & 分布式后端实录（英文）](../examples/distributed-realtime-session.md)（*Idempotency Key*、*Transactional Outbox*、*In-Flight Deduplication Lock*）

---

## 校验与参与贡献

零第三方运行依赖。装有 Node.js 18+ 即可一键检查配置文件、`<150` token 预算、各平台规则同步、四国语言文档链接以及 `agy plugin validate --strict`：

```bash
node scripts/validate.mjs
```

HUD 的测试需要 `claude` CLI，单独运行：

```bash
npm run test:hud
```

想自己复现效果测量，请看 [docs/evaluation.md](./evaluation.md)。用例放在 [`evals/always-on/`](https://github.com/agdal1125/unblur/tree/main/evals/always-on) 和 [`skills/unblur/evals/`](https://github.com/agdal1125/unblur/tree/main/skills/unblur/evals)。

欢迎提交 PR，尤其是给 [`skills/glossary/references/domain-calibration-examples.md`](../skills/glossary/references/domain-calibration-examples.md) 补充更多行业的地道示例！

---

## 开源协议

MIT — 详见 [LICENSE](../LICENSE)
