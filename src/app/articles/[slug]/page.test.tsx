import { Blob as NodeBlob } from 'node:buffer';

import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { renderServer } from '@/test/render-server';
import ArticleDetailPage, { generateMetadata, generateStaticParams } from './page';

import type { Article } from '@/domains/article/services';

const { getArticleBySlugMock } = vi.hoisted(() => ({
  getArticleBySlugMock: vi.fn(),
}));

vi.mock('next/cache', () => ({
  unstable_cache: <T,>(callback: T) => callback,
}));

vi.mock('@/domains/article/services', () => ({
  getArticleBySlug: getArticleBySlugMock,
  getPublishedArticleList: vi.fn(async () => ({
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

const ARTICLE: Article = {
  date: '2025-03-01',
  description: '첫 글 설명',
  id: 'a',
  slug: 'first',
  tagList: ['React'],
  title: '</script> 첫 글',
};

const createProps = () => ({
  params: Promise.resolve({
    slug: 'first',
  }),
});

const mockArticle = (article: Article | null) => {
  getArticleBySlugMock.mockResolvedValue({
    article,
    markdown: '## 첫 제목\n\n본문이에요.',
  });
};

describe('ArticleDetailPage', () => {
  beforeEach(() => {
    vi.stubGlobal('Blob', NodeBlob);
    mockArticle(ARTICLE);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('글마다 정적 페이지를 만들어요', async () => {
    expect(await generateStaticParams()).toEqual([
      {
        slug: 'first',
      },
    ]);
  });

  it('자기 주소를 canonical로 쓰고, 썸네일이 없으면 만들어 둔 공유 이미지를 써요', async () => {
    expect(await generateMetadata(createProps())).toMatchObject({
      alternates: {
        canonical: '/articles/first',
      },
      openGraph: {
        images: [
          {
            url: '/articles/first/og',
          },
        ],
        publishedTime: '2025-03-01',
      },
      twitter: {
        images: ['/articles/first/og'],
      },
    });
  });

  it('썸네일이 있으면 공유 이미지로 써요', async () => {
    mockArticle({
      ...ARTICLE,
      thumbnailImageUrl: 'https://img.example.com/a.png',
    });

    expect(await generateMetadata(createProps())).toMatchObject({
      openGraph: {
        images: [
          {
            url: 'https://img.example.com/a.png',
          },
        ],
      },
      twitter: {
        images: ['https://img.example.com/a.png'],
      },
    });
  });

  it('제목, 날짜, 읽는 시간, 본문, 목차를 보여줘요', async () => {
    await renderServer(await ArticleDetailPage(createProps()));

    expect(
      screen.getByRole('heading', {
        level: 1,
      }),
    ).toHaveTextContent('</script> 첫 글');

    expect(screen.getByText('2025년 3월 1일')).toBeInTheDocument();
    expect(screen.getByText('1분')).toBeInTheDocument();
    expect(screen.getByText('본문이에요.')).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: '첫 제목',
      }),
    ).toHaveAttribute('href', '#첫-제목');
  });

  it('제목에 </script>가 있어도 구조화 데이터가 깨지지 않아요', async () => {
    await renderServer(await ArticleDetailPage(createProps()));

    const jsonLd = document.querySelector('script[type="application/ld+json"]')?.textContent;

    expect(JSON.parse(jsonLd ?? '')).toMatchObject({
      '@type': 'BlogPosting',
      headline: '</script> 첫 글',
      url: 'https://blog.example.com/articles/first',
    });
  });

  it('썸네일이 있으면 본문 위에 먼저 불러와요', async () => {
    mockArticle({
      ...ARTICLE,
      thumbnailImageUrl: '/a.png',
    });

    await renderServer(await ArticleDetailPage(createProps()));

    expect(
      screen.getByRole('img', {
        name: ARTICLE.title,
      }),
    ).toHaveAttribute('fetchpriority', 'high');
  });

  it('없는 글은 404로 처리하고 제목에서 찾지 못했다고 알려줘요', async () => {
    mockArticle(null);

    expect((await generateMetadata(createProps())).title).toBe('페이지를 찾지 못했어요');

    await expect(ArticleDetailPage(createProps())).rejects.toMatchObject({
      digest: 'NEXT_HTTP_ERROR_FALLBACK;404',
    });
  });
});
