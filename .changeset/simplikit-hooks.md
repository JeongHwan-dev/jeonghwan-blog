---
'jeonghwan-blog': patch
---

refactor(article): 무한스크롤과 코드 복사 버튼에 react-simplikit 훅 적용

이미 쓰고 있는 react-simplikit으로 대체할 수 있는 코드와 의존성이 남아 있었어요.

- 무한스크롤 감지를 useIntersectionObserver로 바꾸고 react-intersection-observer 제거
- 코드 복사 버튼의 직접 관리하던 타이머를 useDebounce로 대체
