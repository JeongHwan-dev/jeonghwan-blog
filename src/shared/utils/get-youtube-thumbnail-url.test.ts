// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test';

import { getYouTubeThumbnailUrl } from './get-youtube-thumbnail-url';

describe('getYouTubeThumbnailUrl', () => {
  it('화질을 주지 않으면 hqdefault 주소를 만들어요', () => {
    expect(getYouTubeThumbnailUrl('abc')).toBe('https://i.ytimg.com/vi/abc/hqdefault.jpg');
  });

  it('받은 화질로 주소를 만들어요', () => {
    expect(getYouTubeThumbnailUrl('abc', 'maxresdefault')).toBe(
      'https://i.ytimg.com/vi/abc/maxresdefault.jpg',
    );
  });
});
