# 홈 글 목록과 무한스크롤

홈은 가장 최신 글을 NEW 배지와 함께 맨 위에 보여 주고, 그 아래에 글 목록을 8개씩 이어서 불러와요.

## Sub-features

- `home-featured`: 가장 최신 글이 NEW 배지와 함께 맨 위에 있어요.
- `home-list`: 글 목록의 각 항목이 글 상세로 가는 링크예요.
- `home-infinite`: 목록 끝까지 스크롤하면 다음 8개를 겹치지 않게 불러와요.
- `home-retry`: 다음 글을 불러오지 못하면 요청을 반복하지 않고 `다시 시도` 버튼을 보여 줘요.
- `home-restore`: 글을 읽고 뒤로 가면 불러온 목록과 스크롤 위치가 그대로예요.

## How to get to it (user POV)

- 주소 `/`로 들어와요.
- 헤더의 로고 `Jeonghwan's Blog`나 `Posts`를 눌러요.
- 태그 목록의 `전체`를 눌러요.

## Driving it with agent-browser

Preconditions:

- 노션에 공개 글이 9개 이상 있어요. 8개 이하이면 `home-infinite`는 건너뛰었다고 보고해요.

- **열기.** `agent-browser --session "$S" open http://localhost:3100/`과 `agent-browser --session "$S" wait --fn 'document.querySelectorAll(`a[aria-label$="글 읽기"]`).length > 0'`을 실행해요. `true`가 나와요.
- **대표 글.** `agent-browser --session "$S" eval 'document.querySelector(`a[aria-label$="글 읽기"]`).textContent.includes("NEW")'`를 실행해요. `true`가 나와요.
- **처음 개수.** `agent-browser --session "$S" eval 'document.querySelectorAll(`main li a[aria-label$="글 읽기"]`).length'`를 실행해요. `8`이 나와요.
- **다음 글 불러오기.** `agent-browser --session "$S" eval 'window.scrollTo(0, document.body.scrollHeight)'`와 `agent-browser --session "$S" wait --fn 'document.querySelectorAll(`main li a[aria-label$="글 읽기"]`).length > 8'`을 실행해요. 개수를 다시 읽으면 8보다 커요.
- **겹치지 않음.** `agent-browser --session "$S" eval '(() => { const list = [...document.querySelectorAll(`a[aria-label$="글 읽기"]`)].map((a) => a.getAttribute("href")); return new Set(list).size === list.length; })()'`를 실행해요. `true`가 나와요.
- **Proof.** 스크롤 전과 불러온 뒤에 각각 `agent-browser --session "$S" screenshot captures/verify/home/desktop-light-<순번>-<단계>.png`를 실행하고, 두 번의 개수 출력을 함께 남겨요.

## Gotchas

- 글 목록은 스트리밍으로 늦게 와요. `open` 직후의 `snapshot`에는 헤더만 나오니 먼저 `wait --fn`으로 기다려요.
- 대표 글은 `li` 밖에 있어요. 목록 개수는 `main li` 안의 링크로 세요.
- `home-retry`는 `/api/articles` 요청을 실패시켜야 해서 `e2e/home.spec.ts`의 "다음 글을 불러오지 못했을 때"로 확인해요.
- `home-restore`는 `e2e/home.spec.ts`의 "뒤로 가면 목록과 스크롤 위치가 그대로예요"로 확인해요.
