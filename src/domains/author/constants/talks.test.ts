// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test';

import { getTalkThumbnailUrl, TALK_LIST } from './talks';

describe('getTalkThumbnailUrl', () => {
  it('직접 지정한 썸네일이 있으면 그 주소를 써요', () => {
    expect(
      getTalkThumbnailUrl({
        thumbnailImageUrl: 'https://img/a.png',
        videoId: 'abc',
      }),
    ).toBe('https://img/a.png');
  });

  it('썸네일이 없고 영상이 있으면 YouTube 썸네일을 써요', () => {
    expect(
      getTalkThumbnailUrl({
        videoId: 'abc',
      }),
    ).toBe('https://i.ytimg.com/vi/abc/maxresdefault.jpg');
  });

  it('둘 다 없으면 undefined를 돌려줘요', () => {
    expect(getTalkThumbnailUrl({})).toBeUndefined();
  });
});

describe('TALK_LIST', () => {
  it('최신 발표가 먼저 오도록 정렬돼 있어요', () => {
    const dateList = TALK_LIST.map(({ date }) => date);

    expect(dateList).toEqual(dateList.toSorted((a, b) => b.localeCompare(a)));
  });

  it('slug가 겹치지 않아요', () => {
    const slugList = TALK_LIST.map(({ slug }) => slug);

    expect(new Set(slugList).size).toBe(slugList.length);
  });
});
