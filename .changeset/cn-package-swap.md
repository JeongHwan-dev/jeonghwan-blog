---
'jeonghwan-blog': patch
---

build(deps): clsx·tailwind-merge를 cn 패키지로 교체

shadcn이 배포하는 cn 패키지가 두 라이브러리의 역할을 의존성 없이 대신해요. shadcn 레지스트리 컴포넌트처럼 cn을 패키지에서 직접 가져오도록 바꾸고 공용 유틸의 래퍼를 제거했어요. clsx는 class-variance-authority의 의존성으로만 남아요.
