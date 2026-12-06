---
'jeonghwan-blog': patch
---

refactor(article): 태그 집계와 재시도 대기에 es-toolkit 적용

태그 개수를 셀 때 reduce 안에서 누적 객체를 직접 바꾸던 코드를 es-toolkit의 countBy로 바꿨어요.
fetchWithRetry의 직접 만든 sleep 함수도 es-toolkit의 delay로 바꿨어요.
