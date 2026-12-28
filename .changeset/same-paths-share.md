---
'jeonghwan-blog': patch
---

fix(core): 태그·발표 목록의 og:url이 홈을 가리키던 문제 수정

루트 메타데이터에 홈 전용 값(canonical, og:url)이 있어서 openGraph를 따로 정의하지 않은 페이지가 홈 주소를 물려받았어요.
루트에서 두 값을 빼고, 경로 하나로 canonical과 og:url을 같이 만드는 createPageMetadata를 홈·태그·발표 목록에 적용해요.
