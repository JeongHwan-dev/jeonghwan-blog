// @vitest-environment node
import { imageSize } from 'image-size';
import { describe, expect, it, vi } from 'vite-plus/test';

import { generateStaticParams, GET } from './route';

vi.mock('@/domains/article/services', () => ({
  getPublishedArticleList: vi.fn(async () => ({
    articleList: [
      {
        id: 'a',
        slug: 'first',
        title: '썸네일이 없는 글',
      },
      {
        id: 'b',
        slug: 'second',
        thumbnailImageUrl: 'https://img.example.com/b.png',
        title: '썸네일이 있는 글',
      },
    ],
    nextCursor: null,
  })),
}));

const requestImage = (slug: string) =>
  GET(new Request(`https://blog.example.com/articles/${slug}/og`), {
    params: Promise.resolve({
      slug,
    }),
  });

describe('GET /articles/[slug]/og', () => {
  it('썸네일이 없는 글의 공유 이미지만 미리 만들어요', async () => {
    expect(await generateStaticParams()).toEqual([
      {
        slug: 'first',
      },
    ]);
  });

  it('1200×630 PNG를 돌려줘요', async () => {
    const response = await requestImage('first');

    expect(response.headers.get('Content-Type')).toBe('image/png');

    expect(imageSize(new Uint8Array(await response.arrayBuffer()))).toMatchObject({
      height: 630,
      type: 'png',
      width: 1200,
    });
  });

  it('없는 글은 404를 돌려줘요', async () => {
    expect((await requestImage('unknown')).status).toBe(404);
  });
});
