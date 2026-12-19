---
'jeonghwan-blog': patch
---

fix(core): 애플 터치 아이콘 404와 Server Action 탐색 요청 경고 해소

Vercel 로그에 iOS 기기의 /apple-touch-icon.png 404와, 봇이 Server Action을 찔러 보는 요청의 경고가 반복해서 남았어요.

- 아바타로 만든 180×180 애플 터치 아이콘을 추가하고 메타데이터에 연결
- Server Action을 쓰지 않으므로 next-action 헤더가 붙은 요청을 Vercel 방화벽에서 거부
