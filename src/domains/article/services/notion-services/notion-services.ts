import { unstable_cache } from 'next/cache';
import { cache } from 'react';

import { Client, collectPaginatedAPI } from '@notionhq/client';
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
    const pageList = await collectPaginatedAPI(notion.databases.query, {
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
    });

    return pageList
      .filter((page): page is PageObjectResponse => 'properties' in page)
      .map(getArticleMetadata);
  },
  ['published-article-list', String(isProductionEnv)],
  {
    revalidate: 3600,
  },
);

/**
 * 대표로 보여 줄 가장 최근 발행 글을 가져옵니다
 * @returns 날짜 내림차순 첫 번째 글, 발행된 글이 없으면 undefined
 */
export const getFeaturedArticle = async (): Promise<Article | undefined> => {
  const [featuredArticle] = await getAllPublishedArticleList();

  return featuredArticle;
};

/**
 * 발행된 글 목록을 태그로 거르고 커서 기반으로 한 페이지만큼 가져옵니다
 * @param params 조회 조건, 생략하면 모두 기본값
 * @param params.excludeFeatured true이면 최신 글(대표 글)을 목록에서 제외 (기본값 false)
 * @param params.pageSize 한 페이지의 글 수 (기본값 8)
 * @param params.startCursor 시작 위치를 가리키는 커서, 숫자 문자열이며 없거나 해석할 수 없으면 처음부터
 * @param params.tag 거를 태그 이름, 전체 태그명이거나 비어 있으면 거르지 않음 (기본값 ALL_TAG_NAME)
 * @returns articleList는 해당 페이지의 글, nextCursor는 다음 페이지 커서이며 마지막 페이지면 null
 */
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

/**
 * 발행된 글에 쓰인 태그와 글 수를 가져옵니다
 * @returns 이름순으로 정렬된 태그 목록, 전체 항목은 포함하지 않음
 */
export const getArticleTagList = async (): Promise<ArticleTagFilterItem[]> =>
  createTagList(await getAllPublishedArticleList());

/**
 * 맨 앞에 전체 항목을 붙인 태그 필터 목록을 가져옵니다
 * @returns 전체 항목(id는 all, slug는 빈 문자열, count는 전체 글 수) 뒤에 태그를 이름순으로 정렬한 목록
 */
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
