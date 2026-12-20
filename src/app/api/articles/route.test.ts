// @vitest-environment node
import { NextRequest } from 'next/server';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { GET } from './route';

const { getPublishedArticleListMock } = vi.hoisted(() => ({
  getPublishedArticleListMock: vi.fn(),
}));

vi.mock('@/domains/article/services', () => ({
  getPublishedArticleList: getPublishedArticleListMock,
}));

const request = (query = '') => new NextRequest(`https://blog.example.com/api/articles${query}`);

describe('GET /api/articles', () => {
  beforeEach(() => {
    getPublishedArticleListMock.mockReset();

    getPublishedArticleListMock.mockResolvedValue({
      articleList: [],
      nextCursor: null,
    });
  });

  it('쿼리가 없으면 기본값으로 글 목록을 조회해요', async () => {
    await GET(request());

    expect(getPublishedArticleListMock).toHaveBeenCalledWith({
      excludeFeatured: false,
      pageSize: undefined,
      startCursor: undefined,
      tag: undefined,
    });
  });

  it('쿼리 값을 서비스에 넘겨요', async () => {
    await GET(request('?tag=React&startCursor=8&pageSize=4&excludeFeatured=true'));

    expect(getPublishedArticleListMock).toHaveBeenCalledWith({
      excludeFeatured: true,
      pageSize: 4,
      startCursor: '8',
      tag: 'React',
    });
  });

  it('인코딩된 한글 태그를 풀어서 넘겨요', async () => {
    await GET(request(`?tag=${encodeURIComponent('회고')}`));

    expect(getPublishedArticleListMock.mock.calls[0][0].tag).toBe('회고');
  });

  it('숫자가 아닌 pageSize는 무시해요', async () => {
    await GET(request('?pageSize=abc'));

    expect(getPublishedArticleListMock.mock.calls[0][0].pageSize).toBeUndefined();
  });

  it('서비스 결과를 JSON으로 돌려주고 CDN 캐시 헤더를 붙여요', async () => {
    const result = {
      articleList: [
        {
          id: 'a',
          slug: 'a',
          title: 'A',
        },
      ],
      nextCursor: '8',
    };

    getPublishedArticleListMock.mockResolvedValue(result);

    const response = await GET(request());

    expect(await response.json()).toEqual(result);

    expect(response.headers.get('Cache-Control')).toBe(
      'public, s-maxage=300, stale-while-revalidate=3600',
    );
  });
});
