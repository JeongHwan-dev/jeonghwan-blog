// @vitest-environment node
import { NextRequest } from 'next/server';

import { describe, expect, it, vi } from 'vite-plus/test';

import { GET } from './route';

vi.mock('@/domains/article/services', () => ({
  getArticleTagList: vi.fn(async () => [
    {
      count: 1,
      id: '코드 리뷰',
      name: '코드 리뷰',
      slug: '코드-리뷰',
    },
  ]),
}));

const request = (query: string) => new NextRequest(`https://blog.example.com/tags${query}`);

describe('GET /tags', () => {
  it('태그 이름을 태그 페이지로 영구 이동해요', async () => {
    await expect(GET(request(`?tag=${encodeURIComponent('코드 리뷰')}`))).rejects.toMatchObject({
      digest: `NEXT_REDIRECT;replace;/tags/${encodeURIComponent('코드-리뷰')};308;`,
    });
  });

  it.each(['', '?tag=unknown'])('태그를 찾을 수 없으면(%j) 홈으로 임시 이동해요', async (query) => {
    await expect(GET(request(query))).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/;307;',
    });
  });
});
