import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import { renderServer } from '@/test/render-server';
import TagPage, { generateMetadata, generateStaticParams } from './page';

const { getPublishedArticleListMock } = vi.hoisted(() => ({
  getPublishedArticleListMock: vi.fn(async () => ({
    articleList: [
      {
        id: 'a',
        slug: 'first',
        title: '첫 글',
      },
    ],
    nextCursor: null,
  })),
}));

vi.mock('@/domains/article/services', () => {
  const tagList = [
    {
      count: 1,
      id: '코드 리뷰',
      name: '코드 리뷰',
      slug: '코드-리뷰',
    },
  ];

  return {
    ALL_TAG_NAME: '전체',
    getArticleTagFilterList: vi.fn(async () => tagList),
    getArticleTagList: vi.fn(async () => tagList),
    getPublishedArticleList: getPublishedArticleListMock,
  };
});

const createProps = (tag: string) => ({
  params: Promise.resolve({
    tag: encodeURIComponent(tag),
  }),
});

describe('TagPage', () => {
  it('태그마다 정적 페이지를 만들어요', async () => {
    expect(await generateStaticParams()).toEqual([
      {
        tag: '코드-리뷰',
      },
    ]);
  });

  it('자기 주소를 canonical과 og:url로 쓰고 제목에 태그 이름을 담아요', async () => {
    const path = `/tags/${encodeURIComponent('코드-리뷰')}`;

    expect(await generateMetadata(createProps('코드-리뷰'))).toMatchObject({
      alternates: {
        canonical: path,
      },
      openGraph: {
        title: '코드 리뷰 관련 글',
        url: path,
      },
      title: '코드 리뷰 관련 글',
    });
  });

  it('없는 태그의 제목은 찾지 못했다고 알려줘요', async () => {
    expect((await generateMetadata(createProps('unknown'))).title).toBe('페이지를 찾지 못했어요');
  });

  it('그 태그의 글만 조회해 선택된 태그와 함께 보여줘요', async () => {
    await renderServer(await TagPage(createProps('코드-리뷰')));

    expect(getPublishedArticleListMock).toHaveBeenCalledWith({
      tag: '코드 리뷰',
    });

    expect(
      screen.getByRole('link', {
        name: '첫 글 글 읽기',
      }),
    ).toHaveAttribute('href', '/articles/first');

    expect(
      screen.getByRole('link', {
        name: /^코드 리뷰 태그/,
      }),
    ).toHaveAttribute('aria-current', 'page');
  });

  it('"전체"는 홈으로 보내요', async () => {
    await expect(TagPage(createProps('전체'))).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/;307;',
    });
  });

  it('없는 태그는 404로 처리해요', async () => {
    await expect(TagPage(createProps('unknown'))).rejects.toMatchObject({
      digest: 'NEXT_HTTP_ERROR_FALLBACK;404',
    });
  });
});
