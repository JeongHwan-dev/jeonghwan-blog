---
'jeonghwan-blog': patch
---

perf(core): 렌더 차단 CSS 제거와 폰트·이미지 로딩 최적화

모든 페이지가 외부 이모지 폰트 CSS와 2MB Pretendard 폰트를 기다린 뒤에야 첫 화면을 그렸어요.

- 외부 이모지 폰트 stylesheet를 지우고 @font-face를 로컬 CSS로 옮겨 font-display: swap 적용
- Pretendard를 unicode-range로 나뉜 dynamic subset으로 교체하고 preload 제거
- 우선 로드하는 썸네일을 LCP 후보 한 장으로 줄이고 priority 대신 fetchPriority 사용
- 본문 이미지 크기를 못 구하면 16:9로 높이를 예약
- /api/articles 응답에 CDN 캐시 헤더 추가
