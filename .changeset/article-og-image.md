---
'jeonghwan-blog': minor
---

feat(article): 썸네일 없는 글에 제목 OG 카드 추가

썸네일이 없는 글은 openGraph를 덮어써서 공유 미리보기에 이미지가 없었어요.

- /articles/[slug]/og에서 기본 OG와 같은 팔레트·아바타로 글 제목 카드를 만들고, 썸네일 없는 글의 og:image·twitter:image로 지정
- 썸네일이 있는 글은 기존처럼 썸네일 URL을 그대로 사용
- Satori가 <img>만 지원해서 이 라우트에서만 no-img-element 규칙을 끔
