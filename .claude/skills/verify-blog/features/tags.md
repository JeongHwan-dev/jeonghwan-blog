# 태그

태그를 누르면 그 태그가 붙은 글만 모은 페이지로 이동해요. 선택된 태그는 목록에서 표시되고, `전체`를 누르면 홈으로 돌아와요.

## Sub-features

- `tag-filter`: 태그를 누르면 `/tags/<slug>`로 이동하고 제목이 `<태그> 관련 글`이에요.
- `tag-selected`: 이동한 태그가 선택된 상태(`aria-current="page"`)로 보여요.
- `tag-all`: `전체`를 누르면 홈으로 돌아와요.
- `tag-legacy-redirect`: 예전 주소 `/?tag=<이름>`은 태그 페이지로 옮겨 줘요.
- `tag-not-found`: 없는 태그 주소는 404 페이지를 보여 줘요.

## How to get to it (user POV)

- 홈이나 태그 페이지의 태그 목록에서 태그를 눌러요.
- 주소 `/tags/<slug>`로 들어와요.

## Driving it with agent-browser

Preconditions:

- `http://localhost:3100/`이 열려 있고 글 목록이 보여요.

- **태그 고르기.** `agent-browser --session "$S" snapshot -i -u -s 'nav[aria-label="태그 목록"]'`를 실행해요. 첫 link는 `전체`이고, 두 번째 link의 ref와 주소를 받아요.
- **이동.** `agent-browser --session "$S" click @<ref>`와 `agent-browser --session "$S" wait --url "**/tags/**"`를 실행해요. `agent-browser --session "$S" get url`이 받아 둔 주소와 같아요.
- **제목.** `agent-browser --session "$S" eval 'document.querySelector("h1").textContent'`가 `<태그> 관련 글`을 돌려줘요.
- **선택 표시.** `agent-browser --session "$S" eval 'document.querySelector(`nav[aria-label="태그 목록"] a[aria-current="page"]`).getAttribute("href")'`가 지금 주소의 경로를 돌려줘요.
- **전체로 돌아오기.** `snapshot`을 다시 받아 첫 link를 `agent-browser --session "$S" click @<ref>`로 누르고, `agent-browser --session "$S" get url`이 `http://localhost:3100/`인지 확인해요.
- **없는 태그.** `agent-browser --session "$S" open http://localhost:3100/tags/this-tag-does-not-exist`와 `agent-browser --session "$S" wait --text "페이지를 찾지 못했어요"`를 실행해요.
- **Proof.** 누르기 전과 이동한 뒤에 각각 `agent-browser --session "$S" screenshot captures/verify/tags/desktop-light-<순번>-<단계>.png`를 실행하고, `get url`과 `aria-current` 출력을 함께 남겨요.

## Gotchas

- 태그 링크의 이름에는 글 개수가 들어가요(`Algorithm 태그 글 보기 (3개)`). 이름으로 찾지 말고 `@ref`를 써요.
- 태그 주소는 소문자와 하이픈으로만 써요. `Next.js`는 `/tags/next-js`예요.
- 태그 페이지에는 NEW 배지가 붙은 대표 글이 없어요. 없는 것이 맞는 동작이에요.
- `tag-legacy-redirect`는 `e2e/tags.spec.ts`의 "예전 주소" 두 건으로 확인해요.
