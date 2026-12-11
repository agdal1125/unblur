# unblur SNS 카툰 (6컷, 3:4, 네 언어)

언어마다 폴더가 하나씩 있습니다.

| 폴더 | 언어 | 올릴 파일 |
| :--- | :--- | :--- |
| `ko/` | 한국어 | `cut-1.jpg` ~ `cut-6.jpg` |
| `en/` | 영어 | `cut-1.jpg` ~ `cut-6.jpg` |
| `ja/` | 일본어 | `cut-1.jpg` ~ `cut-6.jpg` |
| `zh/` | 중국어(간체) | `cut-1.jpg` ~ `cut-6.jpg` |

각 폴더의 JPEG는 1080×1440이고, `preview.jpg`는 여섯 컷을 한 장에 모은 것입니다.
4:5로 잘라 올리면 위아래 테두리 선만 잘리고 글자는 잘리지 않습니다.
그림은 Gemini가 그렸습니다. 컷마다 오른쪽 아래 쪽 번호 옆에 Gemini의 반짝이 표시가 남아 있습니다.

## README에 쓰이는 곳

네 언어 README가 이 폴더의 컷을 직접 불러옵니다. 1·2컷은 맨 위에, 3·4컷은 두 함정 설명 앞에, 5·6컷은 해법 절 첫머리에 나란히 들어갑니다.

| README | 불러오는 폴더 |
| :--- | :--- |
| `README.md` | `ko/` |
| `docs/README.en.md` | `en/` |
| `docs/README.ja.md` | `ja/` |
| `docs/README.zh-CN.md` | `zh/` |

합성을 다시 하면 README의 그림도 함께 바뀝니다. 컷의 파일 이름이나 폴더를 옮기면 README의 경로도 고쳐야 합니다. 깨진 경로는 `node scripts/validate.mjs`가 잡습니다.

## 캡션

### 한국어

단골 카페의 바리스타는 "차갑고 달달한 우유 커피"라고만 해도 아이스 바닐라 라떼를 내줍니다.
요즘 AI도 그렇게 일합니다. 두루뭉술한 말을 속으로 전문 용어로 바꾸고, 조용히 코드를 고칩니다.

편해 보이지만 함정이 두 개 있습니다.
맞아도 배우지 못합니다. 이름을 모르니 다음에도 똑같이 부탁합니다.
틀리면 답답합니다. AI가 뭘로 알아들었는지 안 보이니 뭐가 틀렸는지 말할 수 없습니다.

unblur를 켜면 AI가 코드를 쓰기 전에, 내 말을 어떤 용어로 알아들었는지 한 줄로 먼저 보여 줍니다.
배운 용어는 /glossary 로 단어장에 저장하고 /unblur-quiz 로 복습하세요.

github.com/agdal1125/unblur

#바이브코딩 #AI코딩 #개발자툰 #인스타툰 #클로드코드 #Antigravity #코딩초보 #오픈소스 #unblur

### English

The barista at your regular cafe reads minds. Say "something cold, sweet, and milky" and you get an iced vanilla latte.
Your AI coding agent works the same way. It turns your vague words into a technical term in its head, then quietly edits the code.

It looks easy, but there are two traps.
A right guess teaches you nothing. With no name for it, your next request is just as vague.
A wrong guess leaves you stuck. You can't see what the AI heard, so you can't say what is wrong.

With unblur, the agent shows you which term it heard in one line, before it writes any code.
Save new terms with /glossary and review them with /unblur-quiz.

github.com/agdal1125/unblur

#vibecoding #AIcoding #devcomic #ClaudeCode #Antigravity #GeminiCLI #Cursor #opensource #unblur

### 日本語

行きつけのカフェのバリスタは察しがいい人です。「冷たくて甘い、ミルク入りのコーヒー」と言うだけで、アイスバニララテが出てきます。
今の AI も同じです。あいまいな言葉を頭の中で専門用語に置き換え、黙ってコードを直します。

便利に見えて、罠が2つあります。
当たっていても、何も身につきません。名前を知らないので、次も同じようにあいまいに頼みます。
外れると、もどかしい。AI が何だと受け取ったのか見えないので、何が違うのかも伝えられません。

unblur を入れると、AI はコードを書く前に、あなたの言葉をどの用語として受け取ったのかを1行で見せます。
覚えた用語は /glossary で単語帳に保存し、/unblur-quiz でおさらいできます。

github.com/agdal1125/unblur

#バイブコーディング #AIコーディング #エンジニア漫画 #ClaudeCode #Antigravity #GeminiCLI #Cursor #OSS #unblur

### 中文

常去的那家咖啡店，咖啡师很会察言观色。你只说一句“来一杯冰的、甜甜的、加牛奶的咖啡”，他就端来一杯冰香草拿铁。
现在的 AI 也是这样。它先在心里把含糊的说法换成专业术语，再悄悄把代码改好。

看着很省心，其实有两个陷阱。
猜对了，你也学不到东西。不知道名字，下次还是只能含糊地描述。
猜错了，你只能干着急。看不到 AI 把你的话理解成了什么，也就说不出哪里不对。

装上 unblur 之后，AI 会在写代码之前，先用一行告诉你它把你的话理解成了哪个术语。
学到的术语可以用 /glossary 存进笔记本，再用 /unblur-quiz 复习。

github.com/agdal1125/unblur

#AI编程 #氛围编程 #程序员漫画 #ClaudeCode #Antigravity #GeminiCLI #Cursor #开源 #unblur

## 설치 명령 (캡션에 붙일 때)

Claude Code

```
/plugin marketplace add agdal1125/unblur
/plugin install unblur@unblur
```

Antigravity

```
agy plugin install https://github.com/agdal1125/unblur
```

## 컷별 문구

네 언어의 컷별 문구는 모두 `src/text.js`에 있습니다. 대체 텍스트가 필요하면 그 파일에서 해당 언어의 `c1`~`c6`을 옮기면 됩니다.

영어·일본어·중국어 문구는 각 언어 README의 표현을 따랐습니다. agy의 텍스트 모델이 한 번 교정했고, 원어민 검수는 거치지 않았습니다.

## 제작

그림과 글자를 따로 만들어 합칩니다. 그래서 문구를 고칠 때 그림을 다시 그리지 않습니다.

1. 밑그림: `src/`의 코드가 컷마다 인물과 소품의 자리를 잡은 그림을 만듭니다. `bash gemini/layers.sh`가 `gemini/ref/`에 여섯 장을 굽습니다.
2. 그림: Gemini 웹의 이미지 만들기가 밑그림을 받아 인체와 원근을 고쳐 다시 그렸습니다. 글자가 없는 그림 여섯 장이 `gemini/art/`에 있습니다. 보낸 지시문과 진행 순서는 `gemini/prompts.md`에 있습니다.
3. 글자: 제목, 말풍선, 메모, 테두리는 `src/`의 코드가 투명한 바탕에 따로 굽습니다.
4. 합성: `gemini/compose.py`가 그림 위에 글자를 얹어 언어별 JPEG와 `preview.jpg`를 만듭니다.

### 문구를 고칠 때

`src/text.js`에서 해당 언어의 문구를 고친 뒤 아래 두 명령을 차례로 실행합니다.

```
bash gemini/layers.sh
python gemini/compose.py
```

- `gemini/layers.sh`는 네 언어의 글자 레이어를 `gemini/words/`에, 밑그림을 `gemini/ref/`에 굽습니다. Chrome과 Python의 Pillow가 필요합니다. 글꼴을 Google Fonts에서 내려받으므로 인터넷 연결도 필요합니다.
- `python gemini/compose.py ja`처럼 언어를 적으면 그 언어만 다시 합성합니다.
- 말풍선 위치는 `src/panels.js`에 있습니다. Gemini 그림에 맞춰 옮긴 위치는 `drawing === 'gemini'`으로 구분해 두었습니다.

### 파일

- `src/text.js`: 네 언어의 문구
- `src/kit.js`: 떨리는 선, 색연필 칠, 말풍선, 손글씨 배치, 언어별 글꼴
- `src/cast.js`: 밑그림의 등장인물과 소품
- `src/panels.js`: 컷 여섯 장의 구성
- `src/render.sh`: 코드로만 그린 초안 세트를 `draft/`에 굽습니다. `bash src/render.sh ja`는 일본어만, `CUTS="3 5" bash src/render.sh ja`는 일본어 3·5번 컷만 굽습니다.

저장소에는 올릴 JPEG와 다시 만드는 데 필요한 파일만 넣었습니다. 아래 폴더는 스크립트가 만들거나 로컬에만 두는 것이라 `.gitignore`로 뺐습니다.

| 폴더 | 내용 |
| :--- | :--- |
| `<언어>/original/` | 합성 원본(2160×2880 PNG). `compose.py`가 만듭니다. |
| `gemini/words/` | 글자 레이어 PNG. `layers.sh`가 만듭니다. |
| `gemini/ref/` | Gemini에 보낸 밑그림. `layers.sh`가 만듭니다. |
| `gemini/raw/` | Gemini에서 내려받은 PNG. 저장소에는 같은 그림의 JPEG가 `gemini/art/`에 있습니다. |
| `draft/` | 코드로만 그린 초안 세트. `render.sh`가 만듭니다. |

### 글꼴

글꼴은 모두 Google Fonts에서 받으며 SIL Open Font License입니다.

| 언어 | 제목 | 본문 |
| :--- | :--- | :--- |
| 한국어 | East Sea Dokdo | Gaegu |
| 영어 | Caveat Brush | Patrick Hand |
| 일본어 | Potta One | Yusei Magic |
| 중국어 | Ma Shan Zheng (라틴 문자는 Caveat Brush) | ZCOOL KuaiLe (라틴 문자는 Patrick Hand) |
