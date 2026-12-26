import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { GET } from './route';

import type { Article } from '@/domains/article/services';

const { getPublishedArticleListMock } = vi.hoisted(() => ({
  getPublishedArticleListMock: vi.fn(),
}));

vi.mock('@/domains/article/services', () => ({
  getPublishedArticleList: getPublishedArticleListMock,
}));

const ARTICLE: Article = {
  date: '2025-03-01',
  description: '"따옴표" & <b>태그</b>',
  id: 'a',
  slug: 'first',
  tagList: ['R&D', '회고'],
  title: 'Array<T> & "제네릭"',
};

const mockArticleList = (articleList: Article[]) => {
  getPublishedArticleListMock.mockResolvedValue({
    articleList,
    nextCursor: null,
  });
};

const getItemList = async () => {
  const xml = await (await GET()).text();
  const feed = new DOMParser().parseFromString(xml, 'application/xml');

  expect(feed.querySelector('parsererror')).toBeNull();

  return [...feed.querySelectorAll('item')];
};

const getText = (item: Element, selector: string) => item.querySelector(selector)?.textContent;

describe('GET /feed.xml', () => {
  beforeEach(() => {
    getPublishedArticleListMock.mockReset();
  });

  it('RSS로 응답하고 모든 글을 조회해요', async () => {
    mockArticleList([]);

    const response = await GET();

    expect(response.headers.get('Content-Type')).toBe('application/rss+xml; charset=utf-8');

    expect(getPublishedArticleListMock).toHaveBeenCalledWith({
      pageSize: Number.POSITIVE_INFINITY,
    });
  });

  it('특수문자가 있어도 올바른 XML이고 원문 그대로 읽혀요', async () => {
    mockArticleList([ARTICLE]);

    const [item] = await getItemList();

    expect(getText(item, 'title')).toBe(ARTICLE.title);
    expect(getText(item, 'description')).toBe(ARTICLE.description);

    expect([...item.querySelectorAll('category')].map(({ textContent }) => textContent)).toEqual(
      ARTICLE.tagList,
    );
  });

  it('글 주소를 절대 주소로, 날짜를 UTC 형식으로 담아요', async () => {
    mockArticleList([ARTICLE]);

    const [item] = await getItemList();

    expect(getText(item, 'link')).toBe('https://blog.example.com/articles/first');
    expect(getText(item, 'guid')).toBe('https://blog.example.com/articles/first');
    expect(getText(item, 'pubDate')).toBe('Sat, 01 Mar 2025 00:00:00 GMT');
  });

  it('날짜와 설명이 없는 글은 그 항목을 빼요', async () => {
    mockArticleList([
      {
        id: 'b',
        slug: 'second',
        title: '둘째 글',
      },
    ]);

    const [item] = await getItemList();

    expect(getText(item, 'title')).toBe('둘째 글');
    expect(item.querySelector('pubDate')).toBeNull();
    expect(item.querySelector('description')).toBeNull();
  });
});
