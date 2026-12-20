---
'jeonghwan-blog': patch
---

chore(deps,article): react-simplikit 1.0 업데이트와 댓글 가드에 useIsClient 적용

useIntersectionObserver를 옵션 객체 하나로 받는 v1 시그니처에 맞췄어요.
v2에서 없어질 useDebounce를 useDebouncedCallback으로 바꿨어요.
댓글의 useSyncExternalStore 클라이언트 가드를 useIsClient로 바꿨어요.
