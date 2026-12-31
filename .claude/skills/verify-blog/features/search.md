# 글 검색

어느 화면에서든 검색 창을 열어 제목과 설명으로 글을 찾고, 결과를 골라 그 글로 이동해요. 맞는 글이 없으면 안내 문구를 보여 줘요.

## Sub-features

- `search-open-button`: 헤더의 검색 버튼으로 창을 열고 입력란에 초점이 가요.
- `search-open-shortcut`: ⌘K 또는 Ctrl+K로 같은 창을 열어요.
- `search-match`: 입력한 말이 들어간 글을 결과로 보여 주고, 일치한 부분을 강조해요.
- `search-move`: Enter나 결과 클릭으로 글로 이동하고 창이 닫혀요.
- `search-empty`: 맞는 글이 없으면 안내 문구를 보여 줘요.
- `search-close`: Escape, 바깥 클릭, 닫기 버튼으로 닫혀요.

## How to get to it (user POV)

- 헤더의 `글 검색` 버튼을 눌러요.
- 키보드로 ⌘K(macOS) 또는 Ctrl+K를 눌러요.

## Driving it with agent-browser

Preconditions:

- `http://localhost:3100/`이 열려 있고 글 목록이 보여요.
- 검색어로 쓸 말은 화면의 첫 글 제목에서 가져와요.

- **검색어 고르기.** 첫 글 제목을 읽어요. `agent-browser --session "$S" eval 'document.querySelector(`a[aria-label$="글 읽기"]`).getAttribute("aria-label")'`를 실행해요. `<제목> 글 읽기`가 나오고, 제목의 첫 단어를 검색어로 써요.
- **버튼으로 열기.** `agent-browser --session "$S" find role button click --name "글 검색"`과 `agent-browser --session "$S" wait --fn '!!document.querySelector("dialog[open]")'`을 실행해요. `agent-browser --session "$S" eval 'document.activeElement.getAttribute("aria-label")'`이 `검색어`를 돌려줘요.
- **일치하는 글.** `agent-browser --session "$S" find role textbox fill "<검색어>" --name "검색어"`와 `agent-browser --session "$S" wait --fn 'document.querySelectorAll("dialog[open] ul a").length > 0'`을 실행해요. `agent-browser --session "$S" snapshot -i -u -s "dialog[open]"`에 그 글의 link와 주소가 나와요.
- **이동.** `agent-browser --session "$S" press Enter`와 `agent-browser --session "$S" wait --url "**/articles/**"`를 실행해요. `agent-browser --session "$S" wait --fn '!document.querySelector("dialog[open]")'`이 `true`를 찍어요.
- **단축키로 열기.** `agent-browser --session "$S" press Control+k`와 `agent-browser --session "$S" wait --fn '!!document.querySelector("dialog[open]")'`을 실행해요.
- **맞는 글 없음.** `agent-browser --session "$S" find role textbox fill "존재하지않는검색어zzz" --name "검색어"`와 `agent-browser --session "$S" wait --text "에 맞는 글이 없어요"`를 실행해요.
- **Escape로 닫기.** `agent-browser --session "$S" press Escape`와 `agent-browser --session "$S" wait --fn '!document.querySelector("dialog[open]")'`을 실행해요.
- **Proof.** 연 직후, 결과가 뜬 뒤, 이동한 뒤에 각각 `agent-browser --session "$S" screenshot captures/verify/search/desktop-light-<순번>-<단계>.png`를 실행해요.

## Gotchas

- 검색 창은 네이티브 `<dialog>`예요. `[role=dialog]`로는 찾지 못하니 `dialog[open]`을 써요.
- 닫힐 때 애니메이션이 끝나야 `open`이 빠져요. 이동 직후 바로 확인하면 열려 있다고 나오니 `wait --fn`으로 기다려요.
- 검색어를 명령에 박지 않아요. 글 제목은 노션에서 바뀌어요.
- 모바일에서는 Enter 대신 결과 link를 `@ref`로 눌러요.
