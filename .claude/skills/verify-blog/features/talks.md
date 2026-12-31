# 발표

발표 목록에서 발표를 누르면 상세로 이동해요. 영상이 있는 발표는 재생 버튼을 누른 뒤에야 YouTube를 불러와요.

## Sub-features

- `talk-list`: `/talks`가 발표 목록을 보여 줘요.
- `talk-detail`: 발표를 누르면 상세로 이동하고 제목이 보여요.
- `talk-video-lazy`: 재생 버튼을 누르기 전에는 iframe이 없고, 누르면 자동 재생 주소로 불러와요.
- `talk-not-found`: 없는 발표 주소는 404예요.

## How to get to it (user POV)

- 헤더의 `Talks`를 눌러요. 모바일은 `메뉴 열기` 서랍 안에 있어요.
- 주소 `/talks`나 `/talks/<slug>`로 들어와요.

## Driving it with agent-browser

Preconditions:

- 서버가 `http://localhost:3100`에 떠 있어요.
- 영상이 있는 발표가 하나 이상 있어요. 없으면 `talk-video-lazy`는 건너뛰었다고 보고해요.

- **목록 열기.** `agent-browser --session "$S" open http://localhost:3100/talks`와 `agent-browser --session "$S" snapshot -i -u`를 실행해요. 이름이 `발표 보기`로 끝나는 link들이 나와요.
- **상세로 이동.** 첫 `발표 보기` link의 ref로 `agent-browser --session "$S" click @<ref>`와 `agent-browser --session "$S" wait --url "**/talks/**"`를 실행해요. `agent-browser --session "$S" eval 'document.querySelector("h1").textContent'`가 누른 발표의 제목을 돌려줘요.
- **재생 전.** `agent-browser --session "$S" eval 'document.querySelectorAll("iframe").length'`가 `0`을 돌려줘요.
- **재생.** `agent-browser --session "$S" snapshot -i`에서 이름이 `영상 재생`으로 끝나는 button의 ref를 받아 `agent-browser --session "$S" click @<ref>`와 `agent-browser --session "$S" wait --fn '!!document.querySelector(`iframe[src*="youtube"]`)'`을 실행해요. `agent-browser --session "$S" eval '/autoplay=1/.test(document.querySelector(`iframe[src*="youtube"]`).src)'`가 `true`를 돌려줘요.
- **없는 발표.** `agent-browser --session "$S" open http://localhost:3100/talks/this-talk-does-not-exist`와 `agent-browser --session "$S" wait --text "페이지를 찾지 못했어요"`를 실행해요.
- **Proof.** 재생 전과 누른 뒤에 각각 `agent-browser --session "$S" screenshot captures/verify/talks/desktop-light-<순번>-<단계>.png`를 실행하고, iframe 개수 출력을 함께 남겨요.

## Gotchas

- 영상이 없는 발표에는 `영상 재생` 버튼이 없어요. 다음 발표로 넘어가요.
- iframe 안은 YouTube예요. 우리 코드의 증거는 iframe이 언제 생기는지와 그 주소까지예요.
- E2E는 YouTube 요청을 막고 돌아요. `agent-browser`는 실제로 불러오니 네트워크가 느리면 iframe 화면은 비어 보일 수 있어요.
