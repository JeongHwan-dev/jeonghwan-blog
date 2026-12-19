import type { ReactNode } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { Article } from '@/domains/article/services';
import { ArticleSearchPanel } from './article-search-panel';

const ARTICLE_LIST: Article[] = [
  {
    description: '서버 컴포넌트 데이터 조회',
    id: 'article-1',
    slug: 'react-server-components',
    tagList: ['React'],
    title: 'React 서버 컴포넌트',
  },
  {
    description: '변수 이름 짓기',
    id: 'article-2',
    slug: 'naming',
    tagList: ['Code Quality'],
    title: '좋은 이름',
  },
];

const fetchMock = vi.fn<typeof fetch>();

const renderArticleSearchPanel = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  render(<ArticleSearchPanel />, { wrapper });
};

const getResultTitleList = () =>
  screen.getAllByRole('link').map((link) => link.querySelector('span')?.textContent ?? '');

describe('ArticleSearchPanel', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(
      Response.json({
        articleList: ARTICLE_LIST,
        nextCursor: null,
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('검색어가 없으면 전체 글을 보여 줘요', async () => {
    renderArticleSearchPanel();

    expect(await screen.findByRole('link', { name: /React 서버 컴포넌트/ })).toHaveAttribute(
      'href',
      '/articles/react-server-components',
    );
    expect(getResultTitleList()).toEqual(['React 서버 컴포넌트', '좋은 이름']);
  });

  it('제목, 설명, 태그에서 대소문자 없이 찾아요', async () => {
    renderArticleSearchPanel();
    await screen.findAllByRole('link');

    const input = screen.getByRole('searchbox', { name: '검색어' });

    await userEvent.type(input, 'react');
    expect(getResultTitleList()).toEqual(['React 서버 컴포넌트']);

    await userEvent.clear(input);
    await userEvent.type(input, '변수');
    expect(getResultTitleList()).toEqual(['좋은 이름']);

    await userEvent.clear(input);
    await userEvent.type(input, 'code quality');
    expect(getResultTitleList()).toEqual(['좋은 이름']);
  });

  it('맞는 글이 없으면 안내 문구를 보여 줘요', async () => {
    renderArticleSearchPanel();
    await screen.findAllByRole('link');

    await userEvent.type(screen.getByRole('searchbox', { name: '검색어' }), '없는 글');

    expect(screen.getByText("'없는 글'에 맞는 글이 없어요")).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('목록을 불러오지 못하면 실패 문구를 보여 줘요', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }));

    renderArticleSearchPanel();

    expect(await screen.findByText('글 목록을 불러오지 못했어요')).toBeInTheDocument();
  });
});
