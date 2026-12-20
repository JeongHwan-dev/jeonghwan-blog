'use client';

import Link from 'next/link';
import { use } from 'react';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useIntersectionObserver } from 'react-simplikit';

import type { GetPublishedArticleListResponse } from '@/domains/article/services';
import { ArticleCard } from './article-card';
import { ArticleCardSkeleton } from './article-card-skeleton';

interface ArticleListProps {
  articleListPromise: Promise<GetPublishedArticleListResponse>;
  excludeFeatured?: boolean;
  tag?: string;
}

interface FetchArticleListProps {
  pageParam?: string;
}

function ArticleList({ articleListPromise, excludeFeatured = false, tag }: ArticleListProps) {
  const initialData = use(articleListPromise);

  const fetchArticleList = async ({ pageParam }: FetchArticleListProps) => {
    const params = new URLSearchParams();

    if (tag !== undefined) {
      params.set('tag', tag);
    }

    if (excludeFeatured) {
      params.set('excludeFeatured', 'true');
    }

    if (pageParam !== undefined) {
      params.set('startCursor', pageParam);
    }

    const response = await fetch(`/api/articles?${params.toString()}`);

    if (!response.ok) {
      throw new Error('Failed to fetch article list');
    }

    return response.json();
  };

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    getNextPageParam: ({ nextCursor }) => nextCursor,
    initialData: {
      pageParams: [undefined],
      pages: [initialData],
    },
    initialPageParam: undefined,
    queryFn: fetchArticleList,
    queryKey: ['GET_ARTICLE_LIST', tag, excludeFeatured],
  });

  const lastItemRef = useIntersectionObserver<HTMLLIElement>(
    ({ isIntersecting }) => {
      if (isIntersecting && hasNextPage && !isFetchingNextPage) {
        void fetchNextPage();
      }
    },
    {
      threshold: 0.1,
    },
  );

  const articleList = data?.pages.flatMap((page) => page.articleList) ?? [];

  return (
    <div>
      <ul className="divide-y">
        {articleList.map(
          ({ date, description, id, slug, tagList, thumbnailImageUrl, title }, index) => {
            const isLastItem = index === articleList.length - 1;
            const shouldObserve = isLastItem && hasNextPage && !isFetchingNextPage;

            return (
              <li key={id} ref={shouldObserve ? lastItemRef : undefined}>
                <Link
                  href={`/articles/${slug}`}
                  aria-label={`${title} 글 읽기`}
                  className="ease-out-quint block transition-transform duration-200 motion-safe:active:scale-98"
                >
                  <ArticleCard
                    title={title}
                    date={date}
                    description={description}
                    tagList={tagList}
                    thumbnailImagePriority={!excludeFeatured && index === 0}
                    thumbnailImageUrl={thumbnailImageUrl}
                  />
                </Link>
              </li>
            );
          },
        )}
        {isFetchingNextPage &&
          Array.from(
            {
              length: 2,
            },
            (_, index) => (
              <li key={index}>
                <ArticleCardSkeleton />
              </li>
            ),
          )}
      </ul>
    </div>
  );
}

export { ArticleList };
