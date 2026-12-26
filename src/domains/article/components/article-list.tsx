'use client';

import Link from 'next/link';
import { use } from 'react';

import { useInfiniteQuery } from '@tanstack/react-query';
import { stringify } from 'es-toolkit/query-string';
import { useIntersectionObserver } from 'react-simplikit';

import { Button } from '@/shared/components';
import { ArticleCard } from './article-card';
import { ArticleCardSkeleton } from './article-card-skeleton';

import type { GetPublishedArticleListResponse } from '@/domains/article/services';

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
    const response = await fetch(
      `/api/articles${stringify({
        tag,
        excludeFeatured: excludeFeatured || undefined,
        startCursor: pageParam,
      })}`,
    );

    if (!response.ok) {
      throw new Error('Failed to fetch article list');
    }

    return response.json();
  };

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } =
    useInfiniteQuery({
      getNextPageParam: ({ nextCursor }) => nextCursor,
      initialData: {
        pageParams: [undefined],
        pages: [initialData],
      },
      initialPageParam: undefined,
      queryFn: fetchArticleList,
      queryKey: ['GET_ARTICLE_LIST', tag, excludeFeatured],
    });

  const lastItemRef = useIntersectionObserver<HTMLLIElement>({
    onIntersect: ({ isIntersecting }) => {
      if (isIntersecting && hasNextPage && !isFetchingNextPage) {
        void fetchNextPage();
      }
    },
    threshold: 0.1,
  });

  const articleList = data.pages.flatMap((page) => page.articleList);

  return (
    <div>
      <ul className="divide-y">
        {articleList.map(
          ({ date, description, id, slug, tagList, thumbnailImageUrl, title }, index) => {
            const isLastItem = index === articleList.length - 1;

            const shouldObserve =
              isLastItem && hasNextPage && !isFetchingNextPage && !isFetchNextPageError;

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
      {isFetchNextPageError && !isFetchingNextPage && (
        <div className="flex flex-col items-center gap-3 py-8">
          <p role="alert" className="text-muted-foreground text-sm">
            다음 글을 불러오지 못했어요
          </p>
          <Button variant="outline" onClick={() => void fetchNextPage()}>
            다시 시도
          </Button>
        </div>
      )}
    </div>
  );
}

export { ArticleList };
