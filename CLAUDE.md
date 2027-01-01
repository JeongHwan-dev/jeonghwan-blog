# jeonghwan-blog

Notion을 CMS로 쓰는 개인 테크 블로그예요. Next.js App Router로 만들고 Vercel에 배포해요. `main`에 병합해도 운영에 바로 나가지 않고, Version PR을 병합할 때 나가요. 자세한 흐름은 `README.md`의 "배포"에 있어요.

## Commands

```bash
pnpm dev                  # next dev
pnpm build                # next build (Notion 환경 변수 필요)
pnpm check                # vp check: oxfmt + oxlint + 타입 검사 (check:fix로 수정)
pnpm knip                 # 쓰지 않는 파일·의존성·export
pnpm run doctor           # react-doctor로 React 안티패턴 진단 (pnpm 내장 doctor와 구분하려고 run을 붙여요)
pnpm test                 # vp test (test:watch로 감시 모드, --project unit|browser로 나눠 실행. browser는 Chromium 필요)
pnpm test:coverage        # 단위·브라우저 테스트를 모두 돌리고 커버리지 측정 (줄·구문·분기·함수가 100%가 아니면 실패. Chromium 필요)
pnpm test:e2e             # playwright test (빌드 후 3100 포트로 띄워 검사, Notion 환경 변수 필요. CI에서는 Build job의 결과물을 받아 써요)
pnpm changeset            # 릴리스에 남길 변경의 changeset 추가
```

## 완료 기준

변경을 마치면 `pnpm check`, `pnpm knip`, `pnpm test:coverage`를 통과시켜요. `test:coverage`는 `pnpm test`의 전체 테스트에 커버리지 100% 기준을 더한 명령이고, CI도 이 기준으로 검사해요.

수정하는 동안에는 `pnpm check:fix`와 `pnpm exec vp test run --since-last-run`으로 바뀐 부분만 빠르게 확인해요. `--last-failed`는 이미 아는 실패를 다시 볼 때만 써요. 선택된 테스트가 없거나 범위가 불확실하면, 그리고 마치기 전에는 항상 `pnpm test:coverage`로 전체를 돌려요.

테스트는 Vitest와 Testing Library로 쓰고, 대상 파일 옆에 `<name>.test.ts(x)`로 둬요. 서버 전용 코드와 DOM이 필요 없는 순수 로직은 파일 맨 위에 `// @vitest-environment node`를 붙여요. 실제 레이아웃이나 스크롤 계산이 필요한 테스트만 `<name>.browser.test.ts(x)`로 두고 Chromium에서 돌려요. 로직이나 컴포넌트 동작을 바꾸면 테스트도 같이 고쳐요.

화면 흐름(라우팅, 서랍, 무한스크롤, 리다이렉트)을 바꾸면 `pnpm test:e2e`도 돌려요. E2E는 `e2e/*.spec.ts`에 두고 실제 노션 글로 검사하므로, 글 제목이나 개수에 기대지 않고 화면에서 찾은 첫 항목을 따라가도록 써요. 처음 한 번은 `pnpm exec playwright install chromium`이 필요하고, 브라우저 테스트도 이 Chromium을 써요.

## Architecture

- Next.js 16(App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui(Radix), TanStack Query, es-toolkit, react-simplikit
- 글은 Notion 데이터베이스에서 가져와 MDX로 렌더링해요. Notion 연동은 `src/domains/article/services`에 있어요.
- `src/app`: 화면(`/`, `/articles/[slug]`, `/tags/[tag]`, `/talks`, `/talks/[slug]`, `/offline`)과 라우트 핸들러(`/api/articles`, `/articles/[slug]/og`, `/feed.xml`, `/tags`). `/tags`는 예전 주소 `/?tag=`를 `/tags/[tag]`로 옮겨 주는 용도예요.
- `src/domains/<domain>`: 도메인별 `components`, `services`, `constants` (`article`, `author`)
- `src/shared`: 도메인과 무관한 `components`(shadcn/ui 포함), `constants`, `providers`, `types`, `utils`
- `src/test`: 테스트에서만 쓰는 헬퍼. 서버 컴포넌트와 `Suspense`는 `renderServer`로 렌더링해요.

## Conventions

- Next.js 16은 학습 데이터와 다른 부분이 있어요. Next.js API를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 가이드를 읽어요.
- 의존 방향은 `app → domains → shared`예요. `shared`는 `domains`를, 도메인은 다른 도메인을 import하지 않아요. `pnpm check`의 린트가 강제해요. 새 도메인은 `vite.config.ts`의 `DOMAINS`에 추가해야 검사돼요.
- `src`는 `@/`, `public`은 `#/` 별칭으로 import해요. 폴더 밖에서는 `index.ts`를 통해 가져와요.
- 파일 이름은 kebab-case예요. `src/app`의 라우트 파일만 default export를 쓰고, 나머지는 named export예요.
- 서버 컴포넌트가 기본이에요. `'use client'`는 상태·이벤트·브라우저 API가 필요한 컴포넌트에만 붙여요.
- 직접 만들기 전에 유틸은 es-toolkit, 훅은 react-simplikit에 있는지 먼저 확인해요.
- changeset은 릴리스에 남길 변경에만 넣어요. 기능 추가는 minor, 버그 수정과 번들 크기·성능 최적화는 patch예요. 동작도 번들도 바뀌지 않는 변경에는 만들지 않아요. CI는 `feat/`, `fix/`, `perf/` 브랜치가 배포 결과물에 들어가는 파일을 바꿀 때만 changeset을 요구해요(목록은 `.github/workflows/ci.yml`의 Changeset job).
- 커밋과 PR 제목은 `type(scope): 한글 설명` 형식이고 scope는 필수예요. 둘 다 commitlint가 검사해요. 브랜치는 `type/short-topic`, PR은 `main` 대상이에요.

경로별 세부 규칙은 `.claude/rules/`에 있어요.

## Agents & Skills

- `.claude/skills/commit`, `branch`, `pr`: 이 저장소의 git 워크플로예요. `commit`과 `pr`은 실행 전에 초안을 보여 주고 승인을 기다려요.
- `.claude/skills/verify-blog`: 프로덕션 빌드를 3100 포트에 띄우고 브라우저로 직접 조작해 스크린샷 증거를 남겨요. 화면이나 흐름을 바꾼 뒤 동작을 확인할 때 써요.
- `.claude/agents/code-reviewer`: 현재 브랜치를 위 규칙에 비춰 리뷰해요. 파일은 고치지 않아요.
- `.claude/agents/doc-writer`: 코드는 건드리지 않고 JSDoc만 쓰고 고쳐요.
- `.claude/skills/vercel-react-best-practices`, `web-design-guidelines`: React·Next.js 성능과 UI 점검용이에요.
