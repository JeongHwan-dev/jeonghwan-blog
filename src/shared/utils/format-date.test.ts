// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test';

import { formatDate } from './format-date';

describe('formatDate', () => {
  it('날짜 문자열을 한국어 긴 날짜로 바꿔요', () => {
    expect(formatDate('2025-01-05')).toBe('2025년 1월 5일');
  });

  it('Date 객체도 받아요', () => {
    expect(formatDate(new Date('2025-12-31T00:00:00+09:00'))).toBe('2025년 12월 31일');
  });

  it('서울 시간대를 기준으로 날짜를 정해요', () => {
    expect(formatDate('2025-01-05T16:00:00Z')).toBe('2025년 1월 6일');
  });

  it('undefined면 빈 문자열을 돌려줘요', () => {
    expect(formatDate(undefined)).toBe('');
  });
});
