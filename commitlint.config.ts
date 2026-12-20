import { LABELS } from './.github/labels/labels.config.mjs';

import type { UserConfig } from '@commitlint/types';

const COMMIT_TYPES = LABELS.filter(({ isCommitType }) => isCommitType).map(({ value }) => value);

const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        'subject-noun-ending': ({ subject }) => [
          !/[다요.]$/.test(subject ?? ''),
          '제목은 `추가`, `수정`처럼 명사형으로 끝내주세요',
        ],
      },
    },
  ],
  rules: {
    'type-enum': [2, 'always', COMMIT_TYPES],
    'scope-empty': [2, 'never'],
    'scope-case': [0],
    'subject-case': [0],
    'subject-noun-ending': [2, 'always'],
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};

export default config;
