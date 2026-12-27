<p align="center">
  <img src="../assets/logo.svg" alt="Unblur logo" width="84" />
</p>

<h1 align="center">unblur</h1>

<p align="center">
  <strong>あいまいな一言を、一生モノの専門力へ。</strong><br />
  AI があなたの言葉を<strong>どの用語として受け取ったのか</strong>を、コードを書く前に 1 行で見せます。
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
  <img alt="Rule Overhead: <150 tokens" src="https://img.shields.io/badge/常駐負荷-%3C150%20トークン-22c55e" />
</p>

<p align="center">
  <img src="../promo/sns-cartoon/ja/cut-1.jpg" alt="6コマ漫画 1：気を利かせすぎるバリスタの罠。「冷たくて甘い、ミルク入りのコーヒー」と言うだけで、バリスタがアイスバニララテを出します。" width="49%" />
  <img src="../promo/sns-cartoon/ja/cut-2.jpg" alt="6コマ漫画 2：今の AI も察しがいい。「ジャンプが反応しない」という言葉を AI が頭の中でコヨーテタイムに置き換え、黙ってコードを直します。" width="49%" />
</p>

---

## 「気を利かせすぎるバリスタ」の罠

行きつけのカフェのバリスタは察しがいい人です。「冷たくて甘い、ミルク入りのコーヒーをください」と言うだけで、アイスバニララテが出てきます。

今の AI も同じように働きます。あいまいな言葉を頭の中で専門用語に置き換え、その用語どおりに作業します。<em>「足場の端から落ちた直後にジャンプが反応しない感じ」</em>と伝えると、AI はそれを<strong>コヨーテタイム（Coyote Time）</strong>だと受け取り、黙ってコードを直します。自分の言葉がどの用語に置き換えられたのかは、こちらには見えません。

便利に見えますが、罠が 2 つあります。

<p align="center">
  <img src="../promo/sns-cartoon/ja/cut-3.jpg" alt="6コマ漫画 3：罠 1、当たっていても何も身につかない。バグは直っても名前を知らないので、次の日も同じようにあいまいに頼みます。" width="49%" />
  <img src="../promo/sns-cartoon/ja/cut-4.jpg" alt="6コマ漫画 4：罠 2、外れるともどかしい。AI が何だと受け取ったのか見えないので、何が違うのかも伝えられません。" width="49%" />
</p>

### 罠 1. 当たっていても、何も身につかない

AI が正しく受け取れば、バグは直ります。けれど、自分の知識は昨日のままです。メニュー名を知らない客は、別の店でまた長々と説明することになります。用語を知らなければ検索もできず、次も同じ依頼を同じようにあいまいに伝えるしかありません。

### 罠 2. 外れると、もどかしい

バリスタが違う飲み物を出してきたとき、メニュー名を知らない客は「これじゃなくて、あの甘いやつです」としか言えません。AI が受け取り違えたときも同じです。AI が自分の言葉を何だと受け取ったのかが見えないので、どこでずれたのか分かりません。直すための言葉もないので、同じ説明をさらに長く繰り返すことになります。

2 つの罠の原因は同じです。AI が頭の中で行った翻訳が、こちらには見えません。

---

## `unblur` はその翻訳を見せます

<p align="center">
  <img src="../promo/sns-cartoon/ja/cut-5.jpg" alt="6コマ漫画 5：unblur はその翻訳を見せます。コードを書く前に「Unblurred: それは Coyote Time（コヨーテタイム）」と 1 行で伝えます。" width="49%" />
  <img src="../promo/sns-cartoon/ja/cut-6.jpg" alt="6コマ漫画 6：使い方はかんたん。入れたらいつもどおり話し、/glossary で用語を保存し、/unblur-quiz でおさらいします。" width="49%" />
</p>

`unblur` は、Claude Code・Antigravity・Gemini CLI・Cursor などの AI コーディングツールに追加するプラグインです。入れておくと、AI はコードを書く前に、あなたの言葉をどの用語として受け取ったのかを先に伝えます。

> **Unblurred:** それは **Coyote Time（コヨーテタイム）** — 足場を離れた直後でもジャンプを受け付ける猶予時間のことです。

この 1 行が、2 つの罠の両方に効きます。

- **当たっていれば、名前が残ります。** 次からは「100ms の coyote time を入れて」と頼めます。作業が終わると、このコードが次にぶつかる問題の名前も 1〜2 個伝えます。
- **外れていれば、最初の 1 行で分かります。** 用語には短い説明が付いているので、初めて見る用語でも、自分の症状と違うことに気づけます。どこでずれたのかが見えるので、1 文で直せます。
- **方針が完全に分かれるときは、先に聞きます。** 両立しない設計が 2 つ以上当てはまる依頼では、推測せずに選択式の質問を 1〜2 問します。

それ以外は、聞き返さずにすぐ作業します。講義もしません。

<p align="center">
  <img src="../assets/how-it-works.ja.svg" alt="unblur のしくみ：症状を伝えると、ループ 1 がコーディング前に名前を示し、ループ 2 がコーディング後に次のボトルネックを知らせ、ループ 3 が呼び出されたときに用語を GLOSSARY.md に保存します。次からは正式な用語で依頼できます。" width="820" />
</p>

下の 2 つの表は、動作を示すために作った例です。測定結果は次の節にあります。

### 当たっていれば、名前が残ります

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

### 外れていれば、1 文で直せます

<table>
<tr>
<th width="50%"><code>unblur</code> なし</th>
<th width="50%"><code>unblur</code> あり</th>
</tr>
<tr>
<td valign="top">

**あなた:** *「ジャンプがたまに反応しない」*

**AI:** *「直しました！`PlayerController.ts` のジャンプ判定を修正しました。」*

**あなた:** *「まだ反応しないんだけど」*

**AI:** *「猶予時間を 150ms に延ばしました。」*

❌ AI が自分の言葉を何だと受け取ったのか分からないので、何が違うのかも伝えられません。

</td>
<td valign="top">

**あなた:** *「ジャンプがたまに反応しない」*

**AI:**
> **Unblurred:** それは **Coyote Time（コヨーテタイム）** — 足場を離れた直後でもジャンプを受け付ける猶予時間のことです。  
> **Approach:** `PlayerController.ts` に `100ms` のタイマーを入れます。

**あなた:** *「足場の端の話じゃない。着地の直前に押すと反応しないんだ」*

**AI:**
> **Unblurred:** それは **Jump Buffering（ジャンプバッファリング）** — 着地の直前に押したジャンプ入力を、少しのあいだ覚えておく手法です。  
> **Approach:** `PlayerController.ts` に `100ms` の入力バッファを入れます。

✅ ずれが最初の 1 行に見えたので、1 文で直せました。用語も 2 つ手に入りました。

</td>
</tr>
</table>

---

## 本当に効果はある？実際に測りました

初心者が言いそうな依頼を、`unblur` ありの Claude Code と、なしの Claude Code に、同じ条件で 12 回ずつ実行させました。Web ゲーム・ドット絵・画像生成のタスク 4 件を 3 回ずつ、モデルは Claude Opus 5.5 です。

<p align="center">
  <img src="../assets/results.ja.svg" alt="棒グラフ。バグ修正：あり 12/12、なし 12/12。正式な用語の提示：あり 12/12、なし 4/12。コーディング前の Unblurred メモ：あり 12/12、なし 0/12。Radar：あり 12/12、なし 0/12。" width="820" />
</p>

- **直す力は変わりません。** どちらも 12 回中 12 回、バグを修正しました。
- **名前は `unblur` があるときだけ出てきます。** ありの場合は 12 回すべてで正式な用語を示し、なしの場合は 4 回だけでした。その 4 回のうち 3 回は、用語がすでにコード内のパラメータ名（`guidance_scale`）として書かれていたケースです。
- **不要なときは、ほぼ黙っています。** 色を 1 行変えるだけの依頼と、すでに正確な用語を使った依頼を合わせて 6 回実行したところ、最初の測定では `Unblurred` のメモは一度も出ませんでした。ルールを短くした後の再測定では 6 回中 2 回出て、どちらも色を変える依頼でした。
- **タダではありません。** 返答は 17% 長くなり（179 → 209 語）、1 回あたりの費用は約 18% 増えました。

この測定が 2 つの罠のどちらを扱っているのかを明記しておきます。「正式な用語を示したか」は罠 1 を測ったものです。罠 2 は前提だけを測りました。`unblur` ありの場合は 12 回すべてで、コードを書く前に受け取り方を先に伝えました。なしの場合は 0 回でした。外れた受け取り方をどれだけ早く直せるかは、まだ測っていません。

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

**2026-12-10 に測り直しました。** 上のグラフと表は 2026-12-08 の最初の測定です。その後、常駐ルールを現在の長さに短くし、2 つを測り直しました。

- **ルールを短くしても、ビルド作業の結果は同じです。** 同じ 30 回を再実行すると、バグ修正はどちらも 12/12 でした。正式な用語の提示は `unblur` ありで 12/12、なしで 5/12 でした。
- **プラグイン全体でも、すべての目的を達成しました。** SkillEvaluator 1.4.0 で、フック・常駐ルール・4 つのスキルをすべて読み込んだ状態を Docker で 60 回実行しました。プラグインありは 30 回すべてでユーザーの目的を達成し、なしは 30 回中 23 回でした。
- **この実行には判定がありません。** プラグインなしの 1 回を、判定モデルが採点できませんでした。SkillEvaluator はそのような実行を未完了として扱い、向上幅を出しません。
- **直す点も 1 つ見つかりました。** 韓国語で用語の整理を頼むケースでは、`glossary` スキルが 5 回中 1 回しか起動しませんでした。目的は 5 回とも達成しています。
- **2026-12-12 にルールをもう一度短くしました。** 約 317 トークンから約 200 トークンに減らし、両方のルールを 18 回ずつ実行しました。バグ修正、本当の用語の提示、作業前のメモ、Radar はどちらも 12/12 で同じでした。

サンプルは小さめです。グラフは片側 12 回、SkillEvaluator は 6 ケース、モデルは 1 種類です。測定方法・ケース・限界・再実行コマンドは [docs/evaluation.md](./evaluation.md)（英語）にあります。

---

## 30秒インストール

お使いのAIツールに合わせて実行してください。Windsurf・Cline・GitHub Copilot を含む全ツールの手順は [**INSTALL.md**](../INSTALL.md) と [**対応ツール一覧**](./agent-portability.md) にまとめています。

### 次に学ぶこと

`/unblur-panel` の **Review** または `/unblur-panel study` で確認できます。用語を2件以上保存した分野から、自分で使った用語の種類数、次に保存数の順で最大3分野を表示します。復習期日が来た誤答を優先し、関連語の使い分けも提案します。Claude HUD の自動記録がない場合は、実際に使ったら `/glossary used <Term>` で記録できます。2回使うと復習対象から外れます。集計はローカルで行い、インラインファイルには用語集の内容が含まれます。

### Orca（サイドバーパネル＆チャット内インラインパネル）
Orca ではどのエージェントのチャット（Claude Code・Antigravity・Codex・Gemini）でもパネルを表示できます。
1. **Orca チャット内で開く:** チャットで `/unblur-panel` を実行すると、インタラクティブな用語・Radar・復習パネルが返信内にインライン表示されます。
2. **常駐サイドバーパネル＆ステータスバー:** ネイティブ Orca プラグインをインストールします。
```bash
orca plugin install https://github.com/agdal1125/unblur/tree/main/adapters/orca
```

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
- **受け取り方が違ったとき:** 症状を 1 文で言い直すと、新しい受け取り方を同じ形式で示します。
- **作ったあとの先読みヒント:** 大きな機能やバグ修正のあと、書いたコードのすぐ先に待ち構えているリアルな課題を1〜2個、各1文で教えてくれます。
- **自分で使うまでは、もう一度（Claude Code）:** 保存しただけで、まだプロンプトで 2 回使っていない用語をまた症状で伝えると、`Recall` の 1 行で名前をもう一度示し、次に使えるプロンプトも添えます。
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

> **勝手にファイルを散らかしません:** 普段の作業中は `GLOSSARY.md` があればサッと目を通して*すでに自分で使った言葉を繰り返さない*だけ。あなたが `/glossary` を呼ぶまで、ファイルを作ったり書き換えたりは一切しません。

### 3. 気になった言葉だけ深掘りする（`"もっと詳しく"`）・強さ調整＆クイズ
普段は<strong>「1つの概念につき2文まで」</strong>を厳守しています。気になったものがあればこう聞いてください。
```text
Jump Buffering についてもっと詳しく教えて（go deeper on Jump Buffering）
```
いま書いている**自分のコードの該当行**を直接指しながら、防げる不具合・仕組みの芯・別パターン・検索キーワードを端的にまとめてくれます。

- **表示レベルの切り替え・一時停止:** `/unblur lite`（Loop 1のみ） · `/unblur full`（標準） · `/unblur deep`（トレードオフ一言追加） · `/unblur off`（このセッション中は停止）
- **定着クイズ・コマンド一覧:** `/unblur-quiz`（`GLOSSARY.md` から3問のコード紐づけクイズ） · `/unblur-help`（コマンド一覧＆登録済み用語数）

### 4. HUD・パネルとグローバル用語集 (Claude Code & Orca)
Claude Code では入力欄のすぐ上に 1 行のバンドが表示され、Orca では `adapters/orca` のサイドバーパネル＆ステータスバー、またはチャット内の `/unblur-panel` インラインパネルで同じ用語集・Radar・復習状況を確認できます。
```text
unblur full · 12 terms · 3 due · ≈1.2k tok (0.8%)  [Save 2 new] [→ deep] [Glossary] [Hide]
```
- **Save N new:** 直前の回答で示された用語のうち、まだ保存していないものがあると表示されます。押すと `/glossary` が実行されます。
- **グローバル用語集:** `/glossary` はプロジェクトの `GLOSSARY.md` に加えて `~/.claude/unblur/GLOSSARY.md` にも記録します。フォルダなしで始めたセッションの用語も残り、別のプロジェクトにも引き継がれます。
- **`/unblur-panel`:** 用語一覧、Radar が予告した用語、復習状況、トークン使用量をパネルで開きます。用語を押すと詳細カードが開き、そこからプロンプトキーワードを入力欄に入れられます。
- **定着の追跡:** クイズの結果と、プロンプトでその用語を自分で使った回数を `~/.claude/unblur/review.tsv` に追記し、用語を ○ 新規 → ◐ 復習中 → ● 定着 と表示します。`Blinding (盲検化)` のように保存した用語は、`blinding` と書いても `盲検化` と書いても使用として数えます。
- **トークン数は推定値です。** 毎リクエストに載るルールブロック、Unblurred / Radar ノート、スキル実行分を概算した値です。 単位は料金ベースの入力トークン換算値です（キャッシュ済み入力 ×0.1、出力 ×5）。

---

## なぜ2層に分かれているのか？

知らない言葉なのに「単語を教えてくれる機能を開いて」と自分から呼ぶのは無理があります。だから `unblur` は2層にしました。

```text
1層目 · そっと耳打ちしてくれる相棒（150トークン未満）
└── rules/AGENTS.md（+ Gemini / Cursor / CLAUDE.md アダプター）
    普段は静かに待機し、表現がふわっとしている時だけ2〜3行で名前を教えてくれます。

2層目 · 必要なときだけ開く単語帳（普段の負荷はゼロ）
├── skills/unblur/SKILL.md       → 用語まとめ、レベル切替(/unblur)、自分のコードに沿った深掘り
├── skills/glossary/SKILL.md     → /glossary 専用コマンド
├── skills/unblur-quiz/SKILL.md  → /unblur-quiz 自分のコードに基づく3問クイズ
└── skills/unblur-help/SKILL.md  → /unblur-help コマンド一覧＆状態確認

Claude Code 専用 · HUD（モデルのトークンは 0）
└── adapters/claude/hooks/hud/   → 入力欄の上のバンドと /unblur-panel。モデルを呼ばないローカルコード
```

---

## 実例ログ

- [2Dプラットフォーマー＆マルチプレイヤーシューター例（英語）](../examples/game-dev-session.md)（*Coyote Time*, *Jump Buffering*, *Hitscan vs. Projectile*, *CCD*）
- [決済二重防止＆バックエンド例（英語）](../examples/distributed-realtime-session.md)（*Idempotency Key*, *Transactional Outbox*, *In-Flight Deduplication Lock*）

---

## 検証とコントリビュート

外部ライブラリは不要です。Node.js 18+ があれば、マニフェスト・`<150` トークン上限・アダプター同期・4言語ドキュメントのリンク・`agy plugin validate --strict` を一括チェックできます。

```bash
node scripts/validate.mjs
```

HUD のテストは `claude` CLI がある環境で別に実行します。

```bash
npm run test:hud
```

効果測定を自分で再実行するには [docs/evaluation.md](./evaluation.md) を参照してください。ケースは [`evals/always-on/`](https://github.com/agdal1125/unblur/tree/main/evals/always-on) と [`skills/unblur/evals/`](https://github.com/agdal1125/unblur/tree/main/skills/unblur/evals) にあります。

[`skills/glossary/references/domain-calibration-examples.md`](../skills/glossary/references/domain-calibration-examples.md) への新しい分野の例の追加も大歓迎です！

---

## ライセンス

MIT — [LICENSE](../LICENSE)
