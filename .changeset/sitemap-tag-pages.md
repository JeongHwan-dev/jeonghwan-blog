---
'jeonghwan-blog': patch
---

feat(article): sitemap에 태그 페이지 추가

태그별 글 목록을 `/tags/[tag]` 페이지로 옮겼지만 sitemap에는 빠져 있어 검색 엔진이 찾기 어려웠어요.

fix(article): 태그 페이지의 canonical을 자기 주소로 수정

태그 페이지가 루트 메타데이터의 canonical(`/`)을 그대로 물려받아, 검색 엔진에 홈의 중복 페이지로 알리고 있었어요.
