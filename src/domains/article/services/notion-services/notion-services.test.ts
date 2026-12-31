// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const { pageToMarkdownMock, queryMock, toMarkdownStringMock, unstableCacheMock } = vi.hoisted(
  () => ({
    pageToMarkdownMock: vi.fn(),
    queryMock: vi.fn(),
    toMarkdownStringMock: vi.fn(),
    unstableCacheMock: vi.fn((callback: unknown) => callback),
  }),
);

vi.mock('@notionhq/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@notionhq/client')>()),
  Client: class {
    databases = {
      query: queryMock,
    };
  },
}));

vi.mock('notion-to-md', () => ({
  NotionToMarkdown: class {
    pageToMarkdown = pageToMarkdownMock;
    toMarkdownString = toMarkdownStringMock;
  },
}));

vi.mock('next/cache', () => ({
  unstable_cache: unstableCacheMock,
}));

interface PageOptions {
  date?: string;
  id: string;
  slug?: string;
  tagList?: string[];
  title?: string;
}

const createPage = ({ date, id, slug, tagList = [], title = `제목 ${id}` }: PageOptions) => ({
  id,
  properties: {
    Date: {
      date:
        date === undefined
          ? null
          : {
              start: date,
            },
      type: 'date',
    },
    Description: {
      rich_text: [
        {
          plain_text: `${title} 설명`,
        },
      ],
      type: 'rich_text',
    },
    Slug: {
      rich_text:
        slug === undefined
          ? []
          : [
              {
                plain_text: slug,
              },
            ],
      type: 'rich_text',
    },
    Tags: {
      multi_select: tagList.map((name) => ({
        name,
      })),
      type: 'multi_select',
    },
    ThumbnailImageUrl: {
      type: 'url',
      url: `https://img.example.com/${id}.png`,
    },
    Title: {
      title: [
        {
          plain_text: title,
        },
      ],
      type: 'title',
    },
  },
});

const mockPublishedPageList = (pageList: ReturnType<typeof createPage>[]) => {
  queryMock.mockResolvedValue({
    next_cursor: null,
    results: pageList,
  });
};

const createPageList = (count: number) =>
  Array.from(
    {
      length: count,
    },
    (_, index) =>
      createPage({
        id: `page-${index}`,
        slug: `slug-${index}`,
      }),
  );

const importServices = () => import('./notion-services');

describe('notion-services', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
    queryMock.mockReset();
    pageToMarkdownMock.mockReset();
    toMarkdownStringMock.mockReset();
  });

  describe('노션 페이지를 글로 바꿀 때', () => {
    it('제목, 설명, 태그, 날짜, 슬러그, 썸네일을 옮겨요', async () => {
      mockPublishedPageList([
        createPage({
          date: '2025-03-01',
          id: 'page-1',
          slug: 'hello-world',
          tagList: ['React', 'Next.js'],
          title: '안녕하세요',
        }),
      ]);

      const { getFeaturedArticle } = await importServices();

      expect(await getFeaturedArticle()).toEqual({
        date: '2025-03-01',
        description: '안녕하세요 설명',
        id: 'page-1',
        slug: 'hello-world',
        tagList: ['React', 'Next.js'],
        thumbnailImageUrl: 'https://img.example.com/page-1.png',
        title: '안녕하세요',
      });
    });

    it('서식 때문에 여러 조각으로 나뉜 제목을 이어 붙여요', async () => {
      const page = createPage({
        id: 'page-1',
      });

      page.properties.Title.title = [
        {
          plain_text: 'React ',
        },
        {
          plain_text: 'use',
        },
      ];

      mockPublishedPageList([page]);

      const { getFeaturedArticle } = await importServices();

      expect((await getFeaturedArticle())?.title).toBe('React use');
    });

    it('썸네일 주소가 없으면 thumbnailImageUrl이 undefined예요', async () => {
      const page = createPage({
        id: 'page-1',
      });

      (page.properties.ThumbnailImageUrl as { url: null | string }).url = null;
      mockPublishedPageList([page]);

      const { getFeaturedArticle } = await importServices();

      expect((await getFeaturedArticle())?.thumbnailImageUrl).toBeUndefined();
    });

    it('슬러그가 비어 있으면 페이지 id를 슬러그로 써요', async () => {
      mockPublishedPageList([
        createPage({
          id: 'page-1',
        }),
      ]);

      const { getFeaturedArticle } = await importServices();

      expect((await getFeaturedArticle())?.slug).toBe('page-1');
    });

    it('노션 속성의 타입이 바뀌면 빈 값과 페이지 id로 채워요', async () => {
      const { id, properties } = createPage({
        date: '2025-03-01',
        id: 'page-1',
        slug: 'hello-world',
        tagList: ['React'],
      });

      queryMock.mockResolvedValue({
        next_cursor: null,
        results: [
          {
            id,
            properties: Object.fromEntries(
              Object.keys(properties).map((name) => [
                name,
                {
                  type: 'checkbox',
                },
              ]),
            ),
          },
        ],
      });

      const { getFeaturedArticle } = await importServices();

      expect(await getFeaturedArticle()).toEqual({
        date: undefined,
        description: '',
        id: 'page-1',
        slug: 'page-1',
        tagList: [],
        thumbnailImageUrl: undefined,
        title: '',
      });
    });

    it('제목 내용이 없으면 빈 제목으로 둬요', async () => {
      const page = createPage({
        id: 'page-1',
      });

      Reflect.deleteProperty(page.properties.Title, 'title');
      mockPublishedPageList([page]);

      const { getFeaturedArticle } = await importServices();

      expect((await getFeaturedArticle())?.title).toBe('');
    });

    it('properties가 없는 결과는 건너뛰어요', async () => {
      queryMock.mockResolvedValue({
        next_cursor: null,
        results: [
          {
            id: 'partial',
          },
          createPage({
            id: 'page-1',
          }),
        ],
      });

      const { getPublishedArticleList } = await importServices();
      const { articleList } = await getPublishedArticleList();

      expect(articleList.map(({ id }) => id)).toEqual(['page-1']);
    });
  });

  describe('글 목록을 가져올 때', () => {
    it('next_cursor가 없어질 때까지 이어서 조회해 합쳐요', async () => {
      queryMock
        .mockResolvedValueOnce({
          next_cursor: 'cursor-1',
          results: [
            createPage({
              id: 'a',
            }),
          ],
        })
        .mockResolvedValueOnce({
          next_cursor: null,
          results: [
            createPage({
              id: 'b',
            }),
          ],
        });

      const { getPublishedArticleList } = await importServices();
      const { articleList } = await getPublishedArticleList();

      expect(articleList.map(({ id }) => id)).toEqual(['a', 'b']);
      expect(queryMock).toHaveBeenCalledTimes(2);

      expect(queryMock.mock.calls[1][0]).toMatchObject({
        start_cursor: 'cursor-1',
      });
    });

    it('운영 환경이 아니면 Pre-Published 글도 조회해요', async () => {
      mockPublishedPageList([]);

      const { getPublishedArticleList } = await importServices();

      await getPublishedArticleList();

      expect(queryMock.mock.calls[0][0].filter).toEqual({
        or: [
          {
            property: 'Status',
            select: {
              equals: 'Published',
            },
          },
          {
            property: 'Status',
            select: {
              equals: 'Pre-Published',
            },
          },
        ],
      });
    });

    it('운영 환경에서는 Published 글만 조회해요', async () => {
      vi.stubEnv('VERCEL_ENV', 'production');
      mockPublishedPageList([]);

      const { getPublishedArticleList } = await importServices();

      await getPublishedArticleList();

      expect(queryMock.mock.calls[0][0].filter).toEqual({
        property: 'Status',
        select: {
          equals: 'Published',
        },
      });
    });
  });

  describe('getPublishedArticleList', () => {
    it('기본으로 8개씩 잘라 주고 다음 커서를 알려줘요', async () => {
      mockPublishedPageList(createPageList(20));

      const { getPublishedArticleList } = await importServices();
      const { articleList, nextCursor } = await getPublishedArticleList();

      expect(articleList).toHaveLength(8);
      expect(articleList[0].id).toBe('page-0');
      expect(nextCursor).toBe('8');
    });

    it('startCursor 위치부터 이어서 돌려줘요', async () => {
      mockPublishedPageList(createPageList(20));

      const { getPublishedArticleList } = await importServices();

      const { articleList, nextCursor } = await getPublishedArticleList({
        startCursor: '8',
      });

      expect(articleList[0].id).toBe('page-8');
      expect(nextCursor).toBe('16');
    });

    it('마지막 페이지에서는 다음 커서가 null이에요', async () => {
      mockPublishedPageList(createPageList(20));

      const { getPublishedArticleList } = await importServices();

      const { articleList, nextCursor } = await getPublishedArticleList({
        startCursor: '16',
      });

      expect(articleList).toHaveLength(4);
      expect(nextCursor).toBeNull();
    });

    it('남은 글이 정확히 pageSize만큼이면 다음 커서가 null이에요', async () => {
      mockPublishedPageList(createPageList(8));

      const { getPublishedArticleList } = await importServices();

      expect((await getPublishedArticleList()).nextCursor).toBeNull();
    });

    it('excludeFeatured면 가장 최신 글을 빼요', async () => {
      mockPublishedPageList(createPageList(3));

      const { getPublishedArticleList } = await importServices();

      const { articleList } = await getPublishedArticleList({
        excludeFeatured: true,
      });

      expect(articleList.map(({ id }) => id)).toEqual(['page-1', 'page-2']);
    });

    it('태그가 있으면 그 태그가 달린 글만 돌려줘요', async () => {
      mockPublishedPageList([
        createPage({
          id: 'a',
          tagList: ['React'],
        }),
        createPage({
          id: 'b',
          tagList: ['CSS'],
        }),
        createPage({
          id: 'c',
          tagList: ['React', 'CSS'],
        }),
      ]);

      const { getPublishedArticleList } = await importServices();

      const { articleList } = await getPublishedArticleList({
        tag: 'React',
      });

      expect(articleList.map(({ id }) => id)).toEqual(['a', 'c']);
    });

    it('태그가 "전체"면 걸러내지 않아요', async () => {
      mockPublishedPageList(createPageList(3));

      const { ALL_TAG_NAME, getPublishedArticleList } = await importServices();

      const { articleList } = await getPublishedArticleList({
        tag: ALL_TAG_NAME,
      });

      expect(articleList).toHaveLength(3);
    });
  });

  describe('getArticleTagFilterList', () => {
    it('"전체"를 맨 앞에 두고 태그를 이름순으로 정렬해 개수와 함께 돌려줘요', async () => {
      mockPublishedPageList([
        createPage({
          id: 'a',
          tagList: ['React', 'CSS'],
        }),
        createPage({
          id: 'b',
          tagList: ['React'],
        }),
        createPage({
          id: 'c',
        }),
      ]);

      const { getArticleTagFilterList } = await importServices();

      expect(await getArticleTagFilterList()).toEqual([
        {
          count: 3,
          id: 'all',
          name: '전체',
          slug: '',
        },
        {
          count: 1,
          id: 'CSS',
          name: 'CSS',
          slug: 'css',
        },
        {
          count: 2,
          id: 'React',
          name: 'React',
          slug: 'react',
        },
      ]);
    });

    it.each([
      ['React', 'react'],
      ['Code Review', 'code-review'],
      ['shadcn/ui', 'shadcn-ui'],
      ['Next.js', 'next-js'],
      ['JavaScript', 'javascript'],
      ['styled-components', 'styled-components'],
      ['회고', '회고'],
    ])('태그 "%s"의 주소용 이름은 "%s"예요', async (name, slug) => {
      mockPublishedPageList([
        createPage({
          id: 'a',
          tagList: [name],
        }),
      ]);

      const { getArticleTagFilterList } = await importServices();
      const [, tag] = await getArticleTagFilterList();

      expect(tag.slug).toBe(slug);
    });

    it('글이 8개를 넘어도 전부 집계해요', async () => {
      mockPublishedPageList(
        Array.from(
          {
            length: 12,
          },
          (_, index) =>
            createPage({
              id: `page-${index}`,
              tagList: ['React'],
            }),
        ),
      );

      const { getArticleTagFilterList } = await importServices();
      const [all, react] = await getArticleTagFilterList();

      expect(all.count).toBe(12);
      expect(react.count).toBe(12);
    });
  });

  describe('getArticleTagList', () => {
    it('캐시에 태그가 없는 글이 있어도 나머지 태그를 집계해요', async () => {
      unstableCacheMock.mockReturnValueOnce(async () => [
        {
          id: 'a',
          slug: 'a',
          title: 'A',
        },
        {
          id: 'b',
          slug: 'b',
          tagList: ['React'],
          title: 'B',
        },
      ]);

      const { getArticleTagList } = await importServices();

      expect(await getArticleTagList()).toMatchObject([
        {
          count: 1,
          name: 'React',
        },
      ]);
    });

    it('"전체" 없이 태그만 이름순으로 돌려줘요', async () => {
      mockPublishedPageList([
        createPage({
          id: 'a',
          tagList: ['React', 'CSS'],
        }),
        createPage({
          id: 'b',
          tagList: ['React'],
        }),
      ]);

      const { getArticleTagList } = await importServices();

      expect(await getArticleTagList()).toEqual([
        {
          count: 1,
          id: 'CSS',
          name: 'CSS',
          slug: 'css',
        },
        {
          count: 2,
          id: 'React',
          name: 'React',
          slug: 'react',
        },
      ]);
    });
  });

  describe('getArticleBySlug', () => {
    it('글이 있으면 글 정보와 마크다운을 돌려줘요', async () => {
      mockPublishedPageList([
        createPage({
          id: 'page-0',
          slug: 'other',
        }),
        createPage({
          id: 'page-1',
          slug: 'hello',
        }),
      ]);

      pageToMarkdownMock.mockResolvedValue(['block']);

      toMarkdownStringMock.mockReturnValue({
        parent: '# 본문',
      });

      const { getArticleBySlug } = await importServices();
      const { article, markdown } = await getArticleBySlug('hello');

      expect(article?.slug).toBe('hello');
      expect(markdown).toBe('# 본문');
      expect(pageToMarkdownMock).toHaveBeenCalledWith('page-1');
    });

    it('글마다 노션을 따로 조회하지 않고 받아 둔 목록에서 찾아요', async () => {
      mockPublishedPageList([
        createPage({
          id: 'page-1',
          slug: 'hello',
        }),
      ]);

      pageToMarkdownMock.mockResolvedValue([]);

      toMarkdownStringMock.mockReturnValue({
        parent: '',
      });

      const { getArticleBySlug } = await importServices();

      await getArticleBySlug('hello');

      expect(queryMock).toHaveBeenCalledOnce();
      expect(queryMock.mock.calls[0][0].filter).not.toHaveProperty('and');
    });

    it('슬러그가 비어 있는 글은 id로 찾아요', async () => {
      mockPublishedPageList([
        createPage({
          id: 'page-1',
        }),
      ]);

      pageToMarkdownMock.mockResolvedValue([]);

      toMarkdownStringMock.mockReturnValue({
        parent: '',
      });

      const { getArticleBySlug } = await importServices();
      const { article } = await getArticleBySlug('page-1');

      expect(article?.id).toBe('page-1');
    });

    it('글이 없으면 article이 null이고 마크다운을 만들지 않아요', async () => {
      mockPublishedPageList([
        createPage({
          id: 'page-1',
          slug: 'hello',
        }),
      ]);

      const { getArticleBySlug } = await importServices();

      expect(await getArticleBySlug('missing')).toEqual({
        article: null,
        markdown: '',
      });

      expect(pageToMarkdownMock).not.toHaveBeenCalled();
    });
  });
});
