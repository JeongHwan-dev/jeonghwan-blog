---
'jeonghwan-blog': patch
---

fix(article): sitemap 새 글 미반영 및 글 상세 Notion 중복 조회 수정

sitemap이 빌드 때 한 번만 생성돼 새 글이 다음 배포 전까지 빠지던 문제를 1시간 주기 재생성으로 고쳤어요.
글 상세의 generateMetadata와 페이지가 각각 Notion을 조회하던 것을 React cache로 한 번으로 줄였어요.
