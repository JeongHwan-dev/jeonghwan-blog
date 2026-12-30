# Jeonghwan's Blog

웹 개발 지식과 실무 경험을 나누는 테크 블로그예요. Notion을 CMS로 쓰고, Next.js App Router로 만들어 Vercel에 배포해요.

## 시작하기

Node.js 24 이상과 pnpm이 필요해요.

```bash
pnpm install
pnpm dev
```

## 명령어

```bash
pnpm dev                  # 개발 서버
pnpm build                # 프로덕션 빌드
pnpm build:analyze        # 번들 분석과 함께 빌드
pnpm check                # oxfmt + oxlint + 타입 검사 (check:fix로 수정)
pnpm knip                 # 쓰지 않는 파일·의존성 검사
pnpm run doctor           # react-doctor로 React 안티패턴 진단
pnpm test                 # 단위·브라우저 테스트 (test:watch로 감시 모드, 처음엔 pnpm exec playwright install chromium)
pnpm test:e2e             # Playwright E2E (처음엔 pnpm exec playwright install chromium)
pnpm changeset            # changeset 추가
```

## 디렉토리 구조

```
📁 src/
├── 📁 app/                # 라우트
│   ├── 📄 page.tsx        # /           글 목록
│   ├── 📁 articles/       # /articles/[slug]
│   ├── 📁 tags/           # /tags/[tag]
│   ├── 📁 talks/          # /talks, /talks/[slug]
│   ├── 📁 api/articles/   # 무한스크롤용 글 목록 API
│   └── 📄 sitemap.ts, robots.ts
├── 📁 domains/            # 도메인별 components, services, constants
│   ├── 📁 article/        # 글 목록·상세, Notion 연동
│   └── 📁 author/         # 작성자 정보
└── 📁 shared/             # 도메인과 무관한 코드
    ├── 📁 components/     # 공통 컴포넌트 (shadcn/ui 포함)
    ├── 📁 constants/
    ├── 📁 providers/
    ├── 📁 types/
    └── 📁 utils/
📁 e2e/                    # Playwright E2E 테스트
```

의존 방향은 `app → domains → shared`예요. `shared`는 `domains`를, 도메인은 다른 도메인을 import하지 않아요.

