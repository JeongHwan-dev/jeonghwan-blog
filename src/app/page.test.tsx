import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { renderServer } from '@/test/render-server';
import HomePage from './page';

const { getFeaturedArticleMock, getPublishedArticleListMock } = vi.hoisted(() => ({
  getFeaturedArticleMock: vi.fn(),
  getPublishedArticleListMock: vi.fn(),
}));

vi.mock('@/domains/article/services', () => ({
  ALL_TAG_NAME: '전체',
  getArticleTagFilterList: vi.fn(async () => [
    {
      count: 2,
      id: 'all',
      name: '전체',
      slug: '',
    },
  ]),
  getFeaturedArticle: getFeaturedArticleMock,
  getPublishedArticleList: getPublishedArticleListMock,
}));

describe('HomePage', () => {
  beforeEach(() => {
    getFeaturedArticleMock.mockResolvedValue({
      date: '2025-03-02',
      description: '최신 글 설명',
      id: 'a',
      slug: 'latest',
      tagList: ['React'],
      thumbnailImageUrl: '/latest.png',
      title: '최신 글',
    });

    getPublishedArticleListMock.mockResolvedValue({
      articleList: [
        {
          date: '2025-03-01',
          description: '이전 글 설명',
          id: 'b',
          slug: 'previous',
          tagList: ['회고'],
          thumbnailImageUrl: '/previous.png',
          title: '이전 글',
        },
      ],
      nextCursor: null,
    });
  });

  it('대표 글을 NEW 배지, 태그, 설명, 날짜와 함께 보여줘요', async () => {
    await renderServer(<HomePage />);

    const link = screen.getByRole('link', {
      name: '최신 글 글 읽기',
    });

    expect(link).toHaveAttribute('href', '/articles/latest');
    expect(within(link).getByText('NEW')).toBeInTheDocument();
    expect(within(link).getByText('React')).toBeInTheDocument();
    expect(within(link).getByText('최신 글 설명')).toBeInTheDocument();
    expect(within(link).getByText('2025년 3월 2일')).toBeInTheDocument();
  });

  it('대표 글을 뺀 목록을 "전체" 태그가 선택된 상태로 보여줘요', async () => {
    await renderServer(<HomePage />);

    expect(getPublishedArticleListMock).toHaveBeenCalledWith({
      excludeFeatured: true,
    });

    const link = screen.getByRole('link', {
      name: '이전 글 글 읽기',
    });

    expect(within(link).getByText('회고')).toBeInTheDocument();
    expect(within(link).getByText('이전 글 설명')).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: /^전체 태그/,
      }),
    ).toHaveAttribute('aria-current', 'page');
  });

  it('대표 글은 설명, 날짜, 썸네일이 없어도 그려요', async () => {
    getFeaturedArticleMock.mockResolvedValue({
      id: 'a',
      slug: 'latest',
      title: '최신 글',
    });

    await renderServer(<HomePage />);

    const link = screen.getByRole('link', {
      name: '최신 글 글 읽기',
    });

    expect(link.querySelector('img')).toBeNull();
    expect(link.querySelector('time')).toBeNull();
  });

  it('글이 하나도 없으면 대표 글을 그리지 않아요', async () => {
    getFeaturedArticleMock.mockResolvedValue(undefined);

    await renderServer(<HomePage />);

    expect(screen.queryByText('NEW')).toBeNull();
  });
});
