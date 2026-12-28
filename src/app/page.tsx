import { Suspense } from 'react';

import {
  ArticleList,
  ArticleListSkeleton,
  FeaturedArticle,
  FeaturedArticleSkeleton,
  TagFilter,
} from '@/domains/article/components';
import {
  ALL_TAG_NAME,
  getFeaturedArticle,
  getPublishedArticleList,
} from '@/domains/article/services';
import { createPageMetadata } from '@/shared/constants';

export const metadata = createPageMetadata({
  path: '/',
});

export const revalidate = 3600;

export default function HomePage() {
  return (
    <div className="space-y-8 md:space-y-12">
      <h1 className="sr-only">전체 글</h1>
      <Suspense fallback={<FeaturedArticleSkeleton />}>
        <FeaturedArticle articlePromise={getFeaturedArticle()} />
      </Suspense>
      <div>
        <TagFilter selectedTag={ALL_TAG_NAME} />
        <Suspense fallback={<ArticleListSkeleton />}>
          <ArticleList
            articleListPromise={getPublishedArticleList({
              excludeFeatured: true,
            })}
            excludeFeatured
          />
        </Suspense>
      </div>
    </div>
  );
}
