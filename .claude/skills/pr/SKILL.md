---
name: pr
description: 현재 브랜치의 커밋을 분석해 PR 제목과 본문 초안을 만들고, 승인을 받은 뒤 PR을 생성해요. PR을 올릴 때 사용해요.
allowed-tools: Bash, Read, Glob, Grep, AskUserQuestion, Skill
---

# Pull Request

## 사전 확인

문제가 있으면 진행하지 말고 사용자에게 알려요.

| 확인 | 명령 | 문제일 때 |
| --- | --- | --- |
| 현재 브랜치 | `git branch --show-current` | `main`이면 중단하고 `branch` 스킬로 안내 |
| 미커밋 변경 | `git status --porcelain` | 먼저 커밋할지 물어봄 (`commit` 스킬) |
| PR에 담길 커밋 | `git log main..HEAD --oneline` | 비어 있으면 중단 |
| gh 인증 | `gh auth status` | 미인증이면 `gh auth login` 안내 |
| changeset | `git diff main...HEAD --name-only` | 기능 추가(minor), 버그 수정이나 번들 크기·성능 최적화(patch)인데 `.changeset/*.md`가 없으면 `pnpm changeset`으로 추가할지 물어봄. 동작이 바뀌지 않는 변경에는 만들지 않아요. `feat/`, `fix/`, `perf/` 브랜치에서 빠뜨리면 CI의 Changeset 검사가 실패해요 |
| 기존 PR | `gh pr view --json url` | 이미 있으면 push만 하고 URL을 알려 줌 |

## 제목

커밋과 같은 `type(scope): 한글 설명` 형식이에요. scope는 필수예요.

- 커밋이 1개면 그 제목을 그대로 써요. 뒤의 `(#NUM)`은 붙이지 않아요.
- 여러 개면 대표 변경을 한 줄로 요약해요.
- PR은 squash 머지라서 제목이 `main`의 커밋이 돼요.

## 본문

`.github/pull_request_template.md`를 읽어 그 구조 그대로 채워요. 섹션 제목(이모지 포함)과 순서는 바꾸지 않고, HTML 주석은 작성 안내로 참고한 뒤 지워요. 템플릿이 바뀌면 아래 표가 아니라 템플릿이 기준이에요.

본문은 리뷰어가 1분 안에 읽는 브리핑이에요.

- 40줄 이하로 써요.
- 쓸 내용이 없는 섹션은 제목까지 지워요.
- 긴 로그나 큰 표는 본문에 넣지 않고 PR 코멘트나 링크로 둬요.

| 섹션 | 내용 |
| --- | --- |
| 🎯 배경 | 첫 문장은 이 PR의 목표. 이어서 왜 필요한지 2~3줄 |
| 📝 변경 사항 | `git log main..HEAD --oneline`과 `git diff main...HEAD --stat`을 근거로 한 불릿. 파일 이름을 나열하지 말고 무엇이 바뀌었는지 써요. 화면이 바뀌면 불릿 아래에 `<!-- before-and-after:start -->`와 `<!-- before-and-after:end -->` 마커 쌍만 둬요. 표는 PR 생성 뒤에 채워요 |
| 📦 범위 | 이 PR에 담은 것과 일부러 뺀 것, 후속 PR로 미룬 것 |
| ⚖️ 트레이드오프 | 리뷰어가 물어볼 만한, 고르지 않은 대안과 그 이유만. 커밋과 diff에서 의도가 드러나지 않으면 추측하지 말고 사용자에게 물어봐요 |
| 💥 영향 범위 | diff 밖에서 깨질 수 있는 곳(호출부·화면·API·설정)과 안전하다고 본 근거. 바꾼 export는 `grep`으로 호출부를 확인해요 |
| 🧪 검증 | `항목 · 명령·방법 · 결과` 표. 실제로 돌린 것만(`pnpm check`, `pnpm knip`, `pnpm build`) 적고, 실패·생략한 항목도 그대로 써요 |

## 실행 단계

1. 위 사전 확인을 수행해요.
2. `git log main..HEAD`와 `git diff main...HEAD`로 변경을 분석해요.
3. 제목과 본문을 써요.
4. **최종 확인** (아래). 여기서 반드시 멈춰요.
5. 승인받으면 본문을 임시 파일로 저장하고 push한 뒤 PR을 만들어요.

   ```bash
   git push -u origin HEAD
   gh pr create --base main --title "<제목>" --body-file <임시파일>
   ```

6. PR URL을 알려 줘요.
7. 화면이 바뀐 PR이면 `before-and-after` 스킬로 스크린샷을 찍어 마커 자리에 붙여요 (아래).

## 스크린샷

- Before는 운영 사이트, After는 로컬 dev 서버(`http://localhost:3000`)에서 찍어요. 같은 경로와 뷰포트로 데스크톱·모바일 한 쌍씩이에요.
- 운영이 `main`보다 뒤처져 다른 변경이 섞이면 Before를 `main`의 로컬 빌드에서 찍어요.
- 글 목록은 실제 노션 글이라 달라질 수 있으니, 바뀐 영역만 찍을 수 있으면 그 영역만 찍어요.
- 파일은 `captures/<viewport>-<before|after>.png`로 저장해요. `captures/`는 git이 무시해요.
- 포매터는 `node ~/.claude/skills/before-and-after/scripts/format.mjs`로 실행해요. 그 스킬 문서의 `skill/scripts/format.mjs`는 upstream 저장소 기준 경로예요.
- 붙인 뒤 PR 본문에 `./captures/` 경로가 남지 않았는지 확인해요.
- `agent-browser`가 없거나 `gh`가 2.99 미만이면 본문에서 마커를 지우고, 건너뛰었다고 알려요.
- 이미 승인받은 PR의 마커 블록만 바꾸므로 다시 승인을 받지 않아요.

## 최종 확인

push와 PR 생성 전에 **반드시** `AskUserQuestion`으로 승인을 받아요. 제목, 본문 전문, 대상 브랜치를 먼저 보여 줘요.

| 옵션 | 동작 |
| --- | --- |
| 확인 | push 후 `gh pr create` 실행 |
| 수정 | 요청받은 대로 고치고 **이 확인 단계로 다시 돌아와요** |
| 취소 | push하지 않고 중단. 로컬 커밋은 그대로 둬요 |

## 금지 사항

- 승인 없는 push나 PR 생성
- `--fill`, 인라인 `--body`: 본문 구조가 깨지거나 한글·백틱이 셸에서 깨져요
- `--force` push, `--no-verify`
- 요청받지 않은 `--draft`, `--assignee`, `--label`, `--reviewer`
