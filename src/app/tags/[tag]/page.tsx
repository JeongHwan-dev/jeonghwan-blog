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

const findTagBySlug = async (slug: string) => {
  const tagFilterList = await getArticleTagFilterList();

  return tagFilterList.find((tag) => tag.id !== 'all' && tag.slug === slug);
};

export async function generateStaticParams(): Promise<{ tag: string }[]> {
  const tagFilterList = await getArticleTagFilterList();

  return tagFilterList
    .filter(({ id }) => id !== 'all')
    .map(({ slug }) => ({
      tag: slug,
    }));
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const tag = await findTagBySlug(decodeURIComponent((await params).tag));

  if (tag === undefined) {
    return {
      description: '페이지 주소가 정확한지 확인해 주세요',
      title: '페이지를 찾지 못했어요',
    };
  }

  return {
    alternates: {
      canonical: `/tags/${encodeURIComponent(tag.slug)}`,
    },
    description: `${tag.name} 태그가 달린 글을 모았어요.`,
    title: `${tag.name} 관련 글`,
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const slug = decodeURIComponent((await params).tag);

  if (slug === ALL_TAG_NAME) {
    redirect('/');
  }

  const tag = await findTagBySlug(slug);

  if (tag === undefined) {
    notFound();
  }

  const { name } = tag;

  return (
    <div>
      <h1 className="sr-only">{`${name} 관련 글`}</h1>
      <TagFilter selectedTag={name} />
      <Suspense fallback={<ArticleListSkeleton />}>
        <ArticleList
          articleListPromise={getPublishedArticleList({
            tag: name,
          })}
          tag={name}
        />
      </Suspense>
    </div>
  );
}
