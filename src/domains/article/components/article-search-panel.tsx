'use client';

import Link from 'next/link';
import { useState } from 'react';

import { useQuery } from '@tanstack/react-query';

import type { Article, GetPublishedArticleListResponse } from '@/domains/article/services';

const fetchArticleSearchList = async (): Promise<Article[]> => {
  const response = await fetch('/api/articles?pageSize=1000');

  if (!response.ok) {
    throw new Error('Failed to fetch article list');
  }

  const { articleList }: GetPublishedArticleListResponse = await response.json();

  return articleList;
};

const matchesKeyword = ({ description = '', tagList = [], title }: Article, keyword: string) =>
  [title, description, ...tagList].some((text) => text.toLowerCase().includes(keyword));

function ArticleSearchPanel() {
  const [keyword, setKeyword] = useState('');
  const {
    data: articleList = [],
    isError,
    isPending,
  } = useQuery({
    queryFn: fetchArticleSearchList,
    queryKey: ['GET_ARTICLE_SEARCH_LIST'],
  });

  const normalizedKeyword = keyword.trim().toLowerCase();
  // ponytail: 클라이언트 전체 목록 필터, 글이 수백 개를 넘거나 본문 검색이 필요하면 서버 인덱스로
  const resultList = articleList.filter((article) => matchesKeyword(article, normalizedKeyword));

  const renderResult = () => {
    if (isPending) {
      return <p className="text-muted-foreground py-6 text-center">글 목록을 불러오고 있어요</p>;
    }

    if (isError) {
      return <p className="text-muted-foreground py-6 text-center">글 목록을 불러오지 못했어요</p>;
    }

    if (resultList.length === 0) {
      return (
        <p className="text-muted-foreground py-6 text-center">{`'${keyword.trim()}'에 맞는 글이 없어요`}</p>
      );
    }

    return (
      <ul aria-label="검색 결과" className="divide-y">
        {resultList.map(({ description, id, slug, title }) => (
          <li key={id}>
            <Link
              href={`/articles/${slug}`}
              className="hover:bg-accent focus-visible:bg-accent flex flex-col gap-1 rounded-sm px-2 py-3 transition-colors"
            >
              <span className="font-semibold break-keep">{title}</span>
              {description && (
                <span className="text-muted-foreground line-clamp-1 text-sm">{description}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-col gap-3 p-4 md:p-6">
      <input
        type="search"
        value={keyword}
        aria-label="검색어"
        placeholder="제목, 설명, 태그로 검색"
        className="bg-muted focus-visible:ring-ring h-11 w-full rounded-md px-3 outline-none focus-visible:ring-2"
        onChange={(event) => setKeyword(event.target.value)}
      />
      <div className="min-h-0 overflow-y-auto">{renderResult()}</div>
    </div>
  );
}

export { ArticleSearchPanel };
