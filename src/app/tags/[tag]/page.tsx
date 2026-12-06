import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';

import { ArticleList, ArticleListSkeleton, TagFilter } from '@/domains/article/components';
import {
  ALL_TAG_NAME,
  getArticleTagFilterList,
  getPublishedArticleList,
} from '@/domains/article/services';

interface TagPageProps {
  params: Promise<{ tag: string }>;
}

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ tag: string }[]> {
  const tagFilterList = await getArticleTagFilterList();

  return tagFilterList
    .filter(({ name }) => name !== ALL_TAG_NAME)
    .map(({ name }) => ({ tag: name }));
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const tag = decodeURIComponent((await params).tag);

  return {
    alternates: {
      canonical: `/tags/${encodeURIComponent(tag)}`,
    },
    description: `${tag} 태그가 달린 글을 모았어요.`,
    title: `${tag} 관련 글`,
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const tag = decodeURIComponent((await params).tag);

  if (tag === ALL_TAG_NAME) {
    redirect('/');
  }

  const tagFilterList = await getArticleTagFilterList();

  if (!tagFilterList.some(({ name }) => name === tag)) {
    notFound();
  }

  return (
    <div>
      <h1 className="sr-only">{`${tag} 관련 글`}</h1>
      <TagFilter selectedTag={tag} />
      <Suspense fallback={<ArticleListSkeleton />}>
        <ArticleList articleListPromise={getPublishedArticleList({ tag })} tag={tag} />
      </Suspense>
    </div>
  );
}
