---
'jeonghwan-blog': patch
---

fix(shared): React Doctor 경고 정리

React Doctor 전체 검사에서 경고 9건이 나왔어요.

- 테마 토글 아이콘의 transition-all을 실제로 바뀌는 transform만 전환하도록 변경
- NEXT_PUBLIC_SITE_URL이 없거나 잘못되면 원인을 알려 주는 에러로 실패하도록 검사 추가
- shadcn 관례상 컴포넌트와 variants를 함께 내보내므로 only-export-components 규칙 끄기
