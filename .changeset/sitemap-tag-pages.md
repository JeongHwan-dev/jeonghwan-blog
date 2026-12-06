---
'jeonghwan-blog': patch
---

feat(article): sitemap에 태그 페이지 추가

태그별 글 목록을 `/tags/[tag]` 페이지로 옮겼지만 sitemap에는 빠져 있어 검색 엔진이 찾기 어려웠어요.

fix(article): 태그 페이지의 canonical을 자기 주소로 수정

태그 페이지가 루트 메타데이터의 canonical(`/`)을 그대로 물려받아, 검색 엔진에 홈의 중복 페이지로 알리고 있었어요.

feat(article): 태그 주소를 소문자·하이픈으로 변경

노션 태그 이름을 그대로 주소에 써서 `/tags/Code%20Review`, `/tags/shadcn%2Fui`처럼 대문자와 인코딩된 문자가 보였어요. `/tags/code-review`, `/tags/shadcn-ui`처럼 바꾸고, 예전 `/?tag=` 주소는 새 주소로 옮겨 줘요.
