---
name: verify-blog
description: 블로그를 프로덕션 빌드로 띄우고 브라우저에서 직접 조작해, 바뀐 화면과 흐름이 실제로 동작하는지 스크린샷 증거와 함께 확인해요. UI나 라우트를 바꾼 뒤 동작 확인, "검증해줘", "실제로 되는지 봐줘" 요청에 사용해요.
allowed-tools: Bash, Read, Glob, Grep
---

# Verify Blog

이 블로그의 사용자 접점은 웹 UI 하나예요. 사용자가 하는 대로 띄우고, 눌러 보고, 결과를 증거로 남겨요.

| 도구 | 용도 |
| --- | --- |
| `agent-browser` | 바뀐 흐름을 직접 조작하고 스크린샷을 남겨요 |
| Playwright (`e2e/*.spec.ts`) | 같은 서버에서 기존 흐름이 깨지지 않았는지 확인해요 |

기능별 조작법은 [`features/README.md`](features/README.md)에 있어요. 조작하기 전에 색인을 읽고, 해당 기능 파일을 따라요.

## Launch

```bash
pnpm build
pnpm exec next start -p 3100
```

- `next start`는 백그라운드로 띄우고, 내가 띄운 작업 ID나 PID를 기억해요. Cleanup에서 그것만 내려요.
- 준비 확인: `curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3100/`가 `200`을 찍어요.
- 3100은 `playwright.config.ts`와 같은 포트예요. 서버가 떠 있으면 `pnpm exec playwright test`가 다시 빌드하지 않고 이 서버를 써요.
- 빌드에는 `.env`의 Notion 환경 변수가 필요해요. 빌드가 Notion 인증 오류로 멈추면 `.env`를 열어 보지 말고 사용자에게 알려요.
- dev 서버(`pnpm dev`, 3000)는 서비스 워커를 등록하지 않고 캐시 동작도 달라요. 스타일을 빠르게 볼 때만 쓰고, 증거는 3100에서 남겨요.

`agent-browser`는 세션 이름을 받아 모든 명령에 넘겨요. Bash 호출마다 셸이 새로 뜨니 이 줄을 매번 맨 앞에 둬요.

```bash
S=$(agent-browser session id --scope worktree --prefix verify-blog)
```

## Doctor

이상하면 조작하기 전에 먼저 돌려요. 셋 다 읽기만 해요.

```bash
lsof -nP -iTCP:3100 -sTCP:LISTEN
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3100/
find src public next.config.ts package.json -type f -newer .next/BUILD_ID
```

| 결과 | 뜻 | 할 일 |
| --- | --- | --- |
| `lsof`가 비어 있음 | 서버가 없어요 | Launch |
| `lsof`에 내가 띄우지 않은 프로세스 | 다른 작업의 서버예요 | 내리지 않아요. `find`가 비어 있으면 그대로 써요 |
| `curl`이 `200`이 아님 | 아직 뜨는 중이거나 빌드가 깨졌어요 | 서버 출력을 확인해요 |
| `find`가 파일을 출력 | 빌드가 소스보다 오래됐어요 | 내 서버를 내리고 다시 Launch |

- 브랜치를 바꾸면 파일 시각이 바뀌어 `find`에 걸려요. 그때도 다시 빌드해요.
- dev 서버에서 소스는 맞는데 예전 화면이 나오면 Turbopack 캐시가 낡은 거예요. dev 서버를 내리고 `rm -rf .next/dev` 뒤 다시 띄워요.
- `agent-browser` 명령이 이유 없이 실패하면 `agent-browser doctor`를 돌려요.

## Drive

```bash
S=$(agent-browser session id --scope worktree --prefix verify-blog)
agent-browser --session "$S" set viewport 1280 720
agent-browser --session "$S" set media light
agent-browser --session "$S" open http://localhost:3100/
agent-browser --session "$S" wait --fn 'document.querySelectorAll(`a[aria-label$="글 읽기"]`).length > 0'
agent-browser --session "$S" snapshot -i -u
```

- 뷰포트와 테마는 `open` 전에 정해요. 데스크톱은 `set viewport 1280 720`, 모바일은 `set device "Pixel 7"`, 테마는 `set media light` 또는 `set media dark`예요. E2E의 `desktop`, `mobile` 프로젝트와 같은 기준이에요.
- 데스크톱과 모바일을 오갈 때는 `agent-browser --session "$S" close`로 닫고 다시 열어요. `set device` 뒤에 `set viewport`만 하면 모바일 user agent가 남아요.
- 요소는 접근 가능한 이름으로 찾아요. 이름이 고정이면 `find role <역할> <동작> --name "<이름>"`을 쓰고, 글 제목이나 개수가 들어가는 이름은 `snapshot -i -u`로 받은 `@ref`를 써요.
- 누른 뒤에는 기다릴 대상을 정해서 기다려요: `wait --url "**/tags/**"`, `wait --text "..."`, `wait --fn '<조건>'`.
- 값은 `get url`과 `eval '<식>'`으로 확인해요. 셸에서는 작은따옴표로 감싸고, 그 안의 CSS 선택자는 백틱으로 감싸요.

| 대상 | 핸들 |
| --- | --- |
| 글 링크 | 이름이 `<제목> 글 읽기`인 link. CSS는 `a[aria-label$="글 읽기"]` |
| 태그 목록 | navigation `태그 목록`. 첫 링크가 전체, 선택된 링크는 `aria-current="page"` |
| 검색 | button `글 검색` → `dialog[open]` → textbox `검색어` → list `검색 결과` |
| 목차 | 데스크톱은 `aside`의 navigation `글 목차 네비게이션`, 모바일은 button `목차 열기` |
| 발표 | 이름이 `<제목> 발표 보기`인 link, `<제목> 영상 재생`인 button |
| 헤더 | button `테마 변경`, 모바일 button `메뉴 열기`, link `Posts`와 `Talks` |

기존 흐름은 해당 스펙으로 확인해요. 스펙 이름은 `features/README.md`의 색인에 있어요.

```bash
pnpm exec playwright test e2e/search.spec.ts --project=desktop --project=mobile
```

## Evidence

```bash
agent-browser --session "$S" screenshot captures/verify/search/desktop-light-1-open.png
```

- 위치는 `captures/verify/<주제>/<뷰포트>-<테마>-<순번>-<단계>.png`예요. `captures/`는 git이 무시해요.
- `test-results/`에는 두지 않아요. Playwright가 실행할 때마다 비워요.
- 사용자가 가는 길로 들어가요. 주소를 직접 여는 것은 그 주소 자체가 대상일 때만이에요.
- 누르기 전과 누른 뒤를 둘 다 남겨요. 마지막 화면 한 장으로는 부족해요.
- 레이아웃이 바뀌면 데스크톱과 모바일을, 색이 바뀌면 라이트와 다크를 모두 남겨요.
- 스크린샷에 보이지 않는 것(주소, `aria-current`, 개수)은 `get url`과 `eval` 출력으로 남겨요.
- giscus 댓글과 YouTube는 외부 서비스예요. 우리 코드가 하는 일까지만 증명해요.
- 보고에는 돌린 명령, 결과, 파일 경로를 적어요. 확인하지 못한 것은 이유와 함께 "확인하지 못했어요"라고 써요.

## Cleanup

```bash
agent-browser --session "$S" close
ls captures/verify/
```

- 내가 띄운 `next start`만 작업 ID나 PID로 내려요. 프로세스 이름으로 죽이지 않아요.
- 3000의 dev 서버는 사용자 것이에요. 내리지 않아요.
- `captures/verify/`는 지우지 않아요. 내린 뒤 `ls`로 증거가 남아 있는지 확인해요.
