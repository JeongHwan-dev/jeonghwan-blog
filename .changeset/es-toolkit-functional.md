---
'jeonghwan-blog': patch
---

refactor(article): 곡선 계산·검색어 강조·태그 목록에 es-toolkit과 함수형 적용

누적 변수를 바꿔 가던 루프를 sumBy·range·windowed, split, stringify로 바꿨어요.
"전체" 없는 getArticleTagList를 내보내 쓰는 쪽의 id !== 'all' 조건을 없앴어요.
