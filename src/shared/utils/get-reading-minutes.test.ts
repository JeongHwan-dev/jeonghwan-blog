// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test';

import { getReadingMinutes } from './get-reading-minutes';

describe('getReadingMinutes', () => {
  it('빈 글도 1분으로 계산해요', () => {
    expect(getReadingMinutes('')).toBe(1);
  });

  it('공백을 뺀 글자 수를 분당 500자로 나눠 올림해요', () => {
    expect(getReadingMinutes('가'.repeat(1000))).toBe(2);
    expect(getReadingMinutes(`${'가'.repeat(500)} \n ${'가'.repeat(1)}`)).toBe(2);
  });

  it('코드 블록과 이미지, 링크 주소는 세지 않아요', () => {
    const markdown = [
      '가'.repeat(400),
      `\`\`\`ts\n${'a'.repeat(1000)}\n\`\`\``,
      `![이미지](https://example.com/${'a'.repeat(1000)}.png)`,
      `[링크](https://example.com/${'a'.repeat(1000)})`,
    ].join('\n');

    expect(getReadingMinutes(markdown)).toBe(1);
  });
});
