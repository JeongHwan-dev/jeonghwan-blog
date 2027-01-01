[![Jeonghwan's Blog](.github/assets/banner.png)](https://jeonghwan.blog)

# Jeonghwan's Blog

[![Release](https://img.shields.io/github/v/release/JeongHwan-dev/jeonghwan-blog?logo=github&label=Release)](https://github.com/JeongHwan-dev/jeonghwan-blog/releases) [![Node.js](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FJeongHwan-dev%2Fjeonghwan-blog%2Fmain%2Fpackage.json&query=%24.engines.node&label=Node.js&logo=nodedotjs&logoColor=white)](https://nodejs.org) [![CI](https://img.shields.io/github/actions/workflow/status/JeongHwan-dev/jeonghwan-blog/ci.yml?branch=main&logo=githubactions&logoColor=white&label=CI)](https://github.com/JeongHwan-dev/jeonghwan-blog/actions/workflows/ci.yml)

[**블로그**](https://jeonghwan.blog) · [발표](https://jeonghwan.blog/talks) · [RSS](https://jeonghwan.blog/feed.xml) · [변경 기록](CHANGELOG.md) · [릴리스](https://github.com/JeongHwan-dev/jeonghwan-blog/releases)

웹 개발 지식과 실무 경험을 나누는 [테크 블로그](https://jeonghwan.blog)예요. Notion을 CMS로 쓰고, Next.js App Router로 만들어 Vercel에 배포해요.

## 주요 기능

- **Notion CMS** - Notion 데이터베이스에 쓴 글을 가져와 MDX로 렌더링해요
- **코드 블록** - Shiki로 하이라이팅하고 복사 버튼을 달아요
- **글 탐색** - 태그 필터, 검색(`⌘K`), 무한스크롤, 글 안의 목차
- **발표** - 컨퍼런스 발표 영상을 `/talks`에 모아요
- **다크 모드와 댓글** - 시스템 설정을 따르는 테마와 giscus 댓글
- **공유와 구독** - 글마다 만드는 OG 이미지, RSS 피드, sitemap
- **오프라인** - 서비스 워커가 읽은 글을 캐시해서 연결이 끊겨도 볼 수 있어요

## 기술 스택

- **프레임워크** - Next.js 16(App Router), React 19, TypeScript
- **스타일** - Tailwind CSS 4, shadcn/ui(Radix)
- **데이터** - Notion API, TanStack Query
- **유틸** - es-toolkit, react-simplikit
- **테스트·도구** - Vitest, Testing Library, Playwright, Vite+(oxfmt, oxlint), knip, changesets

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
pnpm knip                 # 쓰지 않는 파일·의존성·export 검사
pnpm run doctor           # react-doctor로 React 안티패턴 진단
pnpm test                 # 단위·브라우저 테스트 (test:watch로 감시 모드, 처음엔 pnpm exec playwright install chromium)
pnpm test:coverage        # 전체 테스트 + 커버리지 100% 검사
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

## CI

PR에서는 아래 검사가 돌아요.

| 검사                   | 내용                                                                        |
| ---------------------- | --------------------------------------------------------------------------- |
| Check · Knip · Test    | 포맷·린트·타입 검사, 미사용 코드 검사, 단위 테스트                          |
| Build                  | 프로덕션 빌드. 결과물을 E2E job에 넘겨요                                    |
| E2E                    | 단위·브라우저 테스트 커버리지 검사와 Playwright E2E                         |
| Changeset              | `feat/`, `fix/`, `perf/` 브랜치가 배포 결과물을 바꾸면 changeset을 요구해요 |
| Report Compressed Size | 번들 크기 변화를 PR 코멘트로 남겨요                                         |
| Diagnose React Code    | React 안티패턴 진단                                                         |
| Lint PR Title          | PR 제목이 커밋 규칙을 따르는지 검사해요                                     |

## 배포

`main`에 병합해도 바로 운영에 나가지 않아요. 릴리스 태그가 생길 때만 운영에 반영해요.

```mermaid
flowchart LR
  A[PR + changeset] -->|병합| B[main]
  B --> C[Version PR 갱신]
  C --> D[dev 도메인에서 확인]
  D -->|Version PR 병합| E[태그 · 릴리스 노트]
  E --> F[운영 도메인으로 promote]
```

1. 릴리스에 남길 변경은 PR에 changeset을 넣어요. 기능 추가는 minor, 버그 수정과 성능 최적화는 patch예요.
2. `main`에 병합되면 Release 워크플로가 Version PR(`changeset-release/main`)을 만들거나 갱신해요. Vercel은 운영 빌드를 만들어 두기만 하고 도메인에는 연결하지 않아요.
3. Version PR 브랜치의 Preview 배포가 `dev.jeonghwan.blog`에 연결돼 있어서, 운영에 나가기 전에 여기서 확인해요.
4. Version PR을 병합하면 `package.json` 버전과 `CHANGELOG.md`가 갱신되고 `vX.Y.Z` 태그와 GitHub 릴리스가 생겨요.
5. Release 워크플로가 그 커밋의 운영 빌드를 찾아 `vercel promote`로 `jeonghwan.blog`에 연결해요.

Release 워크플로를 수동으로 실행하면 가장 최근 태그의 빌드를 다시 promote해요.

### 구성

배포용 브랜치를 따로 두지 않고, Vercel Git 연동과 GitHub Actions를 나눠 써요. 빌드는 Vercel이 하고, 언제 운영에 연결할지는 Release 워크플로가 정해요.

| 구성 요소                       | 역할                                                                                                                 |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Vercel Git 연동                 | 푸시마다 빌드해요. `main`은 운영 빌드, 나머지 브랜치는 Preview예요                                                   |
| Vercel 프로젝트 설정            | 운영 도메인 자동 연결을 꺼서 `main` 빌드가 곧바로 운영에 나가지 않게 해요. dev 도메인은 Version PR 브랜치에 연결해요 |
| `vercel.json`                   | `src`, `public`, 의존성, Next·TS 설정이 바뀌지 않은 커밋은 빌드를 건너뛰어요                                         |
| `.changeset/config.json`        | 비공개 패키지에도 버전과 태그를 만들고, 변경 기록을 GitHub PR 링크와 함께 남겨요                                     |
| `.github/workflows/release.yml` | `changesets/action`으로 Version PR과 태그를 만들고, 태그가 생기면 Vercel CLI로 promote해요                           |

## 보안

보안 취약점은 공개 이슈 대신 [보안 정책](SECURITY.md)에 적힌 방법으로 알려 주세요.
