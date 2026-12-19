---
'jeonghwan-blog': patch
---

fix(article): 노션 글 제목·설명·슬러그 잘림과 빈 썸네일 값 수정

- 서식이 섞여 rich text가 여러 조각으로 나뉘면 첫 조각만 읽던 것을 모두 이어 붙이도록 수정
- 썸네일이 없는 글의 thumbnailImageUrl을 빈 문자열 대신 undefined로 통일
