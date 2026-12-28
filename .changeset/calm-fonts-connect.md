---
'jeonghwan-blog': patch
---

perf(article): 이모지 폰트 preconnect를 글 상세로 한정

루트 레이아웃이 모든 페이지에서 jsdelivr 연결을 미리 열었어요.
이모지 폰트를 쓰지 않는 홈·태그·발표 페이지에서는 쓰이지 않는 연결이라 글 상세에서만 열어요.
