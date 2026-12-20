---
'jeonghwan-blog': patch
---

fix(seo): noindex 페이지의 홈 canonical 상속 제거

오프라인 페이지와 404 페이지가 루트 metadata의 canonical('/')을 물려받아,
noindex와 홈을 가리키는 canonical이 함께 나가던 문제를 고쳤어요.

- offline, not-found metadata에 canonical: null을 지정해 상속을 끊음
