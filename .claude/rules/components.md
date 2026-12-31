---
paths:
  - "src/domains/**"
  - "src/shared/**"
---

# 도메인과 공용 코드 (`src/domains`, `src/shared`)

- 한 도메인에서만 쓰면 `src/domains/<domain>`에, 도메인과 무관하면 `src/shared`에 두어요. `shared`는 `domains`를 import하지 않고, 도메인끼리도 서로 import하지 않아요.
- 파일 이름은 kebab-case예요. 훅은 `use-*.ts`, 타입 전용 파일은 `*.types.ts`예요.
- 컴포넌트는 `function` 선언으로 만들고 파일 맨 아래에서 `export { Name }`으로 내보내요. 새 파일은 같은 폴더의 `index.ts`에 추가하고, 폴더 밖에서는 `index.ts`를 통해 import해요.
- `'use client'`는 상태·이벤트·브라우저 API가 필요한 가장 작은 컴포넌트에만 붙여요. 데이터 조회 때문에 붙이지 않아요.
- 스타일은 Tailwind 클래스로 쓰고, 조건부 클래스는 `cn` 패키지의 `cn`으로 합쳐요. 모바일 기준으로 쓰고 `md:` 같은 접두사로 넓혀요.
- 기본 UI는 `src/shared/components`의 shadcn/ui 컴포넌트를 먼저 써요. 새 shadcn 컴포넌트도 그 폴더에 추가해요(`components.json`).
- 이미지는 `next/image`를 쓰고, 대화형 요소에는 접근 가능한 이름을 줘요.
- `.ts` 파일에서 내보내는 함수와 훅에는 한 줄 요약과 `@param`, `@returns`를 담은 JSDoc을 달아요(`src/shared/utils/format-date.ts` 참고). `pnpm check`의 린트가 강제해요.
