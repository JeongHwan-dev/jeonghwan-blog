---
'jeonghwan-blog': patch
---

perf(article): 글 본문과 목차를 한 번의 MDX 컴파일로 생성

글 상세가 목차를 뽑으려고 본문 MDX를 한 번 더 컴파일했어요.

- 본문 요소와 목차를 함께 돌려주는 renderArticleMDX로 CustomMDX 대체
- 목차 추출용 compile 호출 제거
- 목차용 컴파일에만 걸려 화면 결과에 영향이 없던 rehype-sanitize 제거
