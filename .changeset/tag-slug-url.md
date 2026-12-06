---
'jeonghwan-blog': patch
---

feat(article): 태그 주소를 소문자·하이픈으로 변경

노션 태그 이름을 그대로 주소에 써서 `/tags/Code%20Review`, `/tags/shadcn%2Fui`처럼 대문자와 인코딩된 문자가 보였어요. `/tags/code-review`, `/tags/shadcn-ui`처럼 바꾸고, 예전 `/?tag=` 주소는 새 주소로 옮겨 줘요.
