---
'jeonghwan-blog': minor
---

perf(article): 홈 정적 렌더링 전환과 태그 경로 분리

홈이 태그·정렬 쿼리를 서버에서 읽어 요청마다 렌더링됐어요.

- 홈은 쿼리를 읽지 않고 1시간 주기로 재생성
- 태그 필터를 /tags/[tag] 경로로 옮기고 태그별 페이지를 미리 생성
- 기존 /?tag= 링크는 /tags/[tag]로 리다이렉트
- 정렬 기능과 쓰는 곳이 없어진 Select 컴포넌트, @radix-ui/react-select 제거
