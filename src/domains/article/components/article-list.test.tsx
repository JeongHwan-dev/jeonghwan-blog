import { Suspense } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { ArticleList } from './article-list';

import type { ReactNode } from 'react';
import type { Article, GetPublishedArticleListResponse } from '@/domains/article/services';

class IntersectionObserverMock {
  static instanceList: IntersectionObserverMock[] = [];

  elementSet = new Set<Element>();

  constructor(private callback: IntersectionObserverCallback) {
    IntersectionObserverMock.instanceList.push(this);
  }

  disconnect() {
    this.elementSet.clear();
  }

  intersect(isIntersecting = true) {
    for (const target of this.elementSet) {
      this.callback(
        [
          {
            isIntersecting,
            target,
          } as IntersectionObserverEntry,
        ],
        this as unknown as IntersectionObserver,
      );
    }
  }

  observe(element: Element) {
    this.elementSet.add(element);
  }

  unobserve(element: Element) {
    this.elementSet.delete(element);
  }
}

const createArticleList = (start: number, count: number): Article[] =>
  Array.from(
    {
      length: count,
    },
    (_, index) => ({
      id: `article-${start + index}`,
      slug: `slug-${start + index}`,
      title: `글 ${start + index}`,
    }),
  );

const fetchMock = vi.fn<(input: string) => Promise<Response>>();

const mockNextPage = (response: GetPublishedArticleListResponse) => {
  fetchMock.mockResolvedValueOnce(Response.json(response));
};

const scrollToLastItem = async () => {
  await act(async () => {
    for (const observer of IntersectionObserverMock.instanceList) {
      observer.intersect();
    }
  });
};

const getObservedElementList = () =>
  IntersectionObserverMock.instanceList.flatMap(({ elementSet }) => [...elementSet]);

const getRequestedSearchParams = (callIndex = 0) =>
  new URL(fetchMock.mock.calls[callIndex][0], 'https://blog.example.com').searchParams;

interface RenderOptions {
  excludeFeatured?: boolean;
  initialData: GetPublishedArticleListResponse;
  tag?: string;
}

const renderArticleList = async ({ excludeFeatured, initialData, tag }: RenderOptions) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 60 * 1000,
      },
    },
  });

  const articleListPromise = Promise.resolve(initialData);

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>{children}</Suspense>
    </QueryClientProvider>
  );

  await act(async () => {
    render(
      <ArticleList
        articleListPromise={articleListPromise}
        excludeFeatured={excludeFeatured}
        tag={tag}
      />,
      {
        wrapper,
      },
    );
  });
};

describe('ArticleList', () => {
  beforeEach(() => {
    IntersectionObserverMock.instanceList = [];
    fetchMock.mockReset();
    vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('서버에서 받은 첫 페이지를 글 링크로 보여줘요', async () => {
    await renderArticleList({
      initialData: {
        articleList: createArticleList(0, 3),
        nextCursor: null,
      },
    });

    expect(screen.getAllByRole('listitem')).toHaveLength(3);

    expect(
      screen.getByRole('link', {
        name: '글 0 글 읽기',
      }),
    ).toHaveAttribute('href', '/articles/slug-0');

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('다음 페이지가 있으면 마지막 항목만 지켜봐요', async () => {
    await renderArticleList({
      initialData: {
        articleList: createArticleList(0, 8),
        nextCursor: '8',
      },
    });

    const itemList = screen.getAllByRole('listitem');

    expect(getObservedElementList()).toEqual([itemList.at(-1)]);
  });

  it('다음 페이지가 없으면 아무것도 지켜보지 않아요', async () => {
    await renderArticleList({
      initialData: {
        articleList: createArticleList(0, 3),
        nextCursor: null,
      },
    });

    expect(getObservedElementList()).toEqual([]);
  });

  it('마지막 항목이 화면에 들어오면 다음 페이지를 불러와 이어 붙여요', async () => {
    mockNextPage({
      articleList: createArticleList(8, 2),
      nextCursor: null,
    });

    await renderArticleList({
      initialData: {
        articleList: createArticleList(0, 8),
        nextCursor: '8',
      },
    });

    await scrollToLastItem();

    expect(
      await screen.findByRole('link', {
        name: '글 9 글 읽기',
      }),
    ).toBeInTheDocument();

    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(fetchMock.mock.calls[0][0]).toMatch(/^\/api\/articles\?/);
    expect(getRequestedSearchParams().get('startCursor')).toBe('8');
  });

  it('태그와 excludeFeatured를 다음 페이지 요청에 실어요', async () => {
    mockNextPage({
      articleList: [],
      nextCursor: null,
    });

    await renderArticleList({
      excludeFeatured: true,
      initialData: {
        articleList: createArticleList(0, 8),
        nextCursor: '8',
      },
      tag: '회고',
    });

    await scrollToLastItem();

    const searchParams = getRequestedSearchParams();

    expect(searchParams.get('tag')).toBe('회고');
    expect(searchParams.get('excludeFeatured')).toBe('true');
  });

  it('태그와 excludeFeatured가 없으면 요청에 넣지 않아요', async () => {
    mockNextPage({
      articleList: [],
      nextCursor: null,
    });

    await renderArticleList({
      initialData: {
        articleList: createArticleList(0, 8),
        nextCursor: '8',
      },
    });

    await scrollToLastItem();

    const searchParams = getRequestedSearchParams();

    expect(searchParams.has('tag')).toBe(false);
    expect(searchParams.has('excludeFeatured')).toBe(false);
  });

  it('여러 페이지를 차례로 불러와요', async () => {
    mockNextPage({
      articleList: createArticleList(8, 8),
      nextCursor: '16',
    });

    mockNextPage({
      articleList: createArticleList(16, 1),
      nextCursor: null,
    });

    await renderArticleList({
      initialData: {
        articleList: createArticleList(0, 8),
        nextCursor: '8',
      },
    });

    await scrollToLastItem();

    await screen.findByRole('link', {
      name: '글 15 글 읽기',
    });

    await scrollToLastItem();

    expect(
      await screen.findByRole('link', {
        name: '글 16 글 읽기',
      }),
    ).toBeInTheDocument();

    expect(getRequestedSearchParams(1).get('startCursor')).toBe('16');
  });

  it('마지막 페이지까지 불러오면 더 요청하지 않아요', async () => {
    mockNextPage({
      articleList: createArticleList(8, 2),
      nextCursor: null,
    });

    await renderArticleList({
      initialData: {
        articleList: createArticleList(0, 8),
        nextCursor: '8',
      },
    });

    await scrollToLastItem();

    await screen.findByRole('link', {
      name: '글 9 글 읽기',
    });

    await scrollToLastItem();

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(getObservedElementList()).toEqual([]);
  });

  it('다음 페이지를 불러오지 못하면 기존 글을 남기고 자동 요청을 멈추고, 다시 시도하면 이어서 불러와요', async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          message: 'Internal Server Error',
        },
        {
          status: 500,
        },
      ),
    );

    mockNextPage({
      articleList: createArticleList(8, 2),
      nextCursor: null,
    });

    await renderArticleList({
      initialData: {
        articleList: createArticleList(0, 8),
        nextCursor: '8',
      },
    });

    await scrollToLastItem();

    const retryButton = await screen.findByRole('button', {
      name: '다시 시도',
    });

    expect(screen.getByRole('alert')).toHaveTextContent('다음 글을 불러오지 못했어요');
    expect(getObservedElementList()).toEqual([]);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(screen.getAllByRole('listitem')).toHaveLength(8);

    fireEvent.click(retryButton);

    await screen.findByRole('link', {
      name: '글 9 글 읽기',
    });

    expect(getRequestedSearchParams(1).get('startCursor')).toBe('8');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('마지막 항목이 화면 밖에 있으면 요청하지 않아요', async () => {
    await renderArticleList({
      initialData: {
        articleList: createArticleList(0, 8),
        nextCursor: '8',
      },
    });

    await act(async () => {
      for (const observer of IntersectionObserverMock.instanceList) {
        observer.intersect(false);
      }
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('다음 페이지를 불러오는 동안 스켈레톤을 이어서 보여주고 다시 요청하지 않아요', async () => {
    fetchMock.mockReturnValue(Promise.withResolvers<Response>().promise);

    await renderArticleList({
      initialData: {
        articleList: createArticleList(0, 8),
        nextCursor: '8',
      },
    });

    await scrollToLastItem();

    await vi.waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(10));
    expect(screen.getAllByRole('link')).toHaveLength(8);
    expect(getObservedElementList()).toEqual([]);
  });
});
