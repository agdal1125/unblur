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

---

## なぜ作ったのか？ — 「気を利かせすぎるバリスタ」の罠

ゲームの手触り、マルチ通信、音声処理、決済、UIアクセシビリティなど、初めての分野でAIと作っていると、今のAIは**察しが良すぎます。**

> カフェでメニュー名を知らないまま*「冷たくて甘くてミルクが入ったコーヒーください」*と頼んだら、バリスタが無言で**アイスバニララテ**をサッと出してくれるようなものです。  
> コーヒーは美味しいけれど、メニュー名を教えてもらえないので、明日別の店に行ってもまた長々と説明するしかありません。

AI開発もまったく同じです。「足場から落ちた直後にジャンプが抜ける感じ」と伝えれば、AIはそれが現場で**コヨーテタイム（Coyote Time）**と呼ばれていることを黙ったまま、動くコードだけ書いてくれます。その場は動いても、名前を知らないから調べられないし、次につまずく場所も見えません。

**`unblur`**は、開発の手を一切止めずに、たった2〜3行で**「今あなたが頼んだメニューの本当の名前」**をそっと教えてくれます。

### 導入前と導入後

<table>
<tr>
<th width="50%"><code>unblur</code> なし</th>
<th width="50%"><code>unblur</code> あり</th>
</tr>
<tr>
<td>

**あなた:** *「足場の端から落ちた直後にジャンプが反応しない感じ」*

**AI:** *「直しました！`PlayerController.ts` に地面を離れてから100msだけジャンプできるタイマーを入れました。」*

❌ コードは動くけれど、次に同じ話をする時も説明が長いまま。

</td>
<td>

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
普段は**「1つの概念につき2文まで」**を厳守しています。気になったものがあればこう聞いてください。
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

[`skills/unblur/references/domain-calibration-examples.md`](../skills/unblur/references/domain-calibration-examples.md) への新しい分野の例の追加も大歓迎です！

---

## ライセンス

MIT — [LICENSE](../LICENSE)
