---
'jeonghwan-blog': patch
---

refactor(core): knip export 검사 적용과 미사용 코드 제거

knip이 미사용 export를 검사하지 않아, 자기 테스트에서만 쓰이는 ButtonGroup과 Separator가 남아 있었어요.
제외 설정을 지우고, 검사에 걸린 컴포넌트·의존성·배럴 export를 정리했어요.
