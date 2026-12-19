---
'jeonghwan-blog': patch
---

fix(shared): 시스템 다크 모드에서 테마 버튼이 첫 클릭에 반응하지 않는 문제 수정

저장된 테마 값(system)을 기준으로 전환해서, OS가 다크 모드면 첫 클릭이 system → dark로 바뀌어 화면이 그대로였어요.
실제 적용된 테마(resolvedTheme)를 기준으로 전환하도록 바꿨어요.
