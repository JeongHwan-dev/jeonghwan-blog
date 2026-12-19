---
'jeonghwan-blog': minor
---

feat(article): RSS 피드, 구조화 데이터, 읽는 시간 추가

구독할 방법이 없고 검색 결과에 글 정보가 드러나지 않아 함께 추가했어요.

- /feed.xml에 RSS 2.0 피드를 만들고 홈·목록에 자동 발견 링크 추가
- 글 상세에 BlogPosting JSON-LD 추가
- 글 상세 날짜 옆에 읽는 시간 표시 (공백·코드 블록·링크 주소를 뺀 분당 500자)
- 절대 URL용 SITE_URL을 공용 상수로 내보내고 sitemap에도 적용
