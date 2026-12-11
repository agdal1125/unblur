# Gemini 웹에 보내는 지시문

한 대화에서 1컷부터 6컷까지 차례로 보냅니다. 매번 `ref/cut-N.jpg`를 첨부하고, 공통 지시문 뒤에 그 컷의 장면 설명을 붙입니다.

2026-12-11에 이 순서로 여섯 장을 받았습니다. 그때 확인한 점입니다.

- 모드는 자동 모드로 두고, 입력창의 도구에서 이미지 만들기를 고릅니다. Neon(심층 분석) 모드로 연 대화에서는 세 번 보내 세 번 모두 그림을 받지 못했습니다.
- 2컷부터는 "앞 컷과 같은 화풍, 같은 인물 디자인"이라고 덧붙입니다. 인물과 종이 질감이 여섯 컷에서 같게 나옵니다.
- 오류 응답("I encountered an error")이 4컷과 5컷에서 한 번씩 나왔습니다. 응답 아래 다시 실행 버튼의 "다시 시도"로 바로 다시 받았습니다.
- 5컷은 인물이 밑그림보다 높게 그려졌고, 내려 달라는 요청에도 같은 그림이 돌아왔습니다. 그래서 `compose.py`가 5컷 그림을 160픽셀 내려서 합성합니다.
- 받은 PNG는 `raw/cut-N.png`로 두고, 같은 그림을 JPEG로 바꿔 `art/cut-N.jpg`에 넣습니다.

## 공통 지시문

```
This is the rough layout for panel N of a six-panel comic. Redraw it as a finished hand-drawn illustration.

Fix the drawing. The rough has poor anatomy and stiff, awkward shapes, and that is the main thing to improve:
- People have no neck or shoulders and their bodies are shapeless blobs. Give them a believable cartoon build: head, neck, shoulders, chest, waist.
- Arms are boneless tubes with ball hands. Draw upper arm, elbow, forearm and wrist in a natural pose, and simple hands with fingers.
- Legs are thin sticks. Draw hips, knees and feet, with natural weight and balance.
- Seated people have no lower body. Seat them properly behind the desk.
- Furniture and props are flat. Give the desk, counter, laptop and cup simple, correct perspective.
- Make each pose and facial expression read clearly and naturally.

Keep these as they are:
- The same composition. Every character and prop stays at the same place and the same size on the page.
- The same characters, outfits and colors, and the same character designs across all six panels.
- The look: hand-drawn doodle webtoon, slightly wobbly ink outlines, colored-pencil hatching, soft pastel colors on warm off-white sketchbook paper.
- All empty paper stays empty. I add titles and speech balloons there myself.

Do not add any text, letters, speech balloons, captions, panel border, logo or signature. Portrait 3:4.
```

## 컷별 장면 설명

1. `Scene: a cafe. On the left a customer with a brown bob and a lilac sweater stands and orders, one hand raised. On the right a smiling barista with a hair bun, cream shirt and green apron stands behind a wooden counter and slides an iced latte with a red straw across it.`
2. `Scene: a young developer with spiky dark-brown hair and a coral hoodie sits behind a wooden desk and points at a grey laptop with a yellow star sticker. A small sky-blue boxy robot with an antenna stands on the desk at the right, thinking. A soft mint blob sits behind them. Keep the small grey sketch at the top left (a red square jumping off a ledge) as it is.`
3. `Scene: two stacked white panels with thin ink borders. Keep both rectangles exactly where they are. Top: the developer cheers with both arms up behind the desk, the laptop in the middle, the robot smiling at the right. Bottom: the same developer looks tired, with a sweat drop, pointing weakly at the laptop, and the robot looks puzzled.`
4. `Scene: the developer sits behind the desk and clutches his head with both hands in frustration, eyes squeezed shut, a small scribble cloud above him. The laptop is in the middle. The robot at the right smiles and waves one hand, unaware. A soft pink blob sits behind them.`
5. `Scene: the developer sits behind the desk with wide eyes and an open, delighted smile, one hand raised. The laptop is in the middle. The robot at the right is happy with both arms up, and its antenna bulb is yellow. A soft mint blob sits behind them.`
6. `Scene: only the bottom strip of the page is drawn. At the bottom left the developer stands and cheers with both arms up (full body, blue jeans, brown shoes). At the bottom right the robot stands and waves. A thin ground line runs under them. Leave everything above them empty.`
