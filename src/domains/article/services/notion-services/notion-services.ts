import { unstable_cache } from 'next/cache';
import { cache } from 'react';

import { Client } from '@notionhq/client';
import { countBy, identity, trim } from 'es-toolkit';
import { NotionToMarkdown } from 'notion-to-md';

import { fetchWithRetry, NOTION_REQUEST_TIMEOUT_MS } from './fetch-with-retry';

import type { PageObjectResponse, RichTextItemResponse } from '@notionhq/client';
import type {
  Article,
  ArticleTagFilterItem,
  GetPublishedArticleListRequestParams,
  GetPublishedArticleListResponse,
} from './notion-services.types';

const notion = new Client({
  auth: process.env.NOTION_TOKEN,
  fetch: fetchWithRetry,
  timeoutMs: NOTION_REQUEST_TIMEOUT_MS,
});

const n2m = new NotionToMarkdown({
  notionClient: notion,
});

export const ALL_TAG_NAME = '전체';

const isProductionEnv = process.env.VERCEL_ENV === 'production';

const createArticleStatusSelectFilter = (status: string) => ({
  property: 'Status',
  select: {
    equals: status,
  },
});

const getArticleStatusFilter = () => {
  const publishedFilter = createArticleStatusSelectFilter('Published');

  if (isProductionEnv) {
    return publishedFilter;
  }

  return {
    or: [publishedFilter, createArticleStatusSelectFilter('Pre-Published')],
  };
};

const getTextContent = (items?: RichTextItemResponse[]): string =>
  items?.map(({ plain_text }) => plain_text).join('') ?? '';

const getArticleMetadata = ({ id, properties }: PageObjectResponse): Article => {
  const title = properties.Title.type === 'title' ? getTextContent(properties.Title.title) : '';

  const description =
    properties.Description.type === 'rich_text'
      ? getTextContent(properties.Description.rich_text)
      : '';

  const tagList =
    properties.Tags.type === 'multi_select'
      ? properties.Tags.multi_select.map(({ name }) => name)
      : [];

  const date = properties.Date.type === 'date' ? properties.Date.date?.start : undefined;

  const slug =
    properties.Slug.type === 'rich_text' ? getTextContent(properties.Slug.rich_text) || id : id;

  const thumbnailImageUrl =
    properties.ThumbnailImageUrl.type === 'url'
      ? properties.ThumbnailImageUrl.url || undefined
      : undefined;

  return {
    date,
    description,
    id,
    slug,
    tagList,
    thumbnailImageUrl,
    title,
  };
};

const getAllPublishedArticleList = unstable_cache(
  async (): Promise<Article[]> => {
    const articleList: Article[] = [];
    let startCursor: string | undefined;

    do {
      // oxlint-disable-next-line eslint/no-await-in-loop -- 다음 페이지 커서는 이전 응답에서 나와요.
      const response = await notion.databases.query({
        // oxlint-disable-next-line typescript/no-non-null-assertion -- 빌드에 필수인 환경 변수예요.
        database_id: process.env.NOTION_DATABASE_ID!,
        filter: getArticleStatusFilter(),
        page_size: 100,
        sorts: [
          {
            direction: 'descending',
            property: 'Date',
          },
        ],
        start_cursor: startCursor,
      });

      articleList.push(
        ...response.results
          .filter((page): page is PageObjectResponse => 'properties' in page)
          .map(getArticleMetadata),
      );

      startCursor = response.next_cursor ?? undefined;
    } while (startCursor !== undefined);

    return articleList;
  },
  ['published-article-list', String(isProductionEnv)],
  {
    revalidate: 3600,
  },
);

export const getFeaturedArticle = async (): Promise<Article | undefined> => {
  const [featuredArticle] = await getAllPublishedArticleList();

  return featuredArticle;
};

export const getPublishedArticleList = async ({
  excludeFeatured = false,
  pageSize = 8,
  startCursor,
  tag = ALL_TAG_NAME,
}: GetPublishedArticleListRequestParams = {}): Promise<GetPublishedArticleListResponse> => {
  const allArticleList = await getAllPublishedArticleList();
  const candidateArticleList = excludeFeatured ? allArticleList.slice(1) : allArticleList;

  const filteredArticleList =
    !tag || tag === ALL_TAG_NAME
      ? candidateArticleList
      : candidateArticleList.filter(({ tagList }) => tagList?.includes(tag));

  const start = Number(startCursor) || 0;
  const end = start + pageSize;

  return {
    articleList: filteredArticleList.slice(start, end),
    nextCursor: end < filteredArticleList.length ? String(end) : null,
  };
};

export type ArticleWithMarkdown = {
  article: Article | null;
  markdown: string;
};

export const getArticleBySlug = cache(async (slug: string): Promise<ArticleWithMarkdown> => {
  const allArticleList = await getAllPublishedArticleList();
  const article = allArticleList.find((candidate) => candidate.slug === slug);

  if (article === undefined) {
    return {
      article: null,
      markdown: '',
    };
  }

  const mdBlocks = await n2m.pageToMarkdown(article.id);
  const { parent } = n2m.toMarkdownString(mdBlocks);

  return {
    article,
    markdown: parent,
  };
});

const getTagSlug = (name: string): string =>
  trim(name.toLowerCase().replaceAll(/[^\p{L}\p{N}]+/gu, '-'), '-');

const createTagList = (articleList: Article[]): ArticleTagFilterItem[] =>
  Object.entries(
    countBy(
      articleList.flatMap(({ tagList }) => tagList ?? []),
      identity,
    ),
  )
    .map(([name, count]) => ({
      count,
      id: name,
      name,
      slug: getTagSlug(name),
    }))
    .toSorted((a, b) => a.name.localeCompare(b.name));

export const getArticleTagList = async (): Promise<ArticleTagFilterItem[]> =>
  createTagList(await getAllPublishedArticleList());

export const getArticleTagFilterList = async (): Promise<ArticleTagFilterItem[]> => {
  const articleList = await getAllPublishedArticleList();

  return [
    {
      count: articleList.length,
      id: 'all',
      name: ALL_TAG_NAME,
      slug: '',
    },
    ...createTagList(articleList),
  ];
};
