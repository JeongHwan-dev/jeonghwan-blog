import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { ArticleSearchPanel } from './article-search-panel';

import type { ReactNode } from 'react';
import type { Article } from '@/domains/article/services';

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
const pushMock = vi.fn();
const onClose = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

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

  render(<ArticleSearchPanel onClose={onClose} />, {
    wrapper,
  });
};

const getInput = () =>
  screen.getByRole('textbox', {
    name: '검색어',
  });

const getResultHrefList = () =>
  screen.getAllByRole('link').map((link) => link.getAttribute('href'));

const getActiveHrefList = () =>
  screen
    .getAllByRole('link')
    .filter((link) => link.dataset.active === 'true')
    .map((link) => link.getAttribute('href'));

describe('ArticleSearchPanel', () => {
  beforeEach(() => {
    fetchMock.mockReset();

    fetchMock.mockResolvedValue(
      Response.json({
        articleList: ARTICLE_LIST,
        nextCursor: null,
      }),
    );

    pushMock.mockReset();
    onClose.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('검색어가 없으면 결과를 보여 주지 않아요', async () => {
    renderArticleSearchPanel();

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());

    expect(
      screen.queryByRole('list', {
        name: '검색 결과',
      }),
    ).toBeNull();

    expect(screen.queryByRole('link')).toBeNull();
  });

  it('제목, 설명, 태그에서 대소문자 없이 찾아요', async () => {
    renderArticleSearchPanel();

    await userEvent.type(getInput(), 'react');

    await screen.findByRole('list', {
      name: '검색 결과',
    });

    expect(getResultHrefList()).toEqual(['/articles/react-server-components']);

    await userEvent.clear(getInput());
    await userEvent.type(getInput(), '변수');
    expect(getResultHrefList()).toEqual(['/articles/naming']);

    await userEvent.clear(getInput());
    await userEvent.type(getInput(), 'code quality');
    expect(getResultHrefList()).toEqual(['/articles/naming']);
  });

  it('찾은 글자를 강조해요', async () => {
    renderArticleSearchPanel();

    await userEvent.type(getInput(), 'react');

    await screen.findByRole('list', {
      name: '검색 결과',
    });

    expect([...document.querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual([
      'React',
      'React',
    ]);
  });

  it('화살표 키로 고른 글로 Enter를 눌러 이동하고 닫아요', async () => {
    renderArticleSearchPanel();

    await userEvent.type(getInput(), 'e');

    await screen.findByRole('list', {
      name: '검색 결과',
    });

    expect(getActiveHrefList()).toEqual(['/articles/react-server-components']);

    await userEvent.keyboard('{ArrowDown}');
    expect(getActiveHrefList()).toEqual(['/articles/naming']);

    await userEvent.keyboard('{ArrowDown}{ArrowUp}{ArrowDown}{Enter}');

    expect(pushMock).toHaveBeenCalledWith('/articles/naming');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('맞는 글이 없으면 안내 문구를 보여 줘요', async () => {
    renderArticleSearchPanel();

    await userEvent.type(getInput(), '없는 글');

    expect(await screen.findByText("'없는 글'에 맞는 글이 없어요")).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('목록을 불러오지 못하면 실패 문구를 보여 줘요', async () => {
    fetchMock.mockResolvedValue(
      new Response(null, {
        status: 500,
      }),
    );

    renderArticleSearchPanel();

    await userEvent.type(getInput(), 'react');

    expect(await screen.findByText('글 목록을 불러오지 못했어요')).toBeInTheDocument();
  });
});
