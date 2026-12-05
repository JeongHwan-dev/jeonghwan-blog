---
'jeonghwan-blog': patch
---

perf(article): 글 본문 이미지를 next/image로 최적화

본문 이미지를 next/image로 렌더링해 AVIF·WebP 변환과 화면 크기별 srcset을 적용했어요.
서버에서 이미지 크기를 읽어 width/height를 지정해 로딩 중 레이아웃이 밀리지 않게 했어요.
스크린샷 가독성을 위해 본문 이미지 품질을 85로 올리고, 최적화 허용 호스트를 한 곳에서 관리하도록 했어요.
