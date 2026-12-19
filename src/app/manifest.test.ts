// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test';

import manifest from './manifest';

describe('manifest', () => {
  it('홈 화면 설치에 필요한 항목을 담아요', () => {
    const { display, icons = [], start_url } = manifest();

    expect(display).toBe('standalone');
    expect(start_url).toBe('/');
    expect(icons.map(({ sizes }) => sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(icons.some(({ purpose }) => purpose === 'maskable')).toBe(true);
  });
});
