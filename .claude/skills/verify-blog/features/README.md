# 블로그 검증 지도

사용자가 보는 기능을 어떻게 조작하고 무엇으로 증명하는지 적어 둔 곳이에요. 조작하기 전에 이 색인을 읽고, 해당 기능 파일을 따라요.

## 기본 전제

- [`../SKILL.md`](../SKILL.md)의 Launch대로 `http://localhost:3100`에 서버가 떠 있고 Doctor가 깨끗해요.
- 모든 명령 앞에 `S=$(agent-browser session id --scope worktree --prefix verify-blog)`가 있다고 봐요.
- 기능 파일의 전제에 따로 적지 않았으면 데스크톱(`set viewport 1280 720`), 라이트(`set media light`)예요.
- 글은 실제 노션 글이에요. 제목, 개수, 순서를 명령에 박지 않고 화면에서 찾은 첫 항목을 따라가요.

## 조작 규칙

- 명령은 적힌 그대로 써요. `<ref>`만 직전 `snapshot`에서 받은 값으로 바꿔요.
- 페이지가 바뀌면 `@ref`는 무효예요. 이동한 뒤에는 `snapshot`을 다시 받아요.
- 고정된 시간만큼 기다리지 않아요. `wait --url`, `wait --text`, `wait --fn`으로 결과를 기다려요.
- 이 블로그에는 서버에 쓰는 동작이 없어요. 조작한 뒤 되돌릴 데이터는 없어요.

## 증거와 건너뛴 항목

- 화면 증거는 스크린샷, 값 증거는 `get url`과 `eval` 출력이에요.
- 증거마다 기능 ID(`search-match` 등)와 들어간 길을 함께 적어요.
- 갈 수 없는 길은 시도한 명령과 안 된 이유를 적어요. 다른 길로 확인한 것을 그 길로 확인했다고 쓰지 않아요.
- 전제가 안 맞아 못 한 항목(글이 8개 미만, 목차 없는 글)은 건너뛰었다고 보고해요.

## 기능 파일 형식

기능 파일은 H1 제목과 사용자에게 보이는 동작 한 문단으로 시작하고, H2 네 개를 이 순서로 써요. H2 이름은 pstack의 `/maintain-verification-skill`이 읽는 이름이라 영어 그대로 둬요.

1. `Sub-features`: 짧은 ID와 동작 한 줄
2. `How to get to it (user POV)`: 사용자가 들어가는 모든 길
3. `Driving it with agent-browser`: `Preconditions:`로 시작하고, 동작마다 명령과 보이는 결과를 짝지어요
4. `Gotchas`: 검증을 헛돌게 하거나 틀리게 만드는 함정

구현 세부는 적지 않아요. 사용자 경로, 고정 핸들, 필요한 상태, 명령, 보이는 증거만 적어요.

## 기능

| 기능 | 파일 | 기존 흐름 스펙 |
| --- | --- | --- |
| 홈 글 목록과 무한스크롤 | [home.md](./home.md) | `e2e/home.spec.ts` |
| 글 상세와 목차 | [article.md](./article.md) | `e2e/article.spec.ts` |
| 글 검색 | [search.md](./search.md) | `e2e/search.spec.ts` |
| 태그 | [tags.md](./tags.md) | `e2e/tags.spec.ts` |
| 발표 | [talks.md](./talks.md) | `e2e/talks.spec.ts` |

아직 지도에 없는 기능이에요. 바꾸면 스펙을 돌리고 기능 파일을 추가해요.

- 테마 전환과 모바일 메뉴: `e2e/navigation.spec.ts`
- 오프라인과 홈 화면 설치: `e2e/pwa.spec.ts`
- RSS, sitemap, 공유 이미지, 캐시 헤더: `e2e/performance.spec.ts`, `e2e/article.spec.ts`
