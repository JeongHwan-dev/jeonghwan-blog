# 글 상세와 목차

글을 누르면 제목과 본문을 보여 줘요. 제목이 여러 개인 글은 목차를 함께 보여 주고, 목차 항목을 누르면 그 제목으로 이동해요.

## Sub-features

- `article-open`: 목록에서 글을 누르면 제목과 본문이 보여요.
- `article-toc-desktop`: 데스크톱은 옆 목차 패널의 항목을 누르면 그 제목으로 이동해요.
- `article-toc-mobile`: 모바일은 `목차 열기` 버튼으로 서랍을 열고, 항목을 누르면 닫히면서 이동해요.
- `article-code-copy`: 코드 블록의 복사 버튼이 코드를 복사해요.
- `article-not-found`: 없는 글 주소는 404 페이지를 보여 줘요.

## How to get to it (user POV)

- 홈이나 태그 페이지의 글 링크를 눌러요.
- 검색 결과를 골라요.
- 주소 `/articles/<slug>`로 들어와요.

## Driving it with agent-browser

Preconditions:

- `http://localhost:3100/`이 열려 있고 글 목록이 보여요.
- 목차는 제목이 있는 글에만 있어요. 첫 글에 없으면 다음 글로 넘어가요.

- **글 열기.** `agent-browser --session "$S" snapshot -i -u`에서 이름이 `글 읽기`로 끝나는 첫 link의 ref를 받아 `agent-browser --session "$S" click @<ref>`와 `agent-browser --session "$S" wait --url "**/articles/**"`를 실행해요.
- **제목과 본문.** `agent-browser --session "$S" eval 'document.querySelector("h1").textContent'`가 누른 링크의 제목을 돌려주고, `agent-browser --session "$S" eval 'document.querySelector("article .prose").textContent.length > 0'`이 `true`를 돌려줘요.
- **데스크톱 목차.** `agent-browser --session "$S" hover aside`와 `agent-browser --session "$S" snapshot -i -u -s aside`를 실행해요. navigation `글 목차 네비게이션` 아래 첫 link의 ref를 `agent-browser --session "$S" click @<ref>`로 눌러요. `agent-browser --session "$S" eval 'decodeURIComponent(location.hash)'`가 그 제목의 `#id`를 돌려줘요.
- **모바일 목차.** 세션을 닫고 `set device "Pixel 7"`으로 같은 글을 다시 열어요. `agent-browser --session "$S" find role button click --name "목차 열기"`와 `agent-browser --session "$S" wait --fn '!!document.querySelector("[role=dialog]")'`을 실행해요. `agent-browser --session "$S" snapshot -i -u -s "[role=dialog]"`의 첫 link를 누르면 `agent-browser --session "$S" wait --fn '!document.querySelector("[role=dialog]")'`이 `true`를 찍고 주소에 `#id`가 붙어요.
- **없는 글.** `agent-browser --session "$S" open http://localhost:3100/articles/this-article-does-not-exist`와 `agent-browser --session "$S" wait --text "페이지를 찾지 못했어요"`를 실행해요.
- **Proof.** 목차를 누르기 전과 이동한 뒤에 각각 `agent-browser --session "$S" screenshot captures/verify/article/<뷰포트>-light-<순번>-<단계>.png`를 실행하고, `location.hash` 출력을 함께 남겨요.

## Gotchas

- 데스크톱 목차는 `aside`에 마우스를 올려야 항목이 펼쳐져요. `hover` 없이 누르면 가려져 있어요.
- 모바일 목차 서랍은 검색 창과 달리 `[role=dialog]`예요.
- 목차가 없는 글에서는 `aside`도 `목차 열기` 버튼도 없어요. 실패가 아니라 다른 글로 확인할 일이에요.
- `article-code-copy`는 클립보드 권한이 필요해서 `e2e/article.spec.ts`의 "코드 블록의 복사 버튼"으로 확인해요.
- 글 아래 giscus 댓글은 외부 서비스라 느리게 뜨거나 안 뜰 수 있어요. 증명 대상이 아니에요.
