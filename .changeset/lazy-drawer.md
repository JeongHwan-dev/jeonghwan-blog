---
'jeonghwan-blog': patch
---

perf(shared,article): 서랍을 열 때만 vaul을 불러오도록 지연 로드 적용

헤더 모바일 메뉴와 목차 서랍에만 쓰는 vaul이 데스크톱을 포함한 모든 페이지의 첫 로드 JS에 실렸어요.

- 처음 열 때 vaul 청크를 받는 LazyDrawer 추가
- 헤더 메뉴와 목차 서랍을 LazyDrawer로 전환
- vaul이 첫 로드에 다시 실리지 않도록 Drawer export를 shared index에서 제외
- 첫 로드 JS가 gzip 194.0KB에서 178.1KB로 감소
