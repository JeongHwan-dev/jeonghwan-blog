// @vitest-environment node
import { describe, expect, it, vi } from 'vite-plus/test';

import { TALK_LIST } from '@/domains/author/constants';
import sitemap from './sitemap';

vi.mock('@/domains/article/services', () => ({
  getArticleTagFilterList: vi.fn(async () => [
    {
      count: 2,
      id: 'all',
      name: '전체',
      slug: '',
    },
    {
      count: 1,
      id: 'Code Review',
      name: 'Code Review',
      slug: 'code-review',
    },
    {
      count: 1,
      id: '회고',
      name: '회고',
      slug: '회고',
    },
  ]),
  getPublishedArticleList: vi.fn(async () => ({
    articleList: [
      {
        date: '2025-03-01',
        id: 'a',
        slug: 'first',
        title: 'A',
      },
      {
        id: 'b',
        slug: 'second',
        title: 'B',
      },
    ],
    nextCursor: null,
  })),
}));

const BASE_URL = 'https://blog.example.com';

describe('sitemap', () => {
  it('홈과 발표 목록을 포함해요', async () => {
    const urlList = (await sitemap()).map(({ url }) => url);

    expect(urlList).toContain(BASE_URL);
    expect(urlList).toContain(`${BASE_URL}/talks`);
  });

  it('모든 글을 포함하고 글 날짜를 수정일로 써요', async () => {
    const entryList = await sitemap();
    const first = entryList.find(({ url }) => url === `${BASE_URL}/articles/first`);

    expect(first?.lastModified).toEqual(new Date('2025-03-01'));
    expect(entryList.map(({ url }) => url)).toContain(`${BASE_URL}/articles/second`);
  });

  it('모든 발표를 포함해요', async () => {
    const urlList = (await sitemap()).map(({ url }) => url);

    for (const { slug } of TALK_LIST) {
      expect(urlList).toContain(`${BASE_URL}/talks/${slug}`);
    }
  });

  it('"전체"를 뺀 태그마다 태그 페이지를 주소용 이름으로 포함해요', async () => {
    const urlList = (await sitemap()).map(({ url }) => url);

    expect(urlList.filter((url) => url.includes('/tags/'))).toEqual([
      `${BASE_URL}/tags/code-review`,
      `${BASE_URL}/tags/${encodeURIComponent('회고')}`,
    ]);
  });

  it('주소가 겹치지 않아요', async () => {
    const urlList = (await sitemap()).map(({ url }) => url);

    expect(new Set(urlList).size).toBe(urlList.length);
  });
});
