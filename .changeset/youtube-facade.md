---
'jeonghwan-blog': patch
---

perf(article,author): YouTube 영상을 재생 버튼 클릭 시 로드하도록 변경

Talk 상세는 첫 화면에 iframe이 있어 페이지를 열자마자 YouTube 플레이어가 로드됐어요.

- 썸네일과 재생 버튼을 먼저 보여 주고, 누르면 자동 재생 iframe으로 교체
- Talk 상세는 기존 썸네일을 우선 로드 이미지로 사용
- 글 본문 영상은 항상 존재하는 hqdefault 썸네일 사용
