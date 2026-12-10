<p align="center">
  <img src="../assets/logo.svg" alt="Unblur logo" width="84" />
</p>

<h1 align="center">unblur</h1>

<p align="center">
  <strong>あいまいな一言を、一生モノの専門力へ。</strong><br />
  AIでの開発スピードはそのままに、長い解説なしで「その分野の本当の言葉」が自然と身につきます。
</p>

<p align="center">
  <a href="../README.md">한국어</a> ·
  <a href="./README.en.md">English</a> ·
  <strong>日本語</strong> ·
  <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue.svg" />
  <img alt="Works With: Antigravity | Claude Code | Gemini CLI | Cursor" src="https://img.shields.io/badge/対応ツール-Antigravity%20%7C%20Claude%20Code%20%7C%20Gemini%20CLI%20%7C%20Cursor-0ea5e9" />
  <img alt="Rule Overhead: <400 tokens" src="https://img.shields.io/badge/常駐負荷-%3C400%20トークン-22c55e" />
</p>

<p align="center">
  <img src="../assets/why-unblur.ja.jpg" alt="カフェでメニュー名を知らないまま注文する場面と、AIコーディングで用語を知らないまま結果だけ受け取る場面を並べて比べたイラスト" width="820" />
</p>

---

## `unblur` とは？

`unblur` は、Claude Code・Antigravity・Gemini CLI・Cursor などの AI コーディングツールに追加するプラグインです。症状をざっくり伝えるだけで、AI は作業を止めずに、それが現場で何と呼ばれているのか、**正式な名前**を 2〜3 行で教えてくれます。

- **誰のため？** ゲーム、画像生成、決済、サーバーなど、初めての分野を AI と一緒に作る人。
- **何をしてくれる？** 作業の前に用語を示し（`Unblurred`）、作業の後に次につまずく点を知らせ（`Radar`）、呼び出すと出会った用語を `GLOSSARY.md` にまとめます。
- **何をしない？** 講義はしません。説明は 1 概念につき最大 2 文で、すでに正確な用語で依頼したときは何も付け足しません。

<p align="center">
  <img src="../assets/how-it-works.ja.svg" alt="unblur のしくみ：症状を伝えると、ループ 1 がコーディング前に名前を示し、ループ 2 がコーディング後に次のボトルネックを知らせ、ループ 3 が呼び出されたときに用語を GLOSSARY.md に保存します。次からは正式な用語で依頼できます。" width="820" />
</p>

---

## なぜ作ったのか？ — 「気を利かせすぎるバリスタ」の罠

ゲームの手触り、マルチ通信、音声処理、決済、UIアクセシビリティなど、初めての分野でAIと作っていると、今のAIは**察しが良すぎます。**

> カフェでメニュー名を知らないまま<em>「冷たくて甘くてミルクが入ったコーヒーください」</em>と頼んだら、バリスタが無言で**アイスバニララテ**をサッと出してくれるようなものです。  
> コーヒーは美味しいけれど、メニュー名を教えてもらえないので、明日別の店に行ってもまた長々と説明するしかありません。

AI開発もまったく同じです。「足場から落ちた直後にジャンプが抜ける感じ」と伝えれば、AIはそれが現場で<strong>コヨーテタイム（Coyote Time）</strong>と呼ばれていることを黙ったまま、動くコードだけ書いてくれます。その場は動いても、名前を知らないから調べられないし、次につまずく場所も見えません。

<strong>`unblur`</strong>は、開発の手を一切止めずに、たった2〜3行で<strong>「今あなたが頼んだメニューの本当の名前」</strong>をそっと教えてくれます。

### 導入前と導入後

<table>
<tr>
<th width="50%"><code>unblur</code> なし</th>
<th width="50%"><code>unblur</code> あり</th>
</tr>
<tr>
<td valign="top">

**あなた:** *「足場の端から落ちた直後にジャンプが反応しない感じ」*

**AI:** *「直しました！`PlayerController.ts` に地面を離れてから100msだけジャンプできるタイマーを入れました。」*

❌ コードは動くけれど、次に同じ話をする時も説明が長いまま。

</td>
<td valign="top">

**あなた:** *「足場の端から落ちた直後にジャンプが反応しない感じ」*

**AI:**
> **Unblurred:** それは **Coyote Time（コヨーテタイム）** — 足場を離れた直後でもジャンプを受け付ける猶予時間のことです。  
> **Approach:** `PlayerController.ts` に `100ms` のタイマーを入れてすぐ直します。

*（確認待ちせず、そのまま実装スタート）*

> **Radar（次にぶつかりやすいポイント）:**
> - **Jump Buffering（ジャンプバッファリング）:** 着地の一瞬前に押したジャンプを覚えておかないと、今度は着地時の反応が鈍く感じます。
> - **Variable Jump Height（可変ジャンプ高度）:** 初速を固定したままだと、チョン押しでも長押しでも同じ高さまで飛んでしまいます。

✅ 開発スピードそのまま ＋ 現場の共通言語 ＋ 次の課題まで先読み。

</td>
</tr>
</table>

---

## 本当に効果はある？ — 実際に測りました

初心者が言いそうな依頼を、`unblur` ありの Claude Code と、なしの Claude Code に、同じ条件で 12 回ずつ実行させました。Web ゲーム・ドット絵・画像生成のタスク 4 件を 3 回ずつ、モデルは Claude Opus 5.5 です。

<p align="center">
  <img src="../assets/results.ja.svg" alt="棒グラフ。バグ修正：あり 12/12、なし 12/12。正式な用語の提示：あり 12/12、なし 4/12。コーディング前の Unblurred メモ：あり 12/12、なし 0/12。Radar：あり 12/12、なし 0/12。" width="820" />
</p>

- **直す力は変わりません。** どちらも 12 回中 12 回、バグを修正しました。
- **名前は `unblur` があるときだけ出てきます。** ありの場合は 12 回すべてで正式な用語を示し、なしの場合は 4 回だけでした。その 4 回のうち 3 回は、用語がすでにコード内のパラメータ名（`guidance_scale`）として書かれていたケースです。
- **不要なときは黙っています。** 色を 1 行変えるだけの依頼と、すでに正確な用語を使った依頼を合わせて 6 回実行しましたが、`Unblurred` のメモは一度も出ませんでした。
- **タダではありません。** 返答は 17% 長くなり（179 → 209 語）、1 回あたりの費用は約 18% 増えました。

`/glossary` や「もっと詳しく」などの呼び出し型の機能は、[NVIDIA SkillEvaluator](https://github.com/NVIDIA/SkillEvaluator) の Tier 3 で別に測りました。実際のエージェントをスキルあり・なしで動かし、両方を採点する方式です。

| 6 ケース × 5 回 | スキルなし | `unblur` スキルあり |
| :--- | :---: | :---: |
| ユーザーの目的を達成 | 25/30 | **30/30** |
| 有効性（Effectiveness） | 90.6% | **100.0%** |
| 総合スコア（Skill Lift） | 96.9% | **100.0%**（+3.1 ポイント） |
| 必要なときにスキルが起動 | 該当なし | 25/25 |
| 不要なときにスキルが起動 | 該当なし | 0/5 |
| 使用トークン | 232 万 | 342 万（+47%） |

判定は **PASS** です。ただし正直に言うと、最近のモデルは「用語をまとめて」と**直接頼めば**スキルなしでも十分こなします（96.9%）。そのため呼び出し型機能の伸びは小さく、SkillEvaluator が明確な向上とみなす +5 ポイントには届きません。より大きな効果は上のグラフにあります。**頼まなくても**名前を教えてくれる点です。

サンプルは小さめです。グラフは片側 12 回、SkillEvaluator は 6 ケース、モデルは 1 種類です。測定方法・ケース・限界・再実行コマンドは [docs/evaluation.md](./evaluation.md)（英語）にあります。

---

## 30秒インストール

お使いのAIツールに合わせて実行してください。Windsurf・Cline・GitHub Copilot を含む全ツールの手順は [**INSTALL.md**](../INSTALL.md) と [**対応ツール一覧**](./agent-portability.md) にまとめています。

### Google Antigravity（`agy` CLI / IDE / App）
これ1つで、常駐ガイドと `/glossary`・`/unblur-quiz`・`/unblur-help` がすべて有効になります。
```bash
agy plugin install https://github.com/agdal1125/unblur
```
> **チームで使う場合:** リポジトリをプロジェクト内の `.agents/plugins/unblur/` に置くだけで全員に適用されます。

### Claude Code
内蔵マーケットプレイスから追加すると `SessionStart` フックが自動起動し、手動で `CLAUDE.md` を編集しなくても普段の会話で動作します。
```text
/plugin marketplace add agdal1125/unblur
/plugin install unblur@unblur
```
*（フックを使わない場合は [`adapters/claude/CLAUDE.snippet.md`](../adapters/claude/CLAUDE.snippet.md) を `CLAUDE.md` に追記してください。）*

### Gemini CLI
1. 拡張機能としてインストールすると `adapters/gemini/GEMINI.md` が自動で読み込まれます。
   ```bash
   gemini extensions install https://github.com/agdal1125/unblur
   ```
2. *（任意：`/glossary` コマンド）* [`adapters/gemini/commands/glossary.toml`](../adapters/gemini/commands/glossary.toml) を `~/.gemini/commands/glossary.toml` にコピーします。

### Cursor
1. [`adapters/cursor/unblur.mdc`](../adapters/cursor/unblur.mdc) を `.cursor/rules/unblur.mdc` にコピーします（`alwaysApply: true` 設定済み）。
2. `skills/` 内のフォルダを `.agents/skills/` にコピーすると `/glossary` や `/unblur-quiz`、`/unblur-help` も使えます。

### 汎用 Agent Skills（`npx skills`）
[Agent Skills](https://agentskills.io) 対応ツール全般で使えます。
```bash
npx skills add agdal1125/unblur
```
*（普段の会話から自動で効かせたい場合は、[`rules/AGENTS.md`](../rules/AGENTS.md) をワークスペースの `AGENTS.md` にコピーしてください。）*

---

## 使い方：いつもの調子で話すだけ

入れたあとは、**プロンプトの書き方を変える必要はありません。**

### 1. 普段どおりお願いする（勝手にサポート）
- 日本語・韓国語・英語・中国語のどれで話しかけても、あなたの言語で答えつつ検索しやすい英語の正式名称を添えます。
- **作る前の3行メモ:** ざっくりした感覚ベースのお願いのときだけ、2〜3行で本当の名前を示して**待たずに作り始めます。** 方針が真っ二つに分かれるとき（例：*即着弾（Hitscan）* vs *弾丸物理（Projectile）*）だけ1〜2問の選択式で聞きます。
- **作ったあとの先読みヒント:** 大きな機能やバグ修正のあと、書いたコードのすぐ先に待ち構えているリアルな課題を1〜2個、各1文で教えてくれます。
- **もう知っているときは黙って実行:** 正しい用語で指示したときや細かな修正では、余計なことは一切言いません。

### 2. 今日覚えた言葉を1枚にまとめる（`/glossary`）
作業が一区切りついたら、こう打ってみてください。
```text
/glossary
```
*（または「今日学んだ用語をまとめて」 / `extract terms`）*

直近の会話と変更箇所から基礎的すぎる単語を外し、4列の表に整理したうえでプロジェクト直下の **`GLOSSARY.md`** に重複なく貯めてくれます。

| 最初に伝えた感覚 | 実際に作った仕組み | 現場の正式名称 | 次から使えるプロンプト |
| :--- | :--- | :--- | :--- |
| 「端から落ちた直後にジャンプが抜ける」 | `PlayerController.ts` に100msの猶予タイマーを追加 | **Coyote Time（コヨーテタイム）** | `"Add 100ms coyote time to the jump controller"` |

> **勝手にファイルを散らかしません:** 普段の作業中は `GLOSSARY.md` があればサッと目を通して*すでに覚えた言葉を繰り返さない*だけ。あなたが `/glossary` を呼ぶまで、ファイルを作ったり書き換えたりは一切しません。

### 3. 気になった言葉だけ深掘りする（`"もっと詳しく"`）・強さ調整＆クイズ
普段は<strong>「1つの概念につき2文まで」</strong>を厳守しています。気になったものがあればこう聞いてください。
```text
Jump Buffering についてもっと詳しく教えて（go deeper on Jump Buffering）
```
いま書いている**自分のコードの該当行**を直接指しながら、防げる不具合・仕組みの芯・別パターン・検索キーワードを端的にまとめてくれます。

- **表示レベルの切り替え・一時停止:** `/unblur lite`（Loop 1のみ） · `/unblur full`（標準） · `/unblur deep`（トレードオフ一言追加） · `/unblur off`（このセッション中は停止）
- **定着クイズ・コマンド一覧:** `/unblur-quiz`（`GLOSSARY.md` から3問のコード紐づけクイズ） · `/unblur-help`（コマンド一覧＆登録済み用語数）

---

## なぜ2層に分かれているのか？

知らない言葉なのに「単語を教えてくれる機能を開いて」と自分から呼ぶのは無理があります。だから `unblur` は2層にしました。

```text
1層目 · そっと耳打ちしてくれる相棒（400トークン未満）
└── rules/AGENTS.md（+ Gemini / Cursor / CLAUDE.md アダプター）
    普段は静かに待機し、表現がふわっとしている時だけ2〜3行で名前を教えてくれます。

2層目 · 必要なときだけ開く単語帳（普段の負荷はゼロ）
├── skills/unblur/SKILL.md       → 用語まとめ、レベル切替(/unblur)、自分のコードに沿った深掘り
├── skills/glossary/SKILL.md     → /glossary 専用コマンド
├── skills/unblur-quiz/SKILL.md  → /unblur-quiz 自分のコードに基づく3問クイズ
└── skills/unblur-help/SKILL.md  → /unblur-help コマンド一覧＆状態確認
```

---

## 実例ログ

- [2Dプラットフォーマー＆マルチプレイヤーシューター例（英語）](../examples/game-dev-session.md)（*Coyote Time*, *Jump Buffering*, *Hitscan vs. Projectile*, *CCD*）
- [決済二重防止＆バックエンド例（英語）](../examples/distributed-realtime-session.md)（*Idempotency Key*, *Transactional Outbox*, *In-Flight Deduplication Lock*）

---

## 検証とコントリビュート

外部ライブラリは不要です。Node.js 18+ があれば、マニフェスト・`<400` トークン上限・アダプター同期・4言語ドキュメントのリンク・`agy plugin validate --strict` を一括チェックできます。

```bash
node scripts/validate.mjs
```

効果測定を自分で再実行するには [docs/evaluation.md](./evaluation.md) を参照してください。ケースは [`evals/always-on/`](https://github.com/agdal1125/unblur/tree/main/evals/always-on) と [`skills/unblur/evals/`](https://github.com/agdal1125/unblur/tree/main/skills/unblur/evals) にあります。

[`skills/glossary/references/domain-calibration-examples.md`](../skills/glossary/references/domain-calibration-examples.md) への新しい分野の例の追加も大歓迎です！

---

## ライセンス

MIT — [LICENSE](../LICENSE)
