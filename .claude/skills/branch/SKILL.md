---
name: branch
description: 저장소 규칙에 맞는 브랜치를 만들어요. 브랜치를 만들거나 새 작업을 시작할 때 사용해요.
allowed-tools: Bash, AskUserQuestion
---

# Branch

## 형식

```text
<type>/<short-topic>
```

- **type**: 커밋과 같은 목록이에요(`.github/labels/labels.config.mjs`).
- **short-topic**: 영문 소문자, 숫자, 하이픈만 쓰고 3~4단어 이내예요. 한글 설명은 영어로 옮겨요.

예시: `feat/talks-page`, `fix/tossface-mobile`, `refactor/es-toolkit-utils`, `ci/pr-workflows`

## 실행 단계

1. `git status --porcelain`으로 커밋하지 않은 변경을 확인해요. 있으면 새 브랜치로 가져갈지 stash할지 물어봐요. 임의로 정하지 않아요.
2. 요청에서 type과 topic을 정해요.
3. 같은 이름의 브랜치가 이미 있으면 `git switch <name>`으로 이동하고 끝내요.
4. 없으면 최신 `main`에서 만들어요.

   ```bash
   git switch main && git pull --ff-only
   git switch -c <type>/<short-topic>
   ```

5. 만든 브랜치 이름을 알려 줘요.

## 금지 사항

- 요청받지 않은 push
- 커밋하지 않은 변경 버리기
