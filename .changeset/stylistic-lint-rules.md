---
---

build(deps): stylistic lint 규칙 추가

문장 사이 빈 줄, 모든 제어문 본문의 중괄호, 객체 리터럴의 한 줄 한 키를 lint로 강제해요.
Oxlint에는 padding-line-between-statements가 없어서 @stylistic/eslint-plugin을 jsPlugins로 불러와요.
