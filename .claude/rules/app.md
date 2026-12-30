---
paths:
  - "src/app/**"
---

# 라우트 (`src/app`)

- Next.js API(라우팅, 캐싱, 메타데이터, `next/image` 등)를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 가이드를 읽어요. 이 저장소의 Next.js 16은 예전 버전과 다른 부분이 있어요.
- 페이지와 레이아웃은 서버 컴포넌트예요. `params`와 `searchParams`는 Promise라서 `await`해요.
- 데이터는 서버에서 가져와요. 느린 조회는 Promise를 그대로 컴포넌트에 넘기고, 그 컴포넌트를 스켈레톤 fallback이 있는 `Suspense`로 감싸요(`src/app/page.tsx` 참고).
- 라우트 파일에는 조립만 두어요. 화면 조각은 `src/domains/<domain>/components`에, 데이터 조회는 `src/domains/<domain>/services`에 두어요.
- default export는 Next.js가 요구하는 라우트 파일(`page`, `layout`, `loading`, `error`, `global-error`, `not-found`, `robots`, `sitemap`, `manifest`)에만 써요.
