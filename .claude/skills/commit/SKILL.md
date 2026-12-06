---
name: commit
description: 저장소 규칙에 맞는 커밋을 만들어요. 변경사항을 커밋하거나 커밋 메시지를 쓸 때 사용해요.
allowed-tools: Bash, Read, Glob, Grep, AskUserQuestion
---

# Commit

## 메시지 형식

```text
<type>(<scope>): <한글 설명>
```

type과 scope는 영문 소문자, 설명은 한글로 써요. **scope는 필수예요.** `ci: ...`처럼 생략하지 않아요.

`commit-msg` 훅의 commitlint가 type, scope, 설명의 끝맺음을 검사해요(`commitlint.config.mjs`).

## Type

| Type | 용도 |
| --- | --- |
| `feat` | 새로운 기능 추가와 변경 |
| `fix` | 버그 수정 |
| `build` | 빌드 시스템, 번들러, 의존성 |
| `chore` | 그 외 잡무 (`src`를 건드리지 않는 변경) |
| `ci` | CI 설정, 워크플로 |
| `docs` | 문서만 변경 |
| `style` | 동작에 영향 없는 포맷팅 |
| `refactor` | 기능 변경 없는 구조 개선 |
| `perf` | 성능 개선 |
| `test` | 테스트 추가·수정 |

목록의 기준은 `.github/labels/labels.config.mjs`예요. commitizen, commitlint, GitHub 라벨이 모두 이 파일을 읽어요. type을 바꾸려면 이 파일을 고치고 `pnpm generate:labels`를 실행해요.

## Scope

| Scope | 용도 |
| --- | --- |
| `article` | `src/domains/article`과 글 목록·상세 라우트 |
| `author` | `src/domains/author`과 발표(talks) 라우트 |
| `shared` | `src/shared` |
| `core` | 앱 전반에 걸친 변경. 맞는 scope가 없을 때도 써요 |
| `package` | `package.json`과 의존성 변경 |
| `release` | 버전·배포 워크플로 |
| `github` | 그 외 `.github/` 파일 |
| `claude` | `CLAUDE.md`와 `.claude/` |

- 새 scope를 지어내기 전에 `git log --oneline -30`에서 쓰던 scope를 먼저 확인해요. scope 이름은 검사하는 도구가 없어서 오타나 비슷한 이름도 그대로 들어가요.
- 새 scope를 쓰게 되면 이 표에 추가해요.

## 예시

```text
feat(author): 발표 상세 페이지 추가
fix(article): sitemap 새 글 미반영 수정
perf(article): 글 본문 이미지를 next/image로 최적화
refactor(article): 태그 집계와 재시도 대기에 es-toolkit 적용
ci(release): 태그 생성 시에만 운영 배포를 promote
```

## 설명 작성 규칙

- 한글로, 명사형으로 끝내요: `~ 추가`, `~ 수정`, `~ 제거`, `~ 개선`, `~ 적용`
- 마침표로 끝내지 않아요.
- 헤더(`type(scope): 설명`) 전체가 100자 이내예요.
- `(#123)` 같은 PR 번호는 붙이지 않아요. 머지할 때 자동으로 붙어요.

## 여러 항목이 바뀐 경우

- 2~3개면 scope를 쉼표로 나열해요: `feat(article,author): 카드 썸네일 비율 통일`
- 그보다 많으면 `core`로 묶어요. scope는 생략하지 않아요.
- 성격이 다른 변경이 섞였으면 커밋을 나눠요.

## 본문과 푸터

헤더 다음에 빈 줄을 넣고 본문을 써요. 변경이 한 가지 의도이고 파일이 1~2개면 본문은 생략해요. 쓴다면 "왜"를 중심으로 1~3줄이에요.

```text
fix(article): sitemap 새 글 미반영 수정

sitemap이 빌드 시점에 고정돼 새 글이 빠졌어요.
글 목록과 같은 주기로 다시 만들도록 바꿨어요.
```

호환성을 깨는 변경은 헤더에 `!`를 붙이고 푸터에 `BREAKING CHANGE:`를 써요.

## 실행 단계

1. `git status`: 현재 브랜치와 변경된 파일을 확인해요.
2. **현재 브랜치가 `main`이면 커밋하지 않아요.** `branch` 스킬에 따라 브랜치를 먼저 만들어요. 커밋하지 않은 변경은 `git switch -c`로 새 브랜치에 따라와요.
3. `git diff --staged`: 스테이징된 변경을 분석해요.
4. **스테이징된 변경이 없으면 멈춰요.** 임의로 `git add` 하지 않고, 어떤 파일을 담을지 사용자에게 물어봐요.
5. type, scope, 설명을 정해요.
6. **최종 확인** (아래). 건너뛰지 않아요.
7. 승인받으면 `git commit`을 실행해요. 메시지는 HEREDOC이나 파일(`-F`)로 넘겨요.
8. 커밋에 성공하면 push할지 물어봐요. push까지 했으면 이어서 `pr` 스킬로 PR을 만들지 물어봐요.

## 최종 확인

`git commit` 실행 전에 **반드시** `AskUserQuestion`으로 승인을 받아요. 질문과 함께 다음을 먼저 보여 줘요.

- 완성된 커밋 메시지 전문
- 스테이징된 파일 목록 (`git diff --staged --stat`)

| 옵션 | 동작 |
| --- | --- |
| 확인 | 그대로 `git commit` 실행 |
| 수정 | 요청받은 대로 메시지를 고치고 **이 확인 단계로 다시 돌아와요** |
| 취소 | 커밋하지 않고 중단. 스테이징은 그대로 둬요 |

**수정**을 골랐는데 무엇을 고칠지 전달받지 못했으면 되물어요. 추측해서 고치지 않아요.

## 금지 사항

- `main`에 직접 커밋
- `.env` 같은 민감 파일 커밋
- 변경사항이 없을 때 빈 커밋 생성
- 승인받지 않은 push, `--force` push
- 훅이 실패했을 때 `--amend`, `--no-verify`: 원인을 고치고 새로 커밋해요
